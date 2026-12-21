import {
  computeWorstCaseIntakeMicroDollars,
  reconcileDailyBudget,
  reserveDailyBudget,
  type RedisBudgetAdapter,
} from "@/lib/budget-guard";
import { getRedisClient } from "@/lib/redis";
import { buildIntakeUserPrompt, INTAKE_SYSTEM_PROMPT } from "./prompt";
import {
  IntakeOutputSchema,
  MAX_INTAKE_CHARS,
  MAX_INTAKE_OUTPUT_TOKENS,
  type IntakeOutput,
} from "./schema";

export type IntakeErrorCode =
  | "INTAKE_DISABLED"
  | "INVALID_INPUT"
  | "RATE_LIMITED"
  | "BUDGET_EXHAUSTED"
  | "REDIS_UNAVAILABLE"
  | "PROVIDER_NOT_CONFIGURED"
  | "PROVIDER_TIMEOUT"
  | "INVALID_LLM_OUTPUT"
  | "PROVIDER_ERROR";

export type IntakeServiceResult =
  | {
      success: true;
      data: IntakeOutput;
    }
  | {
      success: false;
      error: {
        code: IntakeErrorCode;
        message: string;
      };
      originalText: string;
    };

export interface LlmProviderCallResult {
  rawText: string;
  inputTokensUsed?: number;
  outputTokensUsed?: number;
}

export type LlmProviderCaller = (params: {
  systemPrompt: string;
  userPrompt: string;
  maxOutputTokens: number;
  timeoutMs: number;
}) => Promise<LlmProviderCallResult>;

export interface IntakeServiceDeps {
  callProvider?: LlmProviderCaller;
  budgetAdapter?: RedisBudgetAdapter | null;
  isIntakeEnabled?: boolean;
  timeoutMs?: number;
}

const INTAKE_TIMEOUT_MS = 10_000;

function stripJsonCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function estimateNotionalCostMicroDollars(
  inputTokens: number,
  outputTokens: number,
  notionalInRate: number = 2_000_000,
  notionalOutRate: number = 10_000_000,
): number {
  return Math.max(
    1,
    Math.ceil((inputTokens * notionalInRate + outputTokens * notionalOutRate) / 1_000_000),
  );
}

export async function defaultLlmProviderCaller(params: {
  systemPrompt: string;
  userPrompt: string;
  maxOutputTokens: number;
  timeoutMs: number;
}): Promise<LlmProviderCallResult> {
  const provider = (process.env.INTAKE_PROVIDER ?? "gemini").toLowerCase();
  const modelId = process.env.INTAKE_MODEL_ID?.trim();

  if (!modelId) {
    throw Object.assign(new Error("INTAKE_MODEL_ID is not configured"), {
      code: "PROVIDER_NOT_CONFIGURED",
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    if (provider === "groq") {
      const apiKey = process.env.GROQ_API_KEY?.trim();
      if (!apiKey) {
        throw Object.assign(new Error("GROQ_API_KEY is not configured"), {
          code: "PROVIDER_NOT_CONFIGURED",
        });
      }
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelId,
          temperature: 0,
          max_tokens: params.maxOutputTokens,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: params.systemPrompt },
            { role: "user", content: params.userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        console.error("Intake provider HTTP error", { provider: "groq", modelId, status: res.status });
        throw Object.assign(new Error(`Groq HTTP ${res.status}`), {
          code: "PROVIDER_ERROR",
        });
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      const rawText = json.choices?.[0]?.message?.content ?? "";
      return {
        rawText,
        inputTokensUsed: json.usage?.prompt_tokens,
        outputTokensUsed: json.usage?.completion_tokens,
      };
    }

    // Default: Gemini REST API
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw Object.assign(new Error("GEMINI_API_KEY is not configured"), {
        code: "PROVIDER_NOT_CONFIGURED",
      });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelId,
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: params.systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: params.maxOutputTokens,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      console.error("Intake provider HTTP error", { provider: "gemini", modelId, status: res.status });
      throw Object.assign(new Error(`Gemini HTTP ${res.status}`), {
        code: "PROVIDER_ERROR",
      });
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return {
      rawText,
      inputTokensUsed: json.usageMetadata?.promptTokenCount,
      outputTokensUsed: json.usageMetadata?.candidatesTokenCount,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw Object.assign(new Error("LLM intake request timed out"), {
        code: "PROVIDER_TIMEOUT",
      });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function extractWorkloadsFromText(
  description: string,
  deps: IntakeServiceDeps = {},
): Promise<IntakeServiceResult> {
  const enabled = deps.isIntakeEnabled ?? process.env.AI_INTAKE_ENABLED !== "false";
  if (!enabled) {
    return {
      success: false,
      error: {
        code: "INTAKE_DISABLED",
        message: "AI intake is turned off. Please enter your workloads manually.",
      },
      originalText: description,
    };
  }

  const adapter =
    deps.budgetAdapter !== undefined ? deps.budgetAdapter : getRedisClient();
  const caller = deps.callProvider ?? defaultLlmProviderCaller;
  const timeoutMs = deps.timeoutMs ?? INTAKE_TIMEOUT_MS;
  const userPrompt = buildIntakeUserPrompt(description);

  const worstCaseMicroDollars = computeWorstCaseIntakeMicroDollars(
    INTAKE_SYSTEM_PROMPT.length,
    MAX_INTAKE_CHARS,
    MAX_INTAKE_OUTPUT_TOKENS,
  );

  let lastErrorCode: IntakeErrorCode = "INVALID_LLM_OUTPUT";
  let lastErrorMessage =
    "Could not extract structured workloads from your description. Please use the manual form.";

  // Up to 2 attempts total (initial + at most 1 bounded retry, each requiring its own reservation)
  for (let attempt = 0; attempt < 2; attempt++) {
    const reservation = await reserveDailyBudget(worstCaseMicroDollars, adapter);
    if (!reservation.ok) {
      const code: IntakeErrorCode =
        reservation.reason === "BUDGET_EXHAUSTED"
          ? "BUDGET_EXHAUSTED"
          : "REDIS_UNAVAILABLE";
      return {
        success: false,
        error: {
          code,
          message:
            code === "BUDGET_EXHAUSTED"
              ? "Daily AI extraction limit reached. Your text is preserved—please fill in the manual form below."
              : "Rate/budget guard unavailable. Your text is preserved—please fill in the manual form below.",
        },
        originalText: description,
      };
    }

    try {
      const llmRes = await caller({
        systemPrompt: INTAKE_SYSTEM_PROMPT,
        userPrompt,
        maxOutputTokens: MAX_INTAKE_OUTPUT_TOKENS,
        timeoutMs,
      });

      const actualInTokens =
        llmRes.inputTokensUsed ??
        Math.ceil((INTAKE_SYSTEM_PROMPT.length + userPrompt.length) / 3);
      const actualOutTokens =
        llmRes.outputTokensUsed ?? Math.ceil(llmRes.rawText.length / 3);
      const actualCost = estimateNotionalCostMicroDollars(actualInTokens, actualOutTokens);

      await reconcileDailyBudget(
        reservation.key,
        reservation.reservedMicroDollars,
        actualCost,
        adapter,
      );

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(stripJsonCodeFences(llmRes.rawText));
      } catch {
        lastErrorCode = "INVALID_LLM_OUTPUT";
        lastErrorMessage = "AI returned malformed JSON. Please use the manual form below.";
        continue;
      }

      const validated = IntakeOutputSchema.safeParse(parsedJson);
      if (!validated.success) {
        lastErrorCode = "INVALID_LLM_OUTPUT";
        lastErrorMessage =
          "AI output did not match the workload schema. Please use the manual form below.";
        continue;
      }

      return {
        success: true,
        data: validated.data,
      };
    } catch (err) {
      const errCode =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "PROVIDER_ERROR";

      if (errCode === "PROVIDER_NOT_CONFIGURED") {
        // Reconcile to 0 since no external LLM call was made
        await reconcileDailyBudget(
          reservation.key,
          reservation.reservedMicroDollars,
          0,
          adapter,
        );
        return {
          success: false,
          error: {
            code: "PROVIDER_NOT_CONFIGURED",
            message:
              "AI intake model is not configured. Your text is preserved—please use the manual form below.",
          },
          originalText: description,
        };
      }

      // Ambiguous failure (timeout or HTTP error): keep the reservation conservatively
      if (errCode === "PROVIDER_TIMEOUT") {
        lastErrorCode = "PROVIDER_TIMEOUT";
        lastErrorMessage =
          "AI extraction timed out. Your text is preserved—please use the manual form below.";
      } else {
        lastErrorCode = "PROVIDER_ERROR";
        lastErrorMessage =
          "AI extraction service failed. Your text is preserved—please use the manual form below.";
      }
    }
  }

  return {
    success: false,
    error: {
      code: lastErrorCode,
      message: lastErrorMessage,
    },
    originalText: description,
  };
}

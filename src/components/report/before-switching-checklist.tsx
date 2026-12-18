import { CheckSquare } from "lucide-react";

const CHECKLIST_ITEMS = [
  "Test the model using examples from your actual workload.",
  "Compare response quality and accuracy.",
  "Measure response latency.",
  "Verify context window and output token requirements.",
  "Start with a small percentage of production traffic.",
];

export function BeforeSwitchingChecklist() {
  return (
    <section
      aria-labelledby="before-switching-heading"
      className="mt-8 rounded-2xl border border-[#dce5e1] bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-center gap-2">
        <CheckSquare className="h-4 w-4 text-[#126C5D]" aria-hidden="true" />
        <h2 id="before-switching-heading" className="text-base font-semibold text-[#102820]">
          Before switching models
        </h2>
      </div>
      <p className="mt-1.5 text-sm text-[#475569]">
        A cheaper model may reduce your costs, but it is important to check that it meets your
        application&apos;s requirements before switching.
      </p>
      <ul className="mt-3 space-y-2 text-xs text-[#102820]">
        {CHECKLIST_ITEMS.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span
              className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#126C5D]"
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[#475569]">
        Note: Estimated routing savings depend on workload assumptions (the share of simple
        requests) and are not guaranteed.
      </p>
    </section>
  );
}

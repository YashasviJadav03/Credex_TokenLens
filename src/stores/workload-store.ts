"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Workload } from "@/features/optimizer/types";
import { getDefaultRoutedShare } from "@/features/optimizer/workload-schema";

export function createBlankWorkload(index: number): Workload {
  return {
    id: `line-${Date.now()}-${index}`,
    name: `Workload ${index}`,
    providerId: "openai",
    modelId: "gpt-6.3-astra",
    monthlyRequests: 40_000,
    inputTokens: 1_500,
    outputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixRatio: 0.4,
    batchEligibleRatio: 0,
    routedShare: getDefaultRoutedShare("chat", "good_enough"),
  };
}

interface WorkloadStoreState {
  workloads: Workload[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setWorkloads: (workloads: Workload[]) => void;
  resetWorkloads: () => void;
}

const INITIAL_WORKLOADS: Workload[] = [
  {
    id: "line-1",
    name: "Support chat bot",
    providerId: "openai",
    modelId: "gpt-6.3-astra",
    monthlyRequests: 40_000,
    inputTokens: 2_000,
    outputTokens: 450,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixRatio: 0.5,
    batchEligibleRatio: 0,
    routedShare: 0.2,
  },
];

export const useWorkloadStore = create<WorkloadStoreState>()(
  persist(
    (set) => ({
      workloads: INITIAL_WORKLOADS,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setWorkloads: (workloads) => set({ workloads }),
      resetWorkloads: () => set({ workloads: INITIAL_WORKLOADS }),
    }),
    {
      name: "tokenlens-workloads-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ workloads: state.workloads }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

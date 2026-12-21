"use client";

import dynamic from "next/dynamic";
import type { LeverSavings } from "@/features/optimizer/types";
import type { LeverChartDatum } from "./lever-chart-inner";

const LeverChartInner = dynamic(() => import("./lever-chart-inner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[250px] items-center justify-center rounded-xl bg-[#f7f8f3] text-xs text-[#475569]">
      Loading waterfall chart…
    </div>
  ),
});

function toDollars(microDollars: number): number {
  return Number((microDollars / 1_000_000).toFixed(2));
}

export function LeverChart({
  leverSavings,
  currentMonthlyMicroDollars,
  optimizedMonthlyMicroDollars,
}: {
  leverSavings: LeverSavings;
  currentMonthlyMicroDollars?: number;
  optimizedMonthlyMicroDollars?: number;
}) {
  const downgrade = toDollars(leverSavings.downgrade);
  const routing = toDollars(leverSavings.routing);
  const caching = toDollars(leverSavings.caching);
  const batch = toDollars(leverSavings.batch);
  const totalSavings = Number((downgrade + routing + caching + batch).toFixed(2));

  const baseline =
    currentMonthlyMicroDollars !== undefined
      ? toDollars(currentMonthlyMicroDollars)
      : totalSavings;
  const optimized =
    optimizedMonthlyMicroDollars !== undefined
      ? toDollars(optimizedMonthlyMicroDollars)
      : Math.max(0, Number((baseline - totalSavings).toFixed(2)));

  const afterDowngrade = Math.max(0, Number((baseline - downgrade).toFixed(2)));
  const afterRouting = Math.max(0, Number((afterDowngrade - routing).toFixed(2)));
  const afterCaching = Math.max(0, Number((afterRouting - caching).toFixed(2)));
  const afterBatch = Math.max(0, Number((afterCaching - batch).toFixed(2)));

  const waterfallData: LeverChartDatum[] = [
    { name: "Current", base: 0, delta: baseline, displayDollars: baseline, kind: "baseline" },
    { name: "Downgrade", base: afterDowngrade, delta: downgrade, displayDollars: downgrade, kind: "saving" },
    { name: "Routing", base: afterRouting, delta: routing, displayDollars: routing, kind: "saving" },
    { name: "Caching", base: afterCaching, delta: caching, displayDollars: caching, kind: "saving" },
    { name: "Batch", base: afterBatch, delta: batch, displayDollars: batch, kind: "saving" },
    { name: "Optimized", base: 0, delta: optimized, displayDollars: optimized, kind: "optimized" },
  ];

  const tableRows = [
    { name: "Model downgrade", dollars: downgrade },
    { name: "Request routing", dollars: routing },
    { name: "Prompt caching", dollars: caching },
    { name: "Batch pricing", dollars: batch },
  ];

  return (
    <div>
      <div
        className="h-[264px] w-full rounded-xl border border-[#eef3f1] bg-[#f7f8f3] p-3"
        role="img"
        aria-label={`Cost waterfall from $${baseline} current to $${optimized} optimized: Downgrade -$${downgrade}, Routing -$${routing}, Caching -$${caching}, Batch -$${batch}.`}
      >
        <LeverChartInner data={waterfallData} />
      </div>

      {/* Accessible text table alternative */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs text-[#102820]">
          <caption className="sr-only">
            Monthly savings breakdown by optimization lever
          </caption>
          <thead>
            <tr className="border-b border-[#dce5e1] text-[#475569]">
              <th className="py-2 pr-3 font-medium">Optimization Lever</th>
              <th className="py-2 pr-3 font-medium text-right">Monthly Savings</th>
              <th className="py-2 font-medium text-right">Share</th>
            </tr>
          </thead>
          <tbody>
            {tableRows.map((row) => (
              <tr key={row.name} className="border-b border-[#eef3f1]">
                <td className="py-2 pr-3 font-medium">{row.name}</td>
                <td className="py-2 pr-3 text-right font-mono">
                  ${row.dollars.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td className="py-2 text-right font-mono text-[#475569]">
                  {totalSavings > 0 ? `${Math.round((row.dollars / totalSavings) * 100)}%` : "0%"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

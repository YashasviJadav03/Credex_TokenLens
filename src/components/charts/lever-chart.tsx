"use client";

import dynamic from "next/dynamic";
import type { LeverSavings } from "@/features/optimizer/types";

const LeverChartInner = dynamic(() => import("./lever-chart-inner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[240px] items-center justify-center rounded-xl bg-[#f8faf9] text-xs text-[#475569]">
      Loading savings chart…
    </div>
  ),
});

function toDollars(microDollars: number): number {
  return Number((microDollars / 1_000_000).toFixed(2));
}

export function LeverChart({ leverSavings }: { leverSavings: LeverSavings }) {
  const data = [
    { name: "Downgrade", dollars: toDollars(leverSavings.downgrade) },
    { name: "Routing", dollars: toDollars(leverSavings.routing) },
    { name: "Caching", dollars: toDollars(leverSavings.caching) },
    { name: "Batch", dollars: toDollars(leverSavings.batch) },
  ];

  const total = data.reduce((sum, item) => sum + item.dollars, 0);

  return (
    <div>
      <div
        className="h-[250px] w-full rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-3"
        role="img"
        aria-label={`Monthly savings by optimization lever: Downgrade $${data[0].dollars}, Routing $${data[1].dollars}, Caching $${data[2].dollars}, Batch $${data[3].dollars}.`}
      >
        <LeverChartInner data={data} />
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
            {data.map((row) => (
              <tr key={row.name} className="border-b border-[#eef3f1]">
                <td className="py-2 pr-3 font-medium">{row.name}</td>
                <td className="py-2 pr-3 text-right font-mono">
                  ${row.dollars.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td className="py-2 text-right font-mono text-[#475569]">
                  {total > 0 ? `${Math.round((row.dollars / total) * 100)}%` : "0%"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface LeverChartDatum {
  name: string;
  base: number;
  delta: number;
  displayDollars: number;
  kind: "baseline" | "saving" | "optimized";
}

export default function LeverChartInner({ data }: { data: LeverChartDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2ebe7" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: "#102820", fontSize: 11 }}
          axisLine={{ stroke: "#dce5e1" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#475569", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(val: number) => `$${val.toLocaleString("en-US")}`}
        />
        <Tooltip
          formatter={(_value, _name, item) => {
            const payload = item?.payload as LeverChartDatum | undefined;
            if (!payload) return ["$0.00/mo", ""];
            const formatted = `$${payload.displayDollars.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}/mo`;
            if (payload.kind === "baseline") return [formatted, "Current baseline"];
            if (payload.kind === "optimized") return [formatted, "Optimized spend"];
            return [`-${formatted}`, `${payload.name} savings`];
          }}
          contentStyle={{
            borderRadius: "10px",
            border: "1px solid #dce5e1",
            fontSize: "12px",
          }}
        />
        <Bar dataKey="base" stackId="waterfall" fill="transparent" isAnimationActive={false} />
        <Bar
          dataKey="delta"
          stackId="waterfall"
          radius={[6, 6, 0, 0]}
          maxBarSize={56}
        >
          {data.map((entry, index) => {
            const fill =
              entry.kind === "baseline"
                ? "#475569"
                : entry.kind === "optimized"
                  ? "#102820"
                  : "#126C5D";
            return <Cell key={`cell-${index}`} fill={fill} />;
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

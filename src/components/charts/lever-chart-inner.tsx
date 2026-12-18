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
  dollars: number;
}

const BAR_COLORS = ["#126C5D", "#1E8E7A", "#3AA691", "#68BFA9"];

export default function LeverChartInner({ data }: { data: LeverChartDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2ebe7" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: "#102820", fontSize: 12 }}
          axisLine={{ stroke: "#dce5e1" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#475569", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(val: number) => `$${val.toLocaleString("en-US")}`}
        />
        <Tooltip
          formatter={(value) => [
            `$${Number(value ?? 0).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}/mo`,
            "Monthly savings",
          ]}
          contentStyle={{
            borderRadius: "10px",
            border: "1px solid #dce5e1",
            fontSize: "12px",
          }}
        />
        <Bar dataKey="dollars" radius={[8, 8, 0, 0]} maxBarSize={64}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

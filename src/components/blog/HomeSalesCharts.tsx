import type { ReactNode } from "react";
import { austinNovemberSales, austinTrailingSales } from "@/data/homeSales2010LowCharts";

const GRID = "#D6D6D6";
const TEXT = "#404040";
const INK = "#303030";
const BAR = "#999999";
const number = new Intl.NumberFormat("en-US");
const monthLabel = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
};

const ChartFrame = ({ title, children }: { title: string; children: ReactNode }) => (
  <figure className="my-12 md:my-16 -mx-6 md:mx-0 border-y border-[#D6D6D6] px-6 py-8 md:px-8">
    <h3 className="mb-7 text-xl md:text-2xl font-medium leading-snug text-[#303030]">{title}</h3>
    {children}
    <figcaption className="mt-5 text-xs leading-relaxed text-[#666666]">Source: Unlock MLS via Agent Intel, residential, City of Austin.</figcaption>
  </figure>
);

export const AustinTrailingSalesChart = () => {
  const title = "Austin's 12-month sales bottomed in May 2025 and have risen since";
  const width = 960;
  const height = 420;
  const margin = { top: 26, right: 34, bottom: 62, left: 76 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const max = 18000;
  const points = austinTrailingSales.map(([month, value], index) => ({
    month,
    value,
    x: margin.left + (index / (austinTrailingSales.length - 1)) * plotWidth,
    y: margin.top + plotHeight - (value / max) * plotHeight,
  }));
  const path = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(" ");
  const labeled = new Set(["2025-05", "2026-11"]);
  const xLabels = new Set(["2021-11", "2022-11", "2023-11", "2024-11", "2025-11", "2026-11"]);

  return (
    <ChartFrame title={title}>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={title}>
        {[0, 6000, 12000, 18000].map((tick) => {
          const y = margin.top + plotHeight - (tick / max) * plotHeight;
          return (
            <g key={tick}>
              <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke={GRID} strokeWidth="1" />
              <text x={margin.left - 12} y={y + 4} textAnchor="end" fontSize="13" fill={TEXT}>{number.format(tick)}</text>
            </g>
          );
        })}
        <line x1={margin.left} x2={width - margin.right} y1={margin.top + plotHeight} y2={margin.top + plotHeight} stroke={INK} strokeWidth="1" />
        <path d={path} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((point) => (
          <g key={point.month}>
            <circle cx={point.x} cy={point.y} r={labeled.has(point.month) ? 6 : 7} fill={labeled.has(point.month) ? INK : "transparent"}>
              <title>{`${monthLabel(point.month)}: ${number.format(point.value)} closed sales`}</title>
            </circle>
            {labeled.has(point.month) && (
              <text x={point.x} y={point.y - 15} textAnchor={point.month === "2026-11" ? "end" : "middle"} fontSize="14" fontWeight="600" fill={INK}>
                {`${monthLabel(point.month)}: ${number.format(point.value)}`}
              </text>
            )}
            {xLabels.has(point.month) && (
              <text x={point.x} y={height - 27} textAnchor="middle" fontSize="13" fill={TEXT}>{monthLabel(point.month)}</text>
            )}
          </g>
        ))}
      </svg>
    </ChartFrame>
  );
};

export const AustinNovemberSalesChart = () => {
  const title = "November 2026 had the fewest November closings in the data";
  const width = 960;
  const height = 420;
  const margin = { top: 26, right: 26, bottom: 62, left: 76 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const max = 1500;
  const slot = plotWidth / austinNovemberSales.length;
  const barWidth = slot * 0.62;

  return (
    <ChartFrame title={title}>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={title}>
        {[0, 500, 1000, 1500].map((tick) => {
          const y = margin.top + plotHeight - (tick / max) * plotHeight;
          return (
            <g key={tick}>
              <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke={GRID} strokeWidth="1" />
              <text x={margin.left - 12} y={y + 4} textAnchor="end" fontSize="13" fill={TEXT}>{number.format(tick)}</text>
            </g>
          );
        })}
        <line x1={margin.left} x2={width - margin.right} y1={margin.top + plotHeight} y2={margin.top + plotHeight} stroke={INK} strokeWidth="1" />
        {austinNovemberSales.map(([year, value], index) => {
          const barHeight = (value / max) * plotHeight;
          const x = margin.left + index * slot + (slot - barWidth) / 2;
          const y = margin.top + plotHeight - barHeight;
          return (
            <g key={year}>
              <rect x={x} y={y} width={barWidth} height={barHeight} fill={year === 2026 ? INK : BAR}>
                <title>{`${year}: ${number.format(value)} November closings`}</title>
              </rect>
              <text x={x + barWidth / 2} y={height - 27} textAnchor="middle" fontSize="13" fill={TEXT}>{year}</text>
              {year === 2026 && <text x={x + barWidth / 2} y={y - 12} textAnchor="middle" fontSize="14" fontWeight="600" fill={INK}>573</text>}
            </g>
          );
        })}
      </svg>
    </ChartFrame>
  );
};

"use client";

import { PERIOD_COLORS, periodIndex } from "@/lib/dates";

export function Sparkline({
  values,
  daysCount,
}: {
  values: Array<number | null>;
  daysCount: number;
}) {
  const width = 640;
  const height = 72;
  const points = values
    .map((value, index) => {
      if (value == null) return null;
      const x = values.length <= 1 ? 0 : (index / (values.length - 1)) * width;
      const y = height - ((value - 1) / 4) * (height - 8) - 4;
      return { x, y, day: index + 1 };
    })
    .filter((point): point is { x: number; y: number; day: number } => point !== null);

  if (points.length < 2) {
    return <div className="h-[72px] w-full rounded-xl bg-[#18181b]" />;
  }

  const segments: Array<{ d: string; color: string }> = [];
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const point = points[i];
    const midX = (prev.x + point.x) / 2;
    segments.push({
      d: `M ${prev.x} ${prev.y} C ${midX} ${prev.y}, ${midX} ${point.y}, ${point.x} ${point.y}`,
      color: PERIOD_COLORS[periodIndex(point.day, daysCount)],
    });
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-[72px] w-full" preserveAspectRatio="none">
      {segments.map((segment, index) => (
        <path
          key={index}
          d={segment.d}
          fill="none"
          stroke={segment.color}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

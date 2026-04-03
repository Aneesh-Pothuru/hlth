"use client";

interface DateNavProps {
  date: string;
  dates: string[];
  onDateChange: (date: string) => void;
}

export default function DateNav({ date, dates, onDateChange }: DateNavProps) {
  const idx = dates.indexOf(date);
  const hasPrev = idx < dates.length - 1;
  const hasNext = idx > 0;

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => hasPrev && onDateChange(dates[idx + 1])}
        disabled={!hasPrev}
        className="px-3 py-1.5 text-sm rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        &larr;
      </button>
      <select
        value={date}
        onChange={(e) => onDateChange(e.target.value)}
        className="px-3 py-1.5 text-sm rounded-lg bg-zinc-800 text-zinc-300 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-600"
      >
        {dates.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
      <button
        onClick={() => hasNext && onDateChange(dates[idx - 1])}
        disabled={!hasNext}
        className="px-3 py-1.5 text-sm rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        &rarr;
      </button>
    </div>
  );
}

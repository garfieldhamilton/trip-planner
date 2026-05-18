"use client";

import { useState, useCallback } from "react";

interface DayPrice {
  date: string;
  price: number | null;
}

interface Props {
  origin: string;
  destination: string;
  adults: string;
  initialYear: number;
  initialMonth: number;
  onSelectDate: (date: string) => void;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month - 1, 1).getDay();
}

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function getPriceColor(price: number, min: number, max: number) {
  if (max === min) return "bg-green-100 text-green-800";
  const ratio = (price - min) / (max - min);
  if (ratio < 0.33) return "bg-green-100 text-green-800 hover:bg-green-200";
  if (ratio < 0.66) return "bg-yellow-50 text-yellow-800 hover:bg-yellow-100";
  return "bg-red-50 text-red-800 hover:bg-red-100";
}

export function PriceCalendar({ origin, destination, adults, initialYear, initialMonth, onSelectDate }: Props) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [prices, setPrices] = useState<Record<string, number | null>>({});
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = useCallback(async (y: number, m: number) => {
    if (!origin || !destination) return;
    setLoading(true);
    setError(null);
    setLoaded(false);
    setPrices({});

    try {
      const url = new URL("/api/flights/calendar", window.location.origin);
      url.searchParams.set("origin", origin);
      url.searchParams.set("destination", destination);
      url.searchParams.set("year", String(y));
      url.searchParams.set("month", String(m));
      url.searchParams.set("adults", adults);

      const res = await fetch(url.toString());
      const data: DayPrice[] = await res.json();
      if (!res.ok) throw new Error((data as unknown as { error: string }).error ?? "Failed");

      const map: Record<string, number | null> = {};
      for (const d of data) map[d.date] = d.price;
      setPrices(map);
      setLoaded(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load prices");
    } finally {
      setLoading(false);
    }
  }, [origin, destination, adults]);

  function prevMonth() {
    const d = new Date(year, month - 2, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
    setLoaded(false);
    setPrices({});
  }

  function nextMonth() {
    const d = new Date(year, month, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
    setLoaded(false);
    setPrices({});
  }

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allPrices = Object.values(prices).filter((p): p is number => p !== null);
  const minPrice = allPrices.length ? Math.min(...allPrices) : 0;
  const maxPrice = allPrices.length ? Math.max(...allPrices) : 0;

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">
            {origin} → {destination}
          </h3>
          <p className="text-xs text-gray-400">Cheapest one-way · {adults} adult{parseInt(adults) > 1 ? "s" : ""}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm font-medium w-20 text-center">
            {MONTH_NAMES[month - 1]} {year}
          </span>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Load button */}
      {!loaded && !loading && (
        <button
          onClick={() => fetchPrices(year, month)}
          disabled={!origin || !destination}
          className="w-full py-2 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors mb-4"
        >
          Load prices for {MONTH_NAMES[month - 1]}
        </button>
      )}

      {error && (
        <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</div>
      )}

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={i} />;

          const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const cellDate = new Date(year, month - 1, day);
          const isPast = cellDate < today;
          const price = prices[dateStr];
          const hasPrice = price !== null && price !== undefined;

          return (
            <button
              key={i}
              onClick={() => !isPast && hasPrice && onSelectDate(dateStr)}
              disabled={isPast || (!loaded && !loading)}
              className={[
                "rounded-lg p-1 text-center transition-colors",
                isPast ? "opacity-30 cursor-not-allowed" : "cursor-pointer",
                loading ? "animate-pulse bg-gray-100" : "",
                loaded && hasPrice && !isPast ? getPriceColor(price!, minPrice, maxPrice) : "",
                loaded && !hasPrice && !isPast ? "bg-gray-50 text-gray-300" : "",
              ].join(" ")}
            >
              <div className="text-xs text-current opacity-60">{day}</div>
              {loading && <div className="h-3 bg-gray-200 rounded mt-0.5 mx-1" />}
              {loaded && hasPrice && (
                <div className="text-xs font-semibold leading-tight">${price}</div>
              )}
              {loaded && !hasPrice && !isPast && (
                <div className="text-xs leading-tight">—</div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      {loaded && allPrices.length > 0 && (
        <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-100 text-xs text-gray-400">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-green-100 inline-block" /> Low</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-yellow-50 inline-block" /> Typical</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-50 inline-block" /> High</span>
          <span className="ml-auto">Range: ${minPrice}–${maxPrice}</span>
        </div>
      )}
    </div>
  );
}

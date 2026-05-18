"use client";

import { useState, useEffect } from "react";
import { FlightCard } from "./FlightCard";
import { FlightOffer, PriceInsights } from "@/types/flights";

const TRIP_LEGS = [
  { label: "PBI → MCO", origin: "PBI", dest: "MCO", date: "2026-05-29" },
  { label: "MCO → ATL", origin: "MCO", dest: "ATL", date: "2026-05-31" },
  { label: "ATL → DCA", origin: "ATL", dest: "DCA", date: "2026-06-02" },
  { label: "DCA → PBI", origin: "DCA", dest: "PBI", date: "2026-06-04" },
];

const PRICE_LEVEL_LABEL: Record<string, { label: string; color: string }> = {
  low: { label: "Low — good time to book", color: "text-green-600" },
  typical: { label: "Typical price", color: "text-gray-500" },
  high: { label: "High — prices elevated", color: "text-red-500" },
};

export function FlightSearch({ prefilledDate }: { prefilledDate?: string }) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState("");

  useEffect(() => {
    if (prefilledDate) setDepartureDate(prefilledDate);
  }, [prefilledDate]);
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState("2");
  const [results, setResults] = useState<FlightOffer[]>([]);
  const [insights, setInsights] = useState<PriceInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  async function search(override?: { origin: string; dest: string; date: string }) {
    const o = override?.origin ?? origin;
    const d = override?.dest ?? destination;
    const date = override?.date ?? departureDate;
    if (!o || !d || !date) return;

    setLoading(true);
    setError(null);
    setSearched(true);
    setResults([]);
    setInsights(null);

    try {
      const url = new URL("/api/flights", window.location.origin);
      url.searchParams.set("origin", o);
      url.searchParams.set("destination", d);
      url.searchParams.set("departureDate", date);
      url.searchParams.set("adults", adults);
      if (returnDate && !override) url.searchParams.set("returnDate", returnDate);

      const res = await fetch(url.toString());
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Search failed");

      setResults(data.flights ?? []);
      setInsights(data.price_insights ?? null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(leg: typeof TRIP_LEGS[0]) {
    setOrigin(leg.origin);
    setDestination(leg.dest);
    setDepartureDate(leg.date);
    setReturnDate("");
    search({ origin: leg.origin, dest: leg.dest, date: leg.date });
  }

  return (
    <div className="space-y-6">
      {/* Trip leg presets */}
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Trip legs</p>
        <div className="flex flex-wrap gap-2">
          {TRIP_LEGS.map((leg) => (
            <button
              key={leg.label}
              onClick={() => applyPreset(leg)}
              className="text-sm px-3 py-1.5 rounded-full border border-gray-200 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors"
            >
              {leg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search form */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">From</label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value.toUpperCase())}
              placeholder="MCO"
              maxLength={3}
              className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono uppercase"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">To</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value.toUpperCase())}
              placeholder="ATL"
              maxLength={3}
              className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono uppercase"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Passengers</label>
            <select
              value={adults}
              onChange={(e) => setAdults(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n} adult{n > 1 ? "s" : ""}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Depart</label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Return (optional)</label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => search()}
              disabled={loading || !origin || !destination || !departureDate}
              className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Searching…" : "Search flights"}
            </button>
          </div>
        </div>
      </div>

      {/* Price insights banner */}
      {insights && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm flex flex-wrap gap-x-6 gap-y-1">
          {insights.price_level && (
            <span className={PRICE_LEVEL_LABEL[insights.price_level]?.color ?? "text-gray-500"}>
              {PRICE_LEVEL_LABEL[insights.price_level]?.label ?? insights.price_level}
            </span>
          )}
          {insights.typical_price_range && (
            <span className="text-gray-500">
              Typical range: ${insights.typical_price_range[0]}–${insights.typical_price_range[1]}
            </span>
          )}
          {insights.lowest_price && (
            <span className="text-gray-500">Lowest seen: ${insights.lowest_price}</span>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Skeletons */}
      {loading && (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && searched && results.length === 0 && !error && (
        <p className="text-gray-500 text-sm text-center py-8">No flights found.</p>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-gray-400">{results.length} result{results.length !== 1 ? "s" : ""} · via Google Flights</p>
          {results.map((offer, i) => (
            <FlightCard key={i} offer={offer} rank={i} />
          ))}
        </div>
      )}
    </div>
  );
}

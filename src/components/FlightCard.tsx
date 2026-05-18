"use client";

import Image from "next/image";
import { useState } from "react";
import { FlightOffer, FlightSegment, Layover } from "@/types/flights";

function formatMinutes(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function formatTime(datetime: string) {
  const date = new Date(datetime);
  if (isNaN(date.getTime())) return datetime.split(" ")[1]?.slice(0, 5) ?? datetime;
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function formatDate(datetime: string) {
  const date = new Date(datetime);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function parseBaggageLine(line: string): { label: string; free: boolean; price: string | null } {
  const priceMatch = line.match(/:\s*(\d+)/);
  const free = /free/i.test(line) || (!priceMatch && !/fee/i.test(line));
  return {
    label: line.replace(/:\s*\d+/, "").trim(),
    free,
    price: priceMatch ? `$${priceMatch[1]}` : null,
  };
}

function SegmentRow({ segment }: { segment: FlightSegment }) {
  return (
    <div className="flex items-center gap-3">
      {segment.airline_logo && (
        <Image
          src={segment.airline_logo}
          alt={segment.airline}
          width={24}
          height={24}
          className="rounded object-contain shrink-0"
          unoptimized
        />
      )}
      <div className="flex-1 flex items-center gap-3 text-sm">
        <div className="text-center w-16">
          <div className="font-semibold">{formatTime(segment.departure_airport.time)}</div>
          <div className="text-gray-500 text-xs">{segment.departure_airport.id}</div>
          <div className="text-gray-400 text-xs">{formatDate(segment.departure_airport.time)}</div>
        </div>
        <div className="flex-1 flex flex-col items-center gap-0.5">
          <div className="text-gray-400 text-xs">{formatMinutes(segment.duration)}</div>
          <div className="w-full h-px bg-gray-200 relative">
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-gray-400" />
          </div>
          <div className="text-gray-400 text-xs">{segment.airline} · {segment.flight_number}</div>
        </div>
        <div className="text-center w-16">
          <div className="font-semibold">{formatTime(segment.arrival_airport.time)}</div>
          <div className="text-gray-500 text-xs">{segment.arrival_airport.id}</div>
          <div className="text-gray-400 text-xs">{formatDate(segment.arrival_airport.time)}</div>
        </div>
      </div>
    </div>
  );
}

function LayoverBadge({ layover }: { layover: Layover }) {
  return (
    <div className="flex items-center gap-2 py-1 px-3 my-1 ml-9 text-xs text-amber-700 bg-amber-50 rounded-full w-fit">
      <span>Layover {layover.name} ({layover.id}) · {formatMinutes(layover.duration)}</span>
      {layover.overnight && <span className="text-amber-500">· overnight</span>}
    </div>
  );
}

interface BaggageOption {
  provider: string;
  baggage: string[];
}

function BaggagePanel({ bookingToken, departureId, arrivalId, outboundDate }: {
  bookingToken: string;
  departureId: string;
  arrivalId: string;
  outboundDate: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<BaggageOption[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (options || loading) return;
    setLoading(true);
    try {
      const url = new URL("/api/flights/baggage", window.location.origin);
      url.searchParams.set("booking_token", bookingToken);
      url.searchParams.set("departure_id", departureId);
      url.searchParams.set("arrival_id", arrivalId);
      url.searchParams.set("outbound_date", outboundDate);
      const res = await fetch(url.toString());
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setOptions(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    if (!open) load();
    setOpen((v) => !v);
  }

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <button
        onClick={toggle}
        className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
      >
        <svg className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-90" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        Baggage fees
      </button>

      {open && (
        <div className="mt-2">
          {loading && (
            <div className="space-y-1.5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-100 rounded animate-pulse w-48" />
              ))}
            </div>
          )}
          {error && <p className="text-xs text-red-500">{error}</p>}
          {options && options.length === 0 && (
            <p className="text-xs text-gray-400">No baggage data available for this flight.</p>
          )}
          {options && options.length > 0 && (
            <div className="space-y-3">
              {options.map((opt, i) => (
                <div key={i}>
                  <div className="text-xs font-medium text-gray-500 mb-1">{opt.provider}</div>
                  <ul className="space-y-1">
                    {opt.baggage.map((line, j) => {
                      const parsed = parseBaggageLine(line);
                      return (
                        <li key={j} className="flex items-center justify-between text-xs">
                          <span className="text-gray-700">{parsed.label}</span>
                          <span className={parsed.free ? "text-green-600 font-medium" : "text-gray-900 font-medium"}>
                            {parsed.free ? "Free" : parsed.price ?? "Fee"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function FlightCard({ offer, rank }: { offer: FlightOffer; rank: number }) {
  const stops = offer.flights.length - 1;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          {offer.flights.map((seg, i) => (
            <div key={i}>
              <SegmentRow segment={seg} />
              {offer.layovers?.[i] && <LayoverBadge layover={offer.layovers[i]} />}
            </div>
          ))}
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xl font-bold text-gray-900">${offer.price}</div>
          <div className="text-xs text-gray-400">per person</div>
          <div className="text-xs text-gray-400 mt-1">
            {stops === 0 ? "Nonstop" : `${stops} stop${stops > 1 ? "s" : ""}`} · {formatMinutes(offer.total_duration)}
          </div>
          {rank === 0 && (
            <div className="text-xs text-green-600 font-medium mt-1">Best pick</div>
          )}
        </div>
      </div>

      {offer.carbon_emissions && (
        <div className={`mt-3 text-xs ${offer.carbon_emissions.difference_percent < 0 ? "text-green-600" : "text-gray-400"}`}>
          CO₂: {Math.round(offer.carbon_emissions.this_flight / 1000)}kg
          {offer.carbon_emissions.difference_percent !== 0 && (
            <span> ({offer.carbon_emissions.difference_percent > 0 ? "+" : ""}{offer.carbon_emissions.difference_percent}% vs typical)</span>
          )}
        </div>
      )}

      {offer.booking_token && (
        <BaggagePanel
          bookingToken={offer.booking_token}
          departureId={offer.flights[0].departure_airport.id}
          arrivalId={offer.flights[offer.flights.length - 1].arrival_airport.id}
          outboundDate={offer.flights[0].departure_airport.time.split(" ")[0]}
        />
      )}
    </div>
  );
}

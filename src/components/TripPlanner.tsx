"use client";

import { useState } from "react";
import { FlightSearch } from "./FlightSearch";
import { PriceCalendar } from "./PriceCalendar";

const TRIP_LEGS = [
  { label: "PBI → MCO", origin: "PBI", dest: "MCO", month: 5 },
  { label: "MCO → ATL", origin: "MCO", dest: "ATL", month: 5 },
  { label: "ATL → DCA", origin: "ATL", dest: "DCA", month: 6 },
  { label: "DCA → PBI", origin: "DCA", dest: "PBI", month: 6 },
];

type View = "search" | "calendar";

export function TripPlanner() {
  const [view, setView] = useState<View>("search");
  const [calLeg, setCalLeg] = useState(TRIP_LEGS[0]);
  const [searchDate, setSearchDate] = useState<string | undefined>();

  function handleCalendarSelect(date: string) {
    setSearchDate(date);
    setView("search");
  }

  return (
    <div className="space-y-5">
      {/* View toggle */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(["search", "calendar"] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={[
              "px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize",
              view === v ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700",
            ].join(" ")}
          >
            {v === "search" ? "Search" : "Price calendar"}
          </button>
        ))}
      </div>

      {view === "search" && (
        <FlightSearch prefilledDate={searchDate} />
      )}

      {view === "calendar" && (
        <div className="space-y-4">
          {/* Leg selector */}
          <div className="flex flex-wrap gap-2">
            {TRIP_LEGS.map((leg) => (
              <button
                key={leg.label}
                onClick={() => setCalLeg(leg)}
                className={[
                  "text-sm px-3 py-1.5 rounded-full border transition-colors",
                  calLeg.label === leg.label
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600",
                ].join(" ")}
              >
                {leg.label}
              </button>
            ))}
          </div>
          <PriceCalendar
            key={calLeg.label}
            origin={calLeg.origin}
            destination={calLeg.dest}
            adults="2"
            initialYear={2026}
            initialMonth={calLeg.month}
            onSelectDate={handleCalendarSelect}
          />
          <p className="text-xs text-gray-400 text-center">
            Click a date to open it in the search view
          </p>
        </div>
      )}
    </div>
  );
}

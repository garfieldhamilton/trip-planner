import { NextRequest, NextResponse } from "next/server";

const SERPAPI_BASE = "https://serpapi.com/search";

async function fetchDayPrice(
  origin: string,
  destination: string,
  date: string,
  adults: string
): Promise<{ date: string; price: number | null }> {
  const params = new URLSearchParams({
    engine: "google_flights",
    api_key: process.env.SERPAPI_KEY!,
    departure_id: origin,
    arrival_id: destination,
    outbound_date: date,
    type: "2",
    adults,
    currency: "USD",
    hl: "en",
    gl: "us",
  });

  try {
    const res = await fetch(`${SERPAPI_BASE}?${params}`, { signal: AbortSignal.timeout(15000) });
    const data = await res.json();
    if (data.error) return { date, price: null };

    const all = [...(data.best_flights ?? []), ...(data.other_flights ?? [])];
    const prices = all.map((f: { price: number }) => f.price).filter(Boolean);
    const price = prices.length ? Math.min(...prices) : null;
    return { date, price };
  } catch {
    return { date, price: null };
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const origin = searchParams.get("origin");
  const destination = searchParams.get("destination");
  const year = searchParams.get("year");
  const month = searchParams.get("month");
  const adults = searchParams.get("adults") ?? "1";

  if (!origin || !destination || !year || !month) {
    return NextResponse.json(
      { error: "origin, destination, year, and month are required" },
      { status: 400 }
    );
  }

  const y = parseInt(year);
  const m = parseInt(month);
  const daysInMonth = new Date(y, m, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dates: string[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m - 1, d);
    if (date >= today) {
      dates.push(`${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
  }

  // Batch into groups of 5 to avoid hammering the API
  const results: { date: string; price: number | null }[] = [];
  for (let i = 0; i < dates.length; i += 5) {
    const batch = dates.slice(i, i + 5);
    const batchResults = await Promise.all(
      batch.map((date) => fetchDayPrice(origin.toUpperCase(), destination.toUpperCase(), date, adults))
    );
    results.push(...batchResults);
  }

  return NextResponse.json(results);
}

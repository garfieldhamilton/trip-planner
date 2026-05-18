import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const token = sp.get("booking_token");
  const departure_id = sp.get("departure_id");
  const arrival_id = sp.get("arrival_id");
  const outbound_date = sp.get("outbound_date");

  if (!token) return NextResponse.json({ error: "booking_token required" }, { status: 400 });

  const params = new URLSearchParams({
    engine: "google_flights",
    api_key: process.env.SERPAPI_KEY!,
    booking_token: token,
    hl: "en",
    gl: "us",
    currency: "USD",
  });

  if (departure_id) params.set("departure_id", departure_id);
  if (arrival_id) params.set("arrival_id", arrival_id);
  if (outbound_date) params.set("outbound_date", outbound_date);

  try {
    const res = await fetch(`https://serpapi.com/search?${params}`);
    const data = await res.json();
    if (data.error) return NextResponse.json({ error: data.error }, { status: 400 });

    // Collect baggage_prices from all booking options
    const options: { provider: string; baggage: string[] }[] = [];
    for (const opt of data.booking_options ?? []) {
      const baggage: string[] = [];
      for (const bp of opt.baggage_prices ?? []) {
        if (Array.isArray(bp.together)) baggage.push(...bp.together);
        if (Array.isArray(bp.departing)) baggage.push(...bp.departing);
      }
      if (baggage.length) {
        options.push({ provider: opt.book_with ?? opt.together_price?.source ?? "Unknown", baggage });
      }
    }

    return NextResponse.json(options);
  } catch (err: unknown) {
    const error = err as { message?: string };
    return NextResponse.json({ error: error.message ?? "Failed" }, { status: 500 });
  }
}

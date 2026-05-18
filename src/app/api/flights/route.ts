import { NextRequest, NextResponse } from "next/server";

const SERPAPI_BASE = "https://serpapi.com/search";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const origin = searchParams.get("origin");
  const destination = searchParams.get("destination");
  const departureDate = searchParams.get("departureDate");
  const adults = searchParams.get("adults") ?? "1";
  const returnDate = searchParams.get("returnDate") ?? null;

  if (!origin || !destination || !departureDate) {
    return NextResponse.json(
      { error: "origin, destination, and departureDate are required" },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    engine: "google_flights",
    api_key: process.env.SERPAPI_KEY!,
    departure_id: origin.toUpperCase(),
    arrival_id: destination.toUpperCase(),
    outbound_date: departureDate,
    type: returnDate ? "1" : "2",
    adults,
    currency: "USD",
    hl: "en",
    gl: "us",
  });

  if (returnDate) params.set("return_date", returnDate);

  try {
    const res = await fetch(`${SERPAPI_BASE}?${params}`);
    const data = await res.json();

    if (data.error) {
      return NextResponse.json({ error: data.error }, { status: 400 });
    }

    const flights = [
      ...(data.best_flights ?? []),
      ...(data.other_flights ?? []),
    ];

    return NextResponse.json({ flights, price_insights: data.price_insights ?? null });
  } catch (err: unknown) {
    const error = err as { message?: string };
    return NextResponse.json(
      { error: error.message ?? "Failed to fetch flights" },
      { status: 500 }
    );
  }
}

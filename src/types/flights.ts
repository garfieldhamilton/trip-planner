export interface FlightOffer {
  flights: FlightSegment[];
  layovers?: Layover[];
  total_duration: number;
  price: number;
  type?: string;
  departure_token?: string;
  booking_token?: string;
  carbon_emissions?: {
    this_flight: number;
    typical_for_this_route: number;
    difference_percent: number;
  };
}

export interface FlightSegment {
  departure_airport: { name: string; id: string; time: string };
  arrival_airport: { name: string; id: string; time: string };
  duration: number;
  airplane: string;
  airline: string;
  airline_logo: string;
  flight_number: string;
  extensions?: string[];
  often_delayed_by_over_30_min?: boolean;
}

export interface Layover {
  duration: number;
  name: string;
  id: string;
  overnight?: boolean;
}

export interface PriceInsights {
  lowest_price?: number;
  price_level?: string;
  typical_price_range?: [number, number];
  price_history?: [number, number][];
}

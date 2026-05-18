declare module "amadeus" {
  interface AmadeusOptions {
    clientId: string;
    clientSecret: string;
    hostname?: "test" | "production";
  }

  interface AmadeusResponse {
    data: unknown;
  }

  interface FlightOffersSearch {
    get(params: Record<string, string>): Promise<AmadeusResponse>;
  }

  interface Shopping {
    flightOffersSearch: FlightOffersSearch;
  }

  class Amadeus {
    constructor(options: AmadeusOptions);
    shopping: Shopping;
  }

  export default Amadeus;
}

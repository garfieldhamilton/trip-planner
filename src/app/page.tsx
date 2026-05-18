import { TripPlanner } from "@/components/TripPlanner";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Trip Planner</h1>
          <p className="text-gray-500 mt-1 text-sm">
            PBI → Orlando → Atlanta → DC → PBI · May 29 – Jun 4
          </p>
        </div>
        <TripPlanner />
      </div>
    </main>
  );
}

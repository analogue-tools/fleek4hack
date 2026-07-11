import { DemandForm } from "@/components/DemandForm";

export default function DemandNewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Post demand</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Describe what you want in plain English. We map to closed enums for matching.
        </p>
      </div>
      <DemandForm />
    </div>
  );
}

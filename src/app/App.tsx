import { Header } from "@/components/Header";
import { MonitoringDashboard } from "@/components/MonitoringDashboard";
import { BlueTeamDashboard } from "@/components/BlueTeamDashboard";
import { useEffect, useState } from "react";
import { useSimulationStore } from "@/core/state";

export function App() {
	const [view, setView] = useState<"blue" | "full">("blue");

	// Only run the simulator when the full chaos dashboard is active
	useEffect(() => {
		if (view !== "full") return;
		const stop = useSimulationStore.getState().startSimulationTick();
		return () => stop();
	}, [view]);

	return (
		<div className="min-h-full">
			<Header />
			<main className="mx-auto w-full max-w-none px-6 py-6">
				<div className="mb-4 flex items-center gap-2">
					<button
						className={`px-3 py-1 rounded text-xs border ${view === "blue" ? "bg-white/10 border-white/40" : "bg-white/5 border-white/10"}`}
						onClick={() => setView("blue")}
					>
						Blue Team Dashboard
					</button>
					<button
						className={`px-3 py-1 rounded text-xs border ${view === "full" ? "bg-white/10 border-white/40" : "bg-white/5 border-white/10"}`}
						onClick={() => setView("full")}
					>
						Full Chaos Dashboard
					</button>
				</div>
				{view === "blue" ? <BlueTeamDashboard /> : <MonitoringDashboard />}
			</main>
		</div>
	);
}

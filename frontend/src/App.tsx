import { useMemo, useState } from "react";
import CampusMap from "./components/CampusMap";
import RoomList from "./components/RoomList";
import WalkingRoutesTable from "./components/WalkingRoutesTable";
import { MAX_SELECTED_ROOMS } from "./config";
import { useRooms } from "./hooks/useRooms";
import { useWalkingRoutes } from "./hooks/useWalkingRoutes";
import type { Room, WalkingRoute } from "./types";

function App() {
	const { rooms, loading, error } = useRooms();
	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const [favouriteIds, setFavouriteIds] = useState<ReadonlySet<string>>(new Set());
	const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

	const selectedRooms = useMemo(() => {
		const roomsById = new Map(rooms.map((room) => [room.id, room]));
		return selectedIds.map((id) => roomsById.get(id)).filter((room): room is Room => room !== undefined);
	}, [rooms, selectedIds]);
	const routes = useWalkingRoutes(selectedRooms);
	// Derived rather than stored, so a route disappears as soon as one of its rooms is deselected.
	const selectedRoute = routes.find((route) => route.id === selectedRouteId) ?? null;

	function toggleSelected(room: Room) {
		if (selectedIds.includes(room.id)) {
			setSelectedIds(selectedIds.filter((id) => id !== room.id));
			if (selectedRoute?.from.id === room.id || selectedRoute?.to.id === room.id) {
				setSelectedRouteId(null);
			}
		} else if (selectedIds.length < MAX_SELECTED_ROOMS) {
			setSelectedIds([...selectedIds, room.id]);
		}
	}

	function toggleFavourite(room: Room) {
		setFavouriteIds((current) => {
			const next = new Set(current);
			if (!next.delete(room.id)) {
				next.add(room.id);
			}
			return next;
		});
	}

	function toggleRoute(route: WalkingRoute) {
		setSelectedRouteId((current) => (current === route.id ? null : route.id));
	}

	return (
		<>
			<h1 className="text-4xl font-bold text-center mt-6">UBC Campus Explorer</h1>
			<p className="text-white text-center mt-2 max-w-lg mx-auto leading-tight">
				Welcome to UBC Campus Explorer! Discover the best walking routes between various rooms on campus. Choose 2-
				{MAX_SELECTED_ROOMS} rooms at a time, and then click on one of the rows from the Walking Distances table to view
				the fastest route on the map.
			</p>
			<div className="flex flex-col items-center mt-6 space-y-4 h-screen">
				<div className="flex justify-center items-center w-full max-w-[90%] mt-6 space-x-6 h-2/3">
					<CampusMap rooms={rooms} route={selectedRoute?.geometry ?? null} />
					<RoomList
						rooms={rooms}
						loading={loading}
						error={error}
						selectedIds={selectedIds}
						favouriteIds={favouriteIds}
						onToggleSelected={toggleSelected}
						onToggleFavourite={toggleFavourite}
					/>
					<WalkingRoutesTable routes={routes} selectedRouteId={selectedRoute?.id ?? null} onToggleRoute={toggleRoute} />
				</div>
			</div>
		</>
	);
}

export default App;

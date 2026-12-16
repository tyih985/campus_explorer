import { useState } from "react";
import type { Room } from "../types";
import RoomListItem from "./RoomListItem";

type Tab = "all" | "favourites";

const TABS: Array<{ id: Tab; label: string }> = [
	{ id: "all", label: "All Rooms" },
	{ id: "favourites", label: "Favourites" },
];

interface RoomListProps {
	rooms: Room[];
	loading: boolean;
	error: string | null;
	selectedIds: string[];
	favouriteIds: ReadonlySet<string>;
	onToggleSelected: (room: Room) => void;
	onToggleFavourite: (room: Room) => void;
}

function RoomList({
	rooms,
	loading,
	error,
	selectedIds,
	favouriteIds,
	onToggleSelected,
	onToggleFavourite,
}: RoomListProps) {
	const [activeTab, setActiveTab] = useState<Tab>("all");
	const visibleRooms = activeTab === "all" ? rooms : rooms.filter((room) => favouriteIds.has(room.id));

	let status: string | null = null;
	if (loading) {
		status = "Loading rooms…";
	} else if (error) {
		status = `Could not load rooms: ${error}`;
	} else if (visibleRooms.length === 0) {
		status = activeTab === "all" ? "No rooms found." : "No favourites yet.";
	}

	return (
		<div className="w-1/3 bg-white shadow-lg rounded-lg p-6 overflow-y-auto h-full text-lg">
			<h2 className="text-2xl font-semibold mb-4 text-gray-700">Rooms List</h2>
			<div className="flex mb-4 border-b">
				{TABS.map((tab) => (
					<button
						key={tab.id}
						type="button"
						className={`py-2 px-4 ${
							activeTab === tab.id ? "border-b-2 border-blue-500 text-blue-500" : "text-gray-500"
						}`}
						onClick={() => setActiveTab(tab.id)}
					>
						{tab.label}
					</button>
				))}
			</div>
			{status ? (
				<p className="text-gray-500 italic">{status}</p>
			) : (
				<ul className="space-y-2">
					{visibleRooms.map((room) => (
						<RoomListItem
							key={room.id}
							room={room}
							selected={selectedIds.includes(room.id)}
							favourite={favouriteIds.has(room.id)}
							onToggleSelected={onToggleSelected}
							onToggleFavourite={onToggleFavourite}
						/>
					))}
				</ul>
			)}
		</div>
	);
}

export default RoomList;

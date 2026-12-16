import type { Room } from "../types";

// Rows come back keyed by "<datasetId>_<field>"; the app expects a dataset added with the id "rooms".
interface RoomRow {
	rooms_name: string;
	rooms_shortname: string;
	rooms_number: string;
	rooms_fullname: string;
	rooms_address: string;
	rooms_lat: number;
	rooms_lon: number;
	rooms_seats: number;
}

const ROOMS_QUERY = {
	WHERE: {},
	OPTIONS: {
		COLUMNS: [
			"rooms_name",
			"rooms_shortname",
			"rooms_number",
			"rooms_fullname",
			"rooms_address",
			"rooms_lat",
			"rooms_lon",
			"rooms_seats",
		],
		ORDER: { dir: "UP", keys: ["rooms_shortname", "rooms_number"] },
	},
};

export async function fetchRooms(signal?: AbortSignal): Promise<Room[]> {
	const response = await fetch("/api/query", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(ROOMS_QUERY),
		signal,
	});
	const body = await response.json().catch(() => ({}));
	if (!response.ok || !Array.isArray(body.result)) {
		throw new Error(body.error ?? `Query failed with status ${response.status}`);
	}
	return (body.result as RoomRow[]).map((row) => ({
		id: row.rooms_name,
		shortname: row.rooms_shortname,
		number: row.rooms_number,
		fullname: row.rooms_fullname,
		address: row.rooms_address,
		lat: row.rooms_lat,
		lon: row.rooms_lon,
		seats: row.rooms_seats,
	}));
}

import type { LineString } from "geojson";

export interface Room {
	/** Unique room name from the backend, e.g. "DMP_110". */
	id: string;
	shortname: string;
	number: string;
	fullname: string;
	address: string;
	lat: number;
	lon: number;
	seats: number;
}

export interface WalkingRoute {
	id: string;
	from: Room;
	to: Room;
	/** null when the Directions API had no route or the request failed. */
	minutes: number | null;
	/** null for same-building pairs and failed requests. */
	geometry: LineString | null;
}

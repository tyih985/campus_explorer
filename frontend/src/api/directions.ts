import type { LineString } from "geojson";
import { MAPBOX_TOKEN } from "../config";
import type { Room } from "../types";

const SECONDS_PER_MINUTE = 60;

export interface WalkingDirections {
	minutes: number;
	geometry: LineString;
}

/** Fetches the fastest walking route between two rooms, or null if Mapbox has none. */
export async function fetchWalkingDirections(
	from: Room,
	to: Room,
	signal?: AbortSignal
): Promise<WalkingDirections | null> {
	const coordinates = `${from.lon},${from.lat};${to.lon},${to.lat}`;
	const url =
		`https://api.mapbox.com/directions/v5/mapbox/walking/${coordinates}` +
		`?geometries=geojson&access_token=${MAPBOX_TOKEN}`;

	const response = await fetch(url, { signal });
	if (!response.ok) {
		throw new Error(`Mapbox Directions request failed with status ${response.status}`);
	}
	const data = await response.json();
	const route = data.routes?.[0];
	if (!route) {
		return null;
	}
	return { minutes: Math.round(route.duration / SECONDS_PER_MINUTE), geometry: route.geometry };
}

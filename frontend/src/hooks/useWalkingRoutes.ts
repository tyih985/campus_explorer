import { useEffect, useRef, useState } from "react";
import { fetchWalkingDirections } from "../api/directions";
import { SAME_BUILDING_MINUTES } from "../config";
import type { Room, WalkingRoute } from "../types";

function getRoomPairs(rooms: Room[]): Array<[Room, Room]> {
	const pairs: Array<[Room, Room]> = [];
	for (let i = 0; i < rooms.length; i++) {
		for (let j = i + 1; j < rooms.length; j++) {
			pairs.push([rooms[i], rooms[j]]);
		}
	}
	return pairs;
}

async function getWalkingRoute(
	from: Room,
	to: Room,
	cache: Map<string, WalkingRoute>,
	signal: AbortSignal
): Promise<WalkingRoute> {
	const id = `${from.id}|${to.id}`;
	const cached = cache.get(id);
	if (cached) {
		return cached;
	}

	if (from.lat === to.lat && from.lon === to.lon) {
		const route = { id, from, to, minutes: SAME_BUILDING_MINUTES, geometry: null };
		cache.set(id, route);
		return route;
	}

	try {
		const directions = await fetchWalkingDirections(from, to, signal);
		const route = { id, from, to, minutes: directions?.minutes ?? null, geometry: directions?.geometry ?? null };
		cache.set(id, route);
		return route;
	} catch (error) {
		if (!signal.aborted) {
			console.error(`Could not fetch walking route ${id}:`, error);
		}
		// Not cached, so the pair is retried the next time the selection changes.
		return { id, from, to, minutes: null, geometry: null };
	}
}

/** Walking routes between every pair of the given rooms, in selection order. */
export function useWalkingRoutes(rooms: Room[]): WalkingRoute[] {
	const cache = useRef(new Map<string, WalkingRoute>());
	const [routes, setRoutes] = useState<WalkingRoute[]>([]);

	useEffect(() => {
		const controller = new AbortController();
		const pairs = getRoomPairs(rooms);
		Promise.all(pairs.map(([from, to]) => getWalkingRoute(from, to, cache.current, controller.signal))).then(
			(result) => {
				if (!controller.signal.aborted) {
					setRoutes(result);
				}
			}
		);
		return () => controller.abort();
	}, [rooms]);

	return routes;
}

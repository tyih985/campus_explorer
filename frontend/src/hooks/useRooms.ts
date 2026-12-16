import { useEffect, useState } from "react";
import { fetchRooms } from "../api/rooms";
import type { Room } from "../types";

interface RoomsState {
	rooms: Room[];
	loading: boolean;
	error: string | null;
}

export function useRooms(): RoomsState {
	const [state, setState] = useState<RoomsState>({ rooms: [], loading: true, error: null });

	useEffect(() => {
		const controller = new AbortController();
		fetchRooms(controller.signal)
			.then((rooms) => setState({ rooms, loading: false, error: null }))
			.catch((error: unknown) => {
				if (controller.signal.aborted) {
					return;
				}
				const message = error instanceof Error ? error.message : String(error);
				setState({ rooms: [], loading: false, error: message });
			});
		return () => controller.abort();
	}, []);

	return state;
}

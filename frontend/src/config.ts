// Public (pk.*) Mapbox token. Override with VITE_MAPBOX_TOKEN in frontend/.env.local.
export const MAPBOX_TOKEN =
	import.meta.env.VITE_MAPBOX_TOKEN ??
	"pk.eyJ1IjoiYXJpcmkiLCJhIjoiY204bDg0aTRvMDJyajJpb2h6MjR2aGpjMyJ9.M4NVyZ2FrkCZJhkHhO0pXQ";

export const UBC_CENTER: [number, number] = [-123.2504, 49.2612];
export const MAP_ZOOM = 15;

export const MAX_SELECTED_ROOMS = 5;

// Walking time shown for two rooms in the same building (no Directions API call is made).
export const SAME_BUILDING_MINUTES = 2;

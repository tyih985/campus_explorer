import type { FeatureCollection, LineString } from "geojson";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { MAP_ZOOM, MAPBOX_TOKEN, UBC_CENTER } from "../config";
import type { Room } from "../types";

mapboxgl.accessToken = MAPBOX_TOKEN;

const ROUTE_LAYER_ID = "selected-route";
const NO_ROUTE: FeatureCollection = { type: "FeatureCollection", features: [] };

interface Building {
	shortname: string;
	fullname: string;
	lat: number;
	lon: number;
}

function getBuildings(rooms: Room[]): Building[] {
	const buildings = new Map<string, Building>();
	for (const { shortname, fullname, lat, lon } of rooms) {
		if (!buildings.has(shortname)) {
			buildings.set(shortname, { shortname, fullname, lat, lon });
		}
	}
	return [...buildings.values()];
}

interface CampusMapProps {
	rooms: Room[];
	route: LineString | null;
}

function CampusMap({ rooms, route }: CampusMapProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [map, setMap] = useState<mapboxgl.Map | null>(null);
	const buildings = useMemo(() => getBuildings(rooms), [rooms]);

	// Create the map once; the effects below only update markers and the route layer.
	useEffect(() => {
		const instance = new mapboxgl.Map({
			container: containerRef.current!,
			style: "mapbox://styles/mapbox/streets-v11",
			center: UBC_CENTER,
			zoom: MAP_ZOOM,
		});
		instance.on("load", () => {
			instance.addSource(ROUTE_LAYER_ID, { type: "geojson", data: NO_ROUTE });
			instance.addLayer({
				id: ROUTE_LAYER_ID,
				type: "line",
				source: ROUTE_LAYER_ID,
				layout: { "line-join": "round", "line-cap": "round" },
				paint: { "line-color": "#800080", "line-width": 3 },
			});
			setMap(instance);
		});
		return () => {
			setMap(null);
			instance.remove();
		};
	}, []);

	useEffect(() => {
		if (!map) {
			return;
		}
		const markers = buildings.map((building) =>
			new mapboxgl.Marker()
				.setLngLat([building.lon, building.lat])
				.setPopup(
					new mapboxgl.Popup({ className: "text-gray-700" }).setText(`${building.fullname} (${building.shortname})`)
				)
				.addTo(map)
		);
		return () => markers.forEach((marker) => marker.remove());
	}, [map, buildings]);

	useEffect(() => {
		const source = map?.getSource(ROUTE_LAYER_ID) as mapboxgl.GeoJSONSource | undefined;
		source?.setData(route ?? NO_ROUTE);
	}, [map, route]);

	return <div ref={containerRef} className="w-2/3 h-full rounded-lg" />;
}

export default CampusMap;

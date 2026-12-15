import type { WalkingRoute } from "../types";

interface WalkingRoutesTableProps {
	routes: WalkingRoute[];
	selectedRouteId: string | null;
	onToggleRoute: (route: WalkingRoute) => void;
}

function WalkingRoutesTable({ routes, selectedRouteId, onToggleRoute }: WalkingRoutesTableProps) {
	if (routes.length === 0) {
		return null;
	}

	return (
		<div className="w-1/3 bg-white shadow-lg rounded-lg p-6 h-full overflow-y-auto">
			<h2 className="text-2xl font-semibold mb-4 text-gray-700">Walking Distances</h2>
			<table className="w-full text-left border-collapse">
				<tbody>
					{routes.map((route) => {
						const selected = route.id === selectedRouteId;
						const selectable = route.geometry !== null;
						return (
							<tr
								key={route.id}
								className={`border-b transition duration-150 ease-in-out ${
									selected ? "bg-blue-200 hover:bg-blue-300" : "bg-gray-100 hover:bg-gray-200"
								} ${selectable ? "cursor-pointer" : ""}`}
								onClick={selectable ? () => onToggleRoute(route) : undefined}
							>
								<td className="py-2 w-3/4 text-gray-700 whitespace-nowrap font-bold">
									{route.from.shortname} {route.from.number} - {route.to.shortname} {route.to.number}
								</td>
								<td className="py-2 w-1/4 text-gray-700">
									{route.minutes !== null ? `${route.minutes} min` : <span className="text-gray-500 italic">N/A</span>}
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}

export default WalkingRoutesTable;

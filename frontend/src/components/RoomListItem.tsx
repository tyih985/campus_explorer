import type { Room } from "../types";
import HeartIcon from "./HeartIcon";

interface RoomListItemProps {
	room: Room;
	selected: boolean;
	favourite: boolean;
	onToggleSelected: (room: Room) => void;
	onToggleFavourite: (room: Room) => void;
}

function RoomListItem({ room, selected, favourite, onToggleSelected, onToggleFavourite }: RoomListItemProps) {
	return (
		<li
			className={`p-3 rounded-lg transition cursor-pointer text-gray-700 ${
				selected ? "bg-blue-200 hover:bg-blue-300" : "bg-gray-100 hover:bg-gray-200"
			}`}
			onClick={() => onToggleSelected(room)}
		>
			<div className="flex justify-between items-center w-full">
				<div>
					<span className="font-semibold text-xl">{`${room.shortname} ${room.number}`}</span>
					{selected && (
						<div className="mt-2 pl-4 flex flex-col">
							<span className="text-lg text-gray-600">{room.fullname}</span>
							<span className="text-lg text-gray-500">{room.address}</span>
							<span className="text-lg text-gray-500">{`Seats: ${room.seats}`}</span>
						</div>
					)}
				</div>
				<button
					type="button"
					className="mr-2"
					aria-label={favourite ? "Remove from favourites" : "Add to favourites"}
					onClick={(event) => {
						event.stopPropagation();
						onToggleFavourite(room);
					}}
				>
					<HeartIcon filled={favourite} />
				</button>
			</div>
		</li>
	);
}

export default RoomListItem;

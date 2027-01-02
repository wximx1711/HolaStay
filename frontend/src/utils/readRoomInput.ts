import type { RoomInput } from "../services/api";
export function readRoomInput(form: HTMLFormElement): RoomInput {
  const data = new FormData(form);
  return {
    propertyId: String(data.get("propertyId")),
    title: String(data.get("title")),
    description: String(data.get("description")),
    roomType: String(data.get("roomType")),
    sizeM2: Number(data.get("sizeM2")),
    maxOccupancy: Number(data.get("maxOccupancy")),
    rentVnd: Number(data.get("rentVnd")),
    depositVnd: Number(data.get("depositVnd")),
    electricityVnd: Number(data.get("electricityVnd")),
    waterVnd: Number(data.get("waterVnd")),
    internetVnd: Number(data.get("internetVnd")),
    serviceVnd: Number(data.get("serviceVnd")),
    parkingVnd: Number(data.get("parkingVnd")),
  };
}

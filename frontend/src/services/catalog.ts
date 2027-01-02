import { api, request, mediaUrl, type PublicRoom } from "./api";
import { money } from "../utils/format";

export type RefListing = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  photos: number[];
  price: number | null;
  maxPrice: number | null;
  category: string | null;
  amenities: string | null;
  capacity: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  available: boolean | null;
  description: string | null;
  sizeM2: number | null;
  depositVnd: number | null;
  dataVerified: boolean;
};
export const referencePath = "/api/v1/rooms/references";
export const referencePhoto = (id: number) =>
  (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "") +
  referencePath +
  "/photos/" +
  id +
  "?v=2";
export type CatalogRoom =
  | PublicRoom
  | {
      id: string;
      title: string;
      area: string;
      address: string;
      rentVnd: number | null;
      sizeM2: number | null;
      occupancyStatus: string;
      verificationStatus: string;
      imageIds: string[];
      reference: RefListing;
    };
export function cover(room: CatalogRoom) {
  return "reference" in room
    ? referencePhoto(room.reference.photos[0])
    : mediaUrl(room.imageIds[0]);
}
export function price(r: RefListing) {
  if (r.price == null) return "Chưa cập nhật giá";
  return (
    money(r.price) +
    (r.maxPrice != null && r.maxPrice > r.price
      ? " – " + money(r.maxPrice)
      : "")
  );
}
export const rent = (r: CatalogRoom) =>
  "reference" in r ? price(r.reference) : money(r.rentVnd);
export function asRoom(r: RefListing): CatalogRoom {
  return {
    reference: r,
    id: "ref-" + r.id,
    title: r.name,
    area: "Hòa Lạc",
    address: r.category || "",
    sizeM2: r.sizeM2,
    rentVnd: r.price,
    occupancyStatus:
      r.available == null ? "UNKNOWN" : r.available ? "AVAILABLE" : "OCCUPIED",
    verificationStatus: r.dataVerified ? "DATA_VERIFIED" : "UNVERIFIED",
    imageIds: r.photos.map(String),
  };
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
export async function catalog(query: string) {
  const params = new URLSearchParams(query);
  params.set("size", "30");
  params.set("page", "0");
  const [first, all] = await Promise.all([
    api.rooms(params),
    request<RefListing[]>(referencePath),
  ]);
  const managed = [...first.content];
  for (let i = 1; i < first.page.totalPages; i++) {
    params.set("page", String(i));
    managed.push(...(await api.rooms(params)).content);
  }
  const keyword = normalize(params.get("keyword") || "");
  const area = normalize(params.get("area") || "");
  const references = all.filter((r) => {
    const location = normalize("Hòa Lạc " + r.name);
    return (
      location.includes(area) &&
      normalize([location, r.category, r.amenities].join(" ")).includes(
        keyword,
      ) &&
      (params.get("availableOnly") !== "true" || r.available === true) &&
      (!params.has("minRent") ||
        (r.maxPrice ?? r.price ?? -1) >= Number(params.get("minRent"))) &&
      (!params.has("maxRent") ||
        (r.price != null && r.price <= Number(params.get("maxRent"))))
    );
  });
  const content: CatalogRoom[] = [...managed, ...references.map(asRoom)];
  const sort = params.get("sort");
  if (sort === "price_asc" || sort === "price_desc")
    content.sort((a, b) =>
      a.rentVnd == null
        ? Number(b.rentVnd != null)
        : b.rentVnd == null
          ? -1
          : (a.rentVnd - b.rentVnd) * (sort === "price_asc" ? 1 : -1),
    );
  return { content, managed, references };
}

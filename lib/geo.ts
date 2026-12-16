import type { Transport } from "./types";

// Where trips can start from, and rough coordinates for distances (sample numbers, not routing data).
export const origins = [
  { id: "bengaluru", name: "Bengaluru", lat: 12.97, lng: 77.59 },
  { id: "mysuru", name: "Mysuru", lat: 12.3, lng: 76.64 },
  { id: "mumbai", name: "Mumbai", lat: 19.08, lng: 72.88 },
  { id: "delhi", name: "Delhi", lat: 28.61, lng: 77.21 },
  { id: "hyderabad", name: "Hyderabad", lat: 17.39, lng: 78.49 },
  { id: "chennai", name: "Chennai", lat: 13.08, lng: 80.27 },
  { id: "pune", name: "Pune", lat: 18.52, lng: 73.86 },
  { id: "kolkata", name: "Kolkata", lat: 22.57, lng: 88.36 },
  { id: "kochi", name: "Kochi", lat: 9.93, lng: 76.27 },
  { id: "ahmedabad", name: "Ahmedabad", lat: 23.02, lng: 72.57 },
];

export const originById = (id: string) => origins.find((o) => o.id === id) ?? origins[0];

// Base town for each destination, used for leg distances.
export const destCoords: Record<string, { lat: number; lng: number }> = {
  ladakh: { lat: 34.15, lng: 77.58 },
  spiti: { lat: 32.22, lng: 78.07 },
  manali: { lat: 32.24, lng: 77.19 },
  kashmir: { lat: 34.08, lng: 74.8 },
  rishikesh: { lat: 30.09, lng: 78.27 },
  jaipur: { lat: 26.91, lng: 75.79 },
  jodhpur: { lat: 26.24, lng: 73.02 },
  udaipur: { lat: 24.58, lng: 73.68 },
  varanasi: { lat: 25.32, lng: 83.01 },
  sikkim: { lat: 27.33, lng: 88.61 },
  darjeeling: { lat: 27.04, lng: 88.26 },
  kaziranga: { lat: 26.58, lng: 93.17 },
  hampi: { lat: 15.34, lng: 76.46 },
  mysuru: { lat: 12.3, lng: 76.64 },
  kerala: { lat: 9.49, lng: 76.33 },
  munnar: { lat: 10.09, lng: 77.06 },
  goa: { lat: 15.5, lng: 73.83 },
  andaman: { lat: 11.62, lng: 92.73 },
};

type Point = { lat: number; lng: number };

function straightKm(a: Point, b: Point) {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface Leg {
  from: string;
  to: string;
  mode: Transport;
  km: number; // road or air distance, rounded
  hours: number;
  cost: number; // per person, INR
}

const r10 = (n: number) => Math.max(10, Math.round(n / 10) * 10);
const r100 = (n: number) => Math.round(n / 100) * 100;

/** Distance, time and per-person cost of one leg by the chosen mode. Sample rates, tuned to feel right. */
export const hillyPlaces = new Set(["ladakh", "spiti", "manali", "kashmir", "sikkim", "darjeeling"]);

export function legBetween(fromName: string, from: Point, toName: string, to: Point, mode: Transport, hilly = false): Leg {
  const air = straightKm(from, to);
  const road = air * (hilly ? 2 : 1.25); // mountain roads wind a lot
  const slow = hilly ? 0.7 : 1; // and are slower
  switch (mode) {
    case "flight":
      return { from: fromName, to: toName, mode, km: r10(air), hours: 1.5 + air / 700, cost: r100(2200 + 4 * air) };
    case "train":
      return { from: fromName, to: toName, mode, km: r10(road), hours: road / (42 * slow), cost: r100(250 + 1.2 * road) };
    case "bus":
      return { from: fromName, to: toName, mode, km: r10(road), hours: road / (40 * slow), cost: r100(300 + 1.4 * road) };
    default:
      return { from: fromName, to: toName, mode, km: r10(road), hours: road / (45 * slow), cost: r100((200 + 1.7 * road) * (hilly ? 2.5 : 1)) };
  }
}

export function hoursLabel(h: number) {
  if (h < 1) return `${Math.max(5, Math.round(h * 60))} min`;
  if (h < 24) {
    const m = Math.round((h - Math.floor(h)) * 60);
    return m >= 5 ? `${Math.floor(h)} h ${m} m` : `${Math.round(h)} h`;
  }
  const d = Math.floor(h / 24);
  const rest = Math.round(h - d * 24);
  return rest ? `${d} d ${rest} h` : `${d} d`;
}

export const kmLabel = (km: number) => `${km.toLocaleString("en-IN")} km`;

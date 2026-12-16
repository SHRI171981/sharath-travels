// Shared types for the whole app. The mock backend (lib/mock) stores these in the browser.

export type Role = "visitor" | "customer" | "owner";

export type TripStatus =
  | "enquiry" // customer sent a request, nothing quoted yet
  | "quoted" // owner sent three plans
  | "approved" // customer approved a plan, advance not paid yet
  | "advance_paid" // advance confirmed by the owner
  | "confirmed" // fully paid
  | "completed" // travelled
  | "cancelled";

export type Tier = "economy" | "comfort" | "premium";
export type Transport = "flight" | "train" | "bus" | "cab";
export type Style =
  | "honeymoon"
  | "adventure"
  | "family"
  | "solo"
  | "friends"
  | "hills"
  | "wildlife"
  | "beaches"
  | "heritage";

export interface Destination {
  slug: string;
  name: string;
  state: string;
  tagline: string;
  blurb: string;
  styles: Style[];
  bestMonths: number[]; // 1-12
  suggestedNights: number;
  perNight: number; // economy price per person per night, stay + local transfers (INR)
  highlights: string[];
  image: string;
  imageSm: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  createdAt: string;
}

export interface Stop {
  destination: string; // slug
  nights: number;
  transportIn: Transport; // how the traveller reaches this stop
  addons?: string[]; // ids of nearby add-ons (lib/addons.ts)
}

export interface QuoteLine {
  label: string;
  amount: number;
}

export interface Quote {
  tier: Tier;
  lines: QuoteLine[];
  marginPct: number;
  total: number;
  summary: string;
}

export interface Payment {
  id: string;
  kind: "advance" | "balance";
  amount: number;
  method: "upi" | "bank";
  reference: string;
  status: "pending" | "confirmed";
  at: string;
}

export interface Message {
  id: string;
  from: "customer" | "owner";
  text: string;
  at: string;
}

export interface TimelineEvent {
  id: string;
  at: string;
  text: string;
  by: "customer" | "owner" | "system";
}

export interface Trip {
  id: string;
  ref: string; // for example SH-1042, what a customer quotes on WhatsApp
  customerId: string;
  origin: string; // starting city id (lib/geo.ts)
  adults: number;
  children: number;
  styles: Style[];
  stops: Stop[];
  startDate: string; // yyyy-mm-dd
  budget: string; // free text from the builder
  notes: string;
  status: TripStatus;
  createdAt: string;
  estimate: number; // rough number shown in the builder
  quotes: Quote[];
  approvedTier?: Tier;
  payments: Payment[];
  messages: Message[];
  timeline: TimelineEvent[];
}

export interface DB {
  version: number;
  seededAt: string;
  customers: Customer[];
  trips: Trip[];
  settings: {
    upiId: string;
    bankName: string;
    bankAccount: string;
    bankIfsc: string;
    advancePct: number;
  };
}

export interface Session {
  role: Role;
  customerId?: string;
}

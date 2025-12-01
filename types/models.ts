export type VehicleCategory =
  | "citadine"
  | "berline"
  | "suv"
  | "utilitaire"
  | "moto"
  | "autre";

export interface VehicleInfo {
  category: VehicleCategory;
  brand: string;
  model: string;
  color: string;
}

export type UserParkingStatus = "idle" | "searching" | "leaving";

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  phone?: string;
  passwordHash: string; // simplifié local
  vehicle?: VehicleInfo;
  status: UserParkingStatus;
  lastLocation?: GeoPoint;
  radiusKm?: number;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface ConversationMessage {
  id: string;
  fromUserId: string;
  toUserId: string;
  body: string;
  createdAt: number; // epoch ms
}

export interface Conversation {
  id: string; // could be sorted user ids
  userIds: [string, string];
  messages: ConversationMessage[];
  updatedAt: number;
}

export const STATUS_COLORS: Record<UserParkingStatus, string> = {
  idle: "#999999",
  searching: "#ff9800",
  leaving: "#4caf50",
};

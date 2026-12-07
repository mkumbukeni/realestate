import type { CountryCode } from "react-native-country-picker-modal";
import type { AddClientRequest, ListingType } from "@/app/types/client/client";

export type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneCountryCode: string;
  phoneCountryIso: CountryCode;
  worthCheck: "yes" | "no" | null;
  listingType: ListingType | null;
  propertyType: string | null;
  region: string | null;
  district: string | null;
  area: string | null;
  visibility: "public" | "private" | null;
  description: string;
  minPrice: string;
  maxPrice: string;
  minBedrooms: string;
  maxBedrooms: string;
  waNotify: "yes" | "no";
  waNumber: string;
  waCountryCode: string;
  waCountryIso: CountryCode;
};

export type PostCode = {
  id: number;
  region: string;
  district_code: string;
  district_name: string;
  location_name: string;
  location_code: string;
  latitude: number | null;
  longitude: number | null;
  google_map_link: string | null;
  last_sync_date: string | null;
  created_at: string;
  updated_at: string;
};

export type SelectKey =
  | "propertyType"
  | "region"
  | "district"
  | "area";

export type SubmitPayload = AddClientRequest & {
  visibility: "public" | "private";
  description?: string;
  worth_check?: "yes" | "no" | null;
};


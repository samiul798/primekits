import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

export type BusinessSettings = {
  businessName: string;
  tagline: string;
  logo: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  deliveryInsideDhaka: number;
  deliverySubDhaka: number;
  deliveryOutsideDhaka: number;
  freeDeliveryAbove: number;
  reservationExpiryMinutes: number;
  riskSuccessLow: number;
  riskSuccessMedium: number;
  riskRejectHigh: number;
  announcement: string;
  sizeChartImage: string;
  sizeChartNote: string;
  productDisplayOrder: string[];
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: "PrimeKits Studio",
  tagline: "Jerseys, T-shirts, shirts, hoodies and high-necks",
  logo: "",
  phone: "01580668021",
  whatsapp: "01580668021",
  email: "support@primekits.studio",
  address: "Dhaka, Bangladesh",
  facebook: "https://www.facebook.com/profile.php?id=100063997387390",
  instagram: "https://www.instagram.com/__primekits_studio__/",
  youtube: "",
  tiktok: "",
  deliveryInsideDhaka: 60,
  deliverySubDhaka: 100,
  deliveryOutsideDhaka: 130,
  freeDeliveryAbove: 0,
  reservationExpiryMinutes: 120,
  riskSuccessLow: 80,
  riskSuccessMedium: 50,
  riskRejectHigh: 40,
  announcement: "Cash on Delivery available all over Bangladesh",
  sizeChartImage: "/images/primekits-size-chart.svg",
  sizeChartNote: "Measure a shirt that fits you well, then compare it with the chart before ordering.",
  productDisplayOrder: [],
};

const loadSettings = unstable_cache(async (): Promise<BusinessSettings> => {
  try {
    const rows = await db.select().from(settings);
    const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const r of rows) {
      merged[r.key] = r.value as unknown;
    }
    // These optional Vercel environment values intentionally take precedence
    // over database settings. This lets the production contact channels be
    // corrected without a database migration or exposing a settings session.
    const contactOverrides: Partial<BusinessSettings> = {
      whatsapp: process.env.STORE_WHATSAPP,
      phone: process.env.STORE_PHONE,
      facebook: process.env.STORE_FACEBOOK_URL,
      instagram: process.env.STORE_INSTAGRAM_URL,
    };
    for (const [key, value] of Object.entries(contactOverrides)) {
      if (typeof value === "string" && value.trim()) merged[key] = value.trim();
    }
    return merged as unknown as BusinessSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}, ["primekits-store-settings"], { revalidate: 60 });

export async function getSettings(): Promise<BusinessSettings> {
  return loadSettings();
}

export async function saveSetting(key: string, value: unknown) {
  const existing = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  if (existing.length > 0) {
    const { db: _db } = await import("@/db");
    await _db.update(settings).set({ value: value as never, updatedAt: new Date() }).where(eq(settings.key, key));
  } else {
    await db.insert(settings).values({ key, value: value as never });
  }
}

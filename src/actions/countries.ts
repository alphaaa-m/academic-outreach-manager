"use server";

import { revalidatePath } from "next/cache";
import {
  getCountries,
  createCountry,
  deleteCountry,
  findCountryByName,
} from "@/lib/notion-service";
import type { Country } from "@/types";

export async function fetchCountries(): Promise<Country[]> {
  return getCountries();
}

export async function addCountry(
  prevState: any,
  formData: FormData
): Promise<{ success: boolean; error?: string; data?: Country }> {
  const name = formData.get("name") as string;
  if (!name?.trim()) {
    return { success: false, error: "Country name is required" };
  }
  try {
    const existing = await findCountryByName(name.trim());
    if (existing) {
      return { success: false, error: "Country already exists" };
    }
    const country = await createCountry(name.trim());
    revalidatePath("/");
    return { success: true, data: country };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function removeCountry(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await deleteCountry(id);
    revalidatePath("/");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

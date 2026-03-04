"use server";

import { revalidatePath } from "next/cache";
import {
  getUniversities,
  createUniversity,
  updateUniversity,
  deleteUniversity,
} from "@/lib/notion-service";
import type { University } from "@/types";

export async function fetchUniversities(countryId?: string): Promise<University[]> {
  return getUniversities(countryId);
}

export async function addUniversity(
  prevState: any,
  formData: FormData
): Promise<{ success: boolean; error?: string; data?: University }> {
  const name = formData.get("name") as string;
  const countryId = formData.get("countryId") as string;
  const website = (formData.get("website") as string) ?? "";

  if (!name?.trim()) return { success: false, error: "University name is required" };
  if (!countryId?.trim()) return { success: false, error: "Country is required" };

  try {
    const uni = await createUniversity({ name: name.trim(), countryId, website: website.trim() });
    revalidatePath("/");
    return { success: true, data: uni };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function editUniversity(
  id: string,
  data: { name?: string; website?: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateUniversity(id, data);
    revalidatePath("/");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function removeUniversity(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await deleteUniversity(id);
    revalidatePath("/");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

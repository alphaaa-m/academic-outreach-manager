"use server";

import { revalidatePath } from "next/cache";
import {
  getProfessors,
  getProfessor,
  createProfessor,
  updateProfessor,
  deleteProfessor,
} from "@/lib/notion-service";
import type { Professor, ProfessorStatus } from "@/types";

export async function fetchProfessors(universityId?: string): Promise<Professor[]> {
  return getProfessors(universityId);
}

export async function fetchProfessor(id: string): Promise<Professor> {
  return getProfessor(id);
}

export async function addProfessor(
  prevState: any,
  formData: FormData
): Promise<{ success: boolean; error?: string; data?: Professor }> {
  const name = formData.get("name") as string;
  const universityId = formData.get("universityId") as string;
  const email = (formData.get("email") as string) ?? "";
  const website = (formData.get("website") as string) ?? "";
  const researchInterest = (formData.get("researchInterest") as string) ?? "";
  const status = ((formData.get("status") as string) ?? "Pending") as ProfessorStatus;
  const reminderDate = (formData.get("reminderDate") as string) ?? "";
  const notes = (formData.get("notes") as string) ?? "";

  if (!name?.trim()) return { success: false, error: "Professor name is required" };
  if (!universityId?.trim()) return { success: false, error: "University is required" };

  try {
    const prof = await createProfessor({
      name: name.trim(),
      universityId,
      email: email.trim(),
      website: website.trim(),
      researchInterest: researchInterest.trim(),
      status,
      reminderDate: reminderDate.trim(),
      notes: notes.trim(),
    });
    revalidatePath("/");
    return { success: true, data: prof };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function editProfessor(
  id: string,
  data: Partial<{
    name: string;
    email: string;
    website: string;
    researchInterest: string;
    status: ProfessorStatus;
    reminderDate: string;
    notes: string;
    followedUp: boolean;
  }>
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateProfessor(id, data);
    revalidatePath("/");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function removeProfessor(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await deleteProfessor(id);
    revalidatePath("/");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function toggleFollowedUp(
  id: string,
  value: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateProfessor(id, { followedUp: value });
    revalidatePath("/");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateStatus(
  id: string,
  status: ProfessorStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateProfessor(id, { status });
    revalidatePath("/");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

"use server";

import { setupNotionDatabases } from "@/lib/setup-notion";

export interface SetupResult {
  success: boolean;
  error?: string;
  dbIds?: {
    countries: string;
    universities: string;
    professors: string;
  };
  envSnippet?: string;
}

export async function runSetup(): Promise<SetupResult> {
  try {
    const result = await setupNotionDatabases();
    const envSnippet = `NOTION_COUNTRIES_DB_ID=${result.countriesDbId}
NOTION_UNIVERSITIES_DB_ID=${result.universitiesDbId}
NOTION_PROFESSORS_DB_ID=${result.professorsDbId}`;
    return {
      success: true,
      dbIds: {
        countries: result.countriesDbId,
        universities: result.universitiesDbId,
        professors: result.professorsDbId,
      },
      envSnippet,
    };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

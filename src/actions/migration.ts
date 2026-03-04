"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { parseCountryUniversityProfessorJson } from "@/lib/json-import";
import { setupNotionDatabases } from "@/lib/setup-notion";

export interface MigrationResult {
  success: boolean;
  error?: string;
  stats?: {
    countries: number;
    universities: number;
    professors: number;
    skipped: number;
  };
  log: string[];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

async function ensureNotionDatabasesBound() {
  const setupResult = await setupNotionDatabases();
  process.env.NOTION_COUNTRIES_DB_ID = setupResult.countriesDbId;
  process.env.NOTION_UNIVERSITIES_DB_ID = setupResult.universitiesDbId;
  process.env.NOTION_PROFESSORS_DB_ID = setupResult.professorsDbId;
}

export async function migrateRootJson(): Promise<MigrationResult> {
  try {
    const rootJsonPath =
      process.env.ROOT_JSON_PATH?.trim() ||
      path.resolve(process.cwd(), "..", "emails.json");

    await ensureNotionDatabasesBound();

    const jsonText = await fs.readFile(rootJsonPath, "utf8");
    const { parsed, warnings } = parseCountryUniversityProfessorJson(jsonText);

    if (parsed.length === 0) {
      return {
        success: false,
        error: "No valid structured records found in root JSON file.",
        log: warnings,
      };
    }

    const { migrateParsedCountries } = await import("@/lib/migration-core");
    const { stats, log } = await migrateParsedCountries(parsed);

    return {
      success: true,
      stats,
      log: [`Using root file: ${rootJsonPath}`, ...warnings, ...log],
    };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error), log: [] };
  }
}

export async function migrateJsonText(jsonText: string): Promise<MigrationResult> {
  try {
    if (!jsonText?.trim()) {
      return { success: false, error: "Please paste JSON before importing.", log: [] };
    }

    await ensureNotionDatabasesBound();

    const { parsed, warnings } = parseCountryUniversityProfessorJson(jsonText);
    if (parsed.length === 0) {
      return {
        success: false,
        error: "No valid structured records found in pasted JSON.",
        log: warnings,
      };
    }

    const { migrateParsedCountries } = await import("@/lib/migration-core");
    const { stats, log } = await migrateParsedCountries(parsed);

    return {
      success: true,
      stats,
      log: [...warnings, ...log],
    };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error), log: [] };
  }
}

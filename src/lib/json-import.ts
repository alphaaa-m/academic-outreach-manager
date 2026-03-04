import type { ParsedCountry, ParsedProfessor, ProfessorStatus } from "@/types";

const STATUS_VALUES: ProfessorStatus[] = [
  "Pending",
  "Sent",
  "Reminder",
  "No Opening",
  "Accepted",
  "Rejected",
];

function normalizeStatus(raw: string): ProfessorStatus {
  const lowered = raw.trim().toLowerCase();
  const matched = STATUS_VALUES.find((status) => status.toLowerCase() === lowered);
  return matched ?? "Pending";
}

function toTrimmedString(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).trim();
}

function cleanJsonText(jsonText: string): string {
  return jsonText.replace(/^\uFEFF/, "").trim();
}

function normalizeEmail(raw: string): string {
  if (!raw) return "";

  const firstCandidate = raw.split(/[;,]/)[0]?.trim() ?? "";
  if (!firstCandidate) return "";

  const normalized = firstCandidate
    .replace(/^mailto:/i, "")
    .replace(/\s*\[at\]\s*/gi, "@")
    .replace(/\s*\(at\)\s*/gi, "@")
    .replace(/\s*\{at\}\s*/gi, "@")
    .replace(/\s+at\s+/gi, "@")
    .replace(/\s*\[dot\]\s*/gi, ".")
    .replace(/\s*\(dot\)\s*/gi, ".")
    .replace(/\s*\{dot\}\s*/gi, ".")
    .replace(/\s+dot\s+/gi, ".")
    .replace(/\s+/g, "")
    .trim();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(normalized) ? normalized : "";
}

function normalizeUrl(raw: string): string {
  if (!raw) return "";
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : raw.startsWith("www.") ? `https://${raw}` : raw;
  try {
    const parsed = new URL(withProtocol);
    if (!/^https?:$/i.test(parsed.protocol)) return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

function normalizeReminderDate(raw: string): string {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function parseProfessor(
  record: Record<string, unknown>,
  warnings: string[],
  contextLabel: string
): ParsedProfessor | null {
  const name = toTrimmedString(record.Name ?? record.name);
  if (!name) {
    return null;
  }

  const rawEmail = toTrimmedString(record.Email ?? record.email);
  const normalizedEmail = normalizeEmail(rawEmail);
  if (rawEmail && !normalizedEmail) {
    warnings.push(`Professor "${name}" in "${contextLabel}" has an invalid email and was imported without email.`);
  }

  const rawWebsite = toTrimmedString(record.Website ?? record.website);
  const normalizedWebsite = normalizeUrl(rawWebsite);
  if (rawWebsite && !normalizedWebsite) {
    warnings.push(`Professor "${name}" in "${contextLabel}" has an invalid website URL and was imported without website.`);
  }

  const rawReminderDate = toTrimmedString(record["Reminder Date"] ?? record.reminderDate);
  const normalizedReminderDate = normalizeReminderDate(rawReminderDate);
  if (rawReminderDate && !normalizedReminderDate) {
    warnings.push(`Professor "${name}" in "${contextLabel}" has an invalid reminder date and was imported without reminder date.`);
  }

  return {
    name,
    email: normalizedEmail,
    researchInterest: toTrimmedString(
      record["Research Interest"] ?? record.researchInterest
    ),
    website: normalizedWebsite,
    status: normalizeStatus(toTrimmedString(record.Status ?? record.status)),
    reminderDate: normalizedReminderDate,
  };
}

function parseProfessorsCollection(professorsRaw: unknown): unknown[] | null {
  if (Array.isArray(professorsRaw)) {
    return professorsRaw;
  }

  if (professorsRaw && typeof professorsRaw === "object") {
    const objectValue = professorsRaw as Record<string, unknown>;
    const nested = objectValue.professors ?? objectValue.Professors;
    if (Array.isArray(nested)) {
      return nested;
    }
  }

  return null;
}

export interface JsonImportParseResult {
  parsed: ParsedCountry[];
  warnings: string[];
}

export function parseCountryUniversityProfessorJson(
  jsonText: string
): JsonImportParseResult {
  let input: unknown;
  try {
    input = JSON.parse(cleanJsonText(jsonText));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unable to parse JSON";
    throw new Error(`Invalid JSON: ${message}`);
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error(
      "JSON root must be an object where keys are country names."
    );
  }

  const warnings: string[] = [];
  const parsed: ParsedCountry[] = [];

  const countriesObject = input as Record<string, unknown>;
  for (const [countryNameRaw, universitiesRaw] of Object.entries(countriesObject)) {
    const countryName = toTrimmedString(countryNameRaw);
    if (!countryName) {
      warnings.push("Skipped a country entry with an empty name.");
      continue;
    }

    if (!universitiesRaw || typeof universitiesRaw !== "object" || Array.isArray(universitiesRaw)) {
      warnings.push(
        `Skipped country \"${countryName}\" because its value is not a university object.`
      );
      continue;
    }

    const universities: ParsedCountry["universities"] = [];
    const universitiesObject = universitiesRaw as Record<string, unknown>;

    for (const [universityNameRaw, professorsRaw] of Object.entries(universitiesObject)) {
      const universityName = toTrimmedString(universityNameRaw);
      if (!universityName) {
        warnings.push(`Skipped an empty university name under \"${countryName}\".`);
        continue;
      }

      const professorRecords = parseProfessorsCollection(professorsRaw);
      if (!professorRecords) {
        warnings.push(
          `Skipped university \"${universityName}\" under \"${countryName}\" because professor records were not an array.`
        );
        continue;
      }

      const professors: ParsedProfessor[] = [];
      professorRecords.forEach((record, index) => {
        if (!record || typeof record !== "object" || Array.isArray(record)) {
          warnings.push(
            `Skipped non-object professor record #${index + 1} in \"${countryName} -> ${universityName}\".`
          );
          return;
        }

        const professor = parseProfessor(
          record as Record<string, unknown>,
          warnings,
          `${countryName} -> ${universityName}`
        );
        if (!professor) {
          warnings.push(
            `Skipped professor #${index + 1} in \"${countryName} -> ${universityName}\" because Name is empty.`
          );
          return;
        }

        professors.push(professor);
      });

      universities.push({
        name: universityName,
        website: "",
        professors,
      });
    }

    if (universities.length === 0) {
      warnings.push(`Skipped country \"${countryName}\" because no valid universities were found.`);
      continue;
    }

    parsed.push({
      name: countryName,
      universities,
    });
  }

  return { parsed, warnings };
}
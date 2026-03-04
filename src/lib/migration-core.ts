import {
  findCountryByName,
  createCountry,
  findUniversity,
  createUniversity,
  findProfessorByEmail,
  findProfessorByNameAndUniversity,
  createProfessor,
} from "@/lib/notion-service";
import type { ParsedCountry } from "@/types";

export interface MigrationStats {
  countries: number;
  universities: number;
  professors: number;
  skipped: number;
}

export interface MigrationPayloadResult {
  stats: MigrationStats;
  log: string[];
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

export async function migrateParsedCountries(
  parsed: ParsedCountry[]
): Promise<MigrationPayloadResult> {
  const log: string[] = [];
  const stats: MigrationStats = {
    countries: 0,
    universities: 0,
    professors: 0,
    skipped: 0,
  };

  const countryIdByName = new Map<string, string>();
  const universityIdByCountryAndName = new Map<string, string>();
  const existingProfessorEmailSet = new Set<string>();
  const existingProfessorByUniAndNameSet = new Set<string>();

  for (const countryData of parsed) {
    const countryNameKey = normalizeKey(countryData.name);
    const cachedCountryId = countryIdByName.get(countryNameKey);

    let country = cachedCountryId
      ? { id: cachedCountryId, name: countryData.name }
      : await findCountryByName(countryData.name);

    if (!country) {
      country = await createCountry(countryData.name);
      stats.countries++;
      log.push(`✓ Created country: ${countryData.name}`);
    } else {
      log.push(`→ Country exists: ${countryData.name}`);
    }

    countryIdByName.set(countryNameKey, country.id);

    for (const uniData of countryData.universities) {
      const universityKey = `${country.id}::${normalizeKey(uniData.name)}`;
      const cachedUniversityId = universityIdByCountryAndName.get(universityKey);

      let university = cachedUniversityId
        ? { id: cachedUniversityId, name: uniData.name, countryId: country.id, countryName: "", website: uniData.website }
        : await findUniversity(uniData.name, country.id);

      if (!university) {
        university = await createUniversity({
          name: uniData.name,
          countryId: country.id,
          website: uniData.website,
        });
        stats.universities++;
        log.push(`  ✓ Created university: ${uniData.name}`);
      } else {
        log.push(`  → University exists: ${uniData.name}`);
      }

      universityIdByCountryAndName.set(universityKey, university.id);

      for (const profData of uniData.professors) {
        const emailKey = profData.email ? normalizeKey(profData.email) : "";

        if (emailKey && existingProfessorEmailSet.has(emailKey)) {
          stats.skipped++;
          log.push(`    ⊘ Skipped (duplicate email in current import): ${profData.name}`);
          continue;
        }

        const existingByEmail = profData.email
          ? await findProfessorByEmail(profData.email)
          : null;

        if (existingByEmail) {
          if (emailKey) {
            existingProfessorEmailSet.add(emailKey);
          }
          stats.skipped++;
          log.push(`    ⊘ Skipped (duplicate email): ${profData.name}`);
          continue;
        }

        const professorUniKey = `${university.id}::${normalizeKey(profData.name)}`;
        if (existingProfessorByUniAndNameSet.has(professorUniKey)) {
          stats.skipped++;
          log.push(`    ⊘ Skipped (duplicate name in current import): ${profData.name}`);
          continue;
        }

        const existingByNameAndUniversity = await findProfessorByNameAndUniversity(
          profData.name,
          university.id
        );

        if (existingByNameAndUniversity) {
          existingProfessorByUniAndNameSet.add(professorUniKey);
          stats.skipped++;
          log.push(`    ⊘ Skipped (duplicate name in university): ${profData.name}`);
          continue;
        }

        try {
          await createProfessor({
            name: profData.name,
            universityId: university.id,
            email: profData.email,
            website: profData.website,
            researchInterest: profData.researchInterest,
            status: profData.status,
            reminderDate: profData.reminderDate,
          });

          if (emailKey) {
            existingProfessorEmailSet.add(emailKey);
          }
          existingProfessorByUniAndNameSet.add(professorUniKey);

          stats.professors++;
          log.push(`    ✓ Added professor: ${profData.name}`);
        } catch (error: unknown) {
          stats.skipped++;
          const message = error instanceof Error ? error.message : "Unknown error";
          log.push(`    ⊘ Skipped (create failed): ${profData.name} — ${message}`);
        }
      }
    }
  }

  return { stats, log };
}

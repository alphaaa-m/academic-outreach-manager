import { notion, DB_IDS, titleProp, richTextProp, urlProp, emailProp, selectProp, dateProp, checkboxProp, relationProp, extractTitle, extractRichText, extractSelect, extractUrl, extractEmail, extractDate, extractCheckbox, extractRelationId, extractRollupText } from "./notion";
import type { Country, University, Professor, ProfessorStatus } from "@/types";

// ─── COUNTRIES ──────────────────────────────────────────────────────────────

export async function getCountries(): Promise<Country[]> {
  const res = await notion.databases.query({
    database_id: DB_IDS.countries,
    sorts: [{ property: "Name", direction: "ascending" }],
  });
  return res.results.map((page: any) => ({
    id: page.id,
    name: extractTitle(page),
  }));
}

export async function createCountry(name: string): Promise<Country> {
  const page = await notion.pages.create({
    parent: { database_id: DB_IDS.countries },
    properties: { Name: titleProp(name) },
  }) as any;
  return { id: page.id, name: extractTitle(page) };
}

export async function findCountryByName(name: string): Promise<Country | null> {
  const res = await notion.databases.query({
    database_id: DB_IDS.countries,
    filter: { property: "Name", title: { equals: name } },
  });
  if (res.results.length === 0) return null;
  const page = res.results[0] as any;
  return { id: page.id, name: extractTitle(page) };
}

export async function deleteCountry(id: string): Promise<void> {
  await notion.pages.update({ page_id: id, archived: true });
}

// ─── UNIVERSITIES ────────────────────────────────────────────────────────────

export async function getUniversities(countryId?: string): Promise<University[]> {
  const filter: any = countryId
    ? { property: "Country", relation: { contains: countryId } }
    : undefined;
  const res = await notion.databases.query({
    database_id: DB_IDS.universities,
    filter,
    sorts: [{ property: "Name", direction: "ascending" }],
  });
  return res.results.map((page: any) => {
    const p = page.properties;
    return {
      id: page.id,
      name: extractTitle(page),
      countryId: extractRelationId(p.Country),
      countryName: extractRollupText(p.CountryName),
      website: extractUrl(p.Website),
    };
  });
}

export async function createUniversity(data: {
  name: string;
  countryId: string;
  website?: string;
}): Promise<University> {
  const page = await notion.pages.create({
    parent: { database_id: DB_IDS.universities },
    properties: {
      Name: titleProp(data.name),
      Country: relationProp(data.countryId),
      Website: urlProp(data.website ?? ""),
    },
  }) as any;
  const p = page.properties;
  return {
    id: page.id,
    name: extractTitle(page),
    countryId: extractRelationId(p.Country),
    countryName: "",
    website: extractUrl(p.Website),
  };
}

export async function findUniversity(name: string, countryId: string): Promise<University | null> {
  const res = await notion.databases.query({
    database_id: DB_IDS.universities,
    filter: {
      and: [
        { property: "Name", title: { equals: name } },
        { property: "Country", relation: { contains: countryId } },
      ],
    },
  });
  if (res.results.length === 0) return null;
  const page = res.results[0] as any;
  const pp = page.properties;
  return {
    id: page.id,
    name: extractTitle(page),
    countryId: extractRelationId(pp.Country),
    countryName: "",
    website: extractUrl(pp.Website),
  };
}

export async function updateUniversity(id: string, data: Partial<{ name: string; website: string }>): Promise<void> {
  const props: any = {};
  if (data.name) props.Name = titleProp(data.name);
  if (data.website !== undefined) props.Website = urlProp(data.website);
  await notion.pages.update({ page_id: id, properties: props });
}

export async function deleteUniversity(id: string): Promise<void> {
  await notion.pages.update({ page_id: id, archived: true });
}

// ─── PROFESSORS ──────────────────────────────────────────────────────────────

export async function getProfessors(universityId?: string): Promise<Professor[]> {
  const filter: any = universityId
    ? { property: "University", relation: { contains: universityId } }
    : undefined;
  const res = await notion.databases.query({
    database_id: DB_IDS.professors,
    filter,
    sorts: [{ property: "Name", direction: "ascending" }],
  });
  return res.results.map(mapProfessor);
}

export async function getProfessor(id: string): Promise<Professor> {
  const page = await notion.pages.retrieve({ page_id: id }) as any;
  return mapProfessor(page);
}

function mapProfessor(page: any): Professor {
  const p = page.properties;
  return {
    id: page.id,
    name: extractTitle(page),
    universityId: extractRelationId(p.University),
    universityName: extractRollupText(p.UniversityName),
    countryName: extractRollupText(p.Country),
    email: extractEmail(p.Email),
    website: extractUrl(p.Website),
    researchInterest: extractRichText(p["Research Interest"]),
    status: (extractSelect(p.Status) || "Pending") as ProfessorStatus,
    reminderDate: extractDate(p["Reminder Date"]),
    notes: extractRichText(p.Notes),
    followedUp: extractCheckbox(p["Followed Up"]),
  };
}

export async function createProfessor(data: {
  name: string;
  universityId: string;
  email?: string;
  website?: string;
  researchInterest?: string;
  status?: ProfessorStatus;
  reminderDate?: string;
  notes?: string;
  followedUp?: boolean;
}): Promise<Professor> {
  const page = await notion.pages.create({
    parent: { database_id: DB_IDS.professors },
    properties: {
      Name: titleProp(data.name),
      University: relationProp(data.universityId),
      Email: emailProp(data.email ?? ""),
      Website: urlProp(data.website ?? ""),
      "Research Interest": richTextProp(data.researchInterest ?? ""),
      Status: selectProp(data.status ?? "Pending"),
      "Reminder Date": dateProp(data.reminderDate ?? ""),
      Notes: richTextProp(data.notes ?? ""),
      "Followed Up": checkboxProp(data.followedUp ?? false),
    },
  }) as any;
  return mapProfessor(page);
}

export async function updateProfessor(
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
): Promise<void> {
  const props: any = {};
  if (data.name) props.Name = titleProp(data.name);
  if (data.email !== undefined) props.Email = emailProp(data.email);
  if (data.website !== undefined) props.Website = urlProp(data.website);
  if (data.researchInterest !== undefined) props["Research Interest"] = richTextProp(data.researchInterest);
  if (data.status) props.Status = selectProp(data.status);
  if (data.reminderDate !== undefined) props["Reminder Date"] = dateProp(data.reminderDate);
  if (data.notes !== undefined) props.Notes = richTextProp(data.notes);
  if (data.followedUp !== undefined) props["Followed Up"] = checkboxProp(data.followedUp);
  await notion.pages.update({ page_id: id, properties: props });
}

export async function deleteProfessor(id: string): Promise<void> {
  await notion.pages.update({ page_id: id, archived: true });
}

export async function findProfessorByEmail(email: string): Promise<Professor | null> {
  if (!email) return null;
  const res = await notion.databases.query({
    database_id: DB_IDS.professors,
    filter: { property: "Email", email: { equals: email } },
  });
  if (res.results.length === 0) return null;
  return mapProfessor(res.results[0]);
}

export async function findProfessorByNameAndUniversity(
  name: string,
  universityId: string
): Promise<Professor | null> {
  if (!name || !universityId) return null;
  const res = await notion.databases.query({
    database_id: DB_IDS.professors,
    filter: {
      and: [
        { property: "Name", title: { equals: name } },
        { property: "University", relation: { contains: universityId } },
      ],
    },
  });
  if (res.results.length === 0) return null;
  return mapProfessor(res.results[0]);
}

/**
 * Creates the three Notion databases (Countries, Universities, Professors)
 * under the parent page specified by NOTION_PARENT_PAGE_ID.
 * Safe to call repeatedly — checks if each DB already exists by title.
 */
import { notion } from "./notion";

const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID!;

async function findDatabase(title: string): Promise<string | null> {
  const res = await notion.search({
    query: title,
    filter: { value: "database", property: "object" },
  });
  const match = res.results.find(
    (r: any) =>
      r.object === "database" &&
      r.title?.[0]?.plain_text === title &&
      r.parent?.page_id?.replace(/-/g, "") === PARENT_PAGE_ID.replace(/-/g, "")
  ) as any;
  return match?.id ?? null;
}

async function createCountriesDB(): Promise<string> {
  const existing = await findDatabase("Countries");
  if (existing) return existing;
  const db = await notion.databases.create({
    parent: { type: "page_id", page_id: PARENT_PAGE_ID },
    title: [{ type: "text", text: { content: "Countries" } }],
    properties: {
      Name: { title: {} },
    },
  });
  return db.id;
}

async function createUniversitiesDB(countriesDbId: string): Promise<string> {
  const existing = await findDatabase("Universities");
  if (existing) return existing;
  const db = await notion.databases.create({
    parent: { type: "page_id", page_id: PARENT_PAGE_ID },
    title: [{ type: "text", text: { content: "Universities" } }],
    properties: {
      Name: { title: {} },
      Country: { relation: { database_id: countriesDbId, single_property: {} } },
      Website: { url: {} },
      CountryName: {
        rollup: {
          relation_property_name: "Country",
          rollup_property_name: "Name",
          function: "show_original",
        },
      },
    },
  });
  return db.id;
}

async function createProfessorsDB(universitiesDbId: string): Promise<string> {
  const existing = await findDatabase("Professors");
  if (existing) return existing;
  const db = await notion.databases.create({
    parent: { type: "page_id", page_id: PARENT_PAGE_ID },
    title: [{ type: "text", text: { content: "Professors" } }],
    properties: {
      Name: { title: {} },
      University: { relation: { database_id: universitiesDbId, single_property: {} } },
      UniversityName: {
        rollup: {
          relation_property_name: "University",
          rollup_property_name: "Name",
          function: "show_original",
        },
      },
      Country: {
        rollup: {
          relation_property_name: "University",
          rollup_property_name: "Country",
          function: "show_original",
        },
      },
      Email: { email: {} },
      Website: { url: {} },
      "Research Interest": { rich_text: {} },
      Status: {
        select: {
          options: [
            { name: "Pending", color: "gray" },
            { name: "Sent", color: "blue" },
            { name: "Reminder", color: "yellow" },
            { name: "No Opening", color: "red" },
            { name: "Accepted", color: "green" },
            { name: "Rejected", color: "pink" },
          ],
        },
      },
      "Reminder Date": { date: {} },
      Notes: { rich_text: {} },
      "Followed Up": { checkbox: {} },
    },
  });
  return db.id;
}

export interface SetupResult {
  countriesDbId: string;
  universitiesDbId: string;
  professorsDbId: string;
}

export async function setupNotionDatabases(): Promise<SetupResult> {
  const countriesDbId = await createCountriesDB();
  const universitiesDbId = await createUniversitiesDB(countriesDbId);
  const professorsDbId = await createProfessorsDB(universitiesDbId);
  return { countriesDbId, universitiesDbId, professorsDbId };
}

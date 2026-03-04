import { Client } from "@notionhq/client";

const notionClientOptions: ConstructorParameters<typeof Client>[0] = {
  auth: process.env.NOTION_API_KEY,
};

if (typeof globalThis.fetch === "function") {
  notionClientOptions.fetch = async (url, init) => {
    const { agent: _agent, ...requestInit } = init ?? {};
    return globalThis.fetch(url, requestInit);
  };
}

export const notion = new Client(notionClientOptions);

export const DB_IDS = {
  get countries() {
    return process.env.NOTION_COUNTRIES_DB_ID ?? "";
  },
  get universities() {
    return process.env.NOTION_UNIVERSITIES_DB_ID ?? "";
  },
  get professors() {
    return process.env.NOTION_PROFESSORS_DB_ID ?? "";
  },
};

// ─── Helpers ────────────────────────────────────────────────────────────────

export function titleProp(value: string) {
  return { title: [{ text: { content: value } }] };
}

export function richTextProp(value: string) {
  return { rich_text: [{ text: { content: value ?? "" } }] };
}

export function urlProp(value: string) {
  return { url: value || null };
}

export function emailProp(value: string) {
  return { email: value || null };
}

export function selectProp(value: string) {
  return { select: { name: value } };
}

export function dateProp(value: string) {
  if (!value) return { date: null };
  return { date: { start: value } };
}

export function checkboxProp(value: boolean) {
  return { checkbox: value };
}

export function relationProp(id: string) {
  return { relation: [{ id }] };
}

export function extractTitle(page: any): string {
  const titlePropObj = Object.values(page.properties as Record<string, any>).find(
    (p: any) => p.type === "title"
  ) as any;
  return titlePropObj?.title?.[0]?.plain_text ?? "";
}

export function extractRichText(prop: any): string {
  return prop?.rich_text?.map((r: any) => r.plain_text).join("") ?? "";
}

export function extractSelect(prop: any): string {
  return prop?.select?.name ?? "";
}

export function extractUrl(prop: any): string {
  return prop?.url ?? "";
}

export function extractEmail(prop: any): string {
  return prop?.email ?? "";
}

export function extractDate(prop: any): string {
  return prop?.date?.start ?? "";
}

export function extractCheckbox(prop: any): boolean {
  return prop?.checkbox ?? false;
}

export function extractRelationId(prop: any): string {
  return prop?.relation?.[0]?.id ?? "";
}

export function extractRollupText(prop: any): string {
  if (!prop?.rollup) return "";
  const arr = prop.rollup.array ?? [];
  const first = arr[0];
  if (!first) return "";
  if (first.type === "title") return first.title?.[0]?.plain_text ?? "";
  if (first.type === "rich_text") return first.rich_text?.[0]?.plain_text ?? "";
  return "";
}

export type ProfessorStatus =
  | "Pending"
  | "Sent"
  | "Reminder"
  | "No Opening"
  | "Accepted"
  | "Rejected";

export interface Country {
  id: string;         // Notion page ID
  name: string;
}

export interface University {
  id: string;         // Notion page ID
  name: string;
  countryId: string;
  countryName: string;
  website: string;
}

export interface Professor {
  id: string;         // Notion page ID
  name: string;
  universityId: string;
  universityName: string;
  countryName: string;
  email: string;
  website: string;
  researchInterest: string;
  status: ProfessorStatus;
  reminderDate: string;
  notes: string;
  followedUp: boolean;
}

export interface ParsedProfessor {
  name: string;
  email: string;
  researchInterest: string;
  website: string;
  status: ProfessorStatus;
  reminderDate: string;
}

export interface ParsedUniversity {
  name: string;
  website: string;
  professors: ParsedProfessor[];
}

export interface ParsedCountry {
  name: string;
  universities: ParsedUniversity[];
}

export interface MigrationProgress {
  total: number;
  processed: number;
  current: string;
  errors: string[];
}

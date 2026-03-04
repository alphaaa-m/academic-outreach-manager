# Academic Outreach Manager

A full-stack web application for managing professor outreach during academic applications. Built with Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, and Notion as the database.

## Features

- **Hierarchical navigation**: Country -> University -> Professors
- **Notion as primary database** -- no local DB needed
- **JSON import** -- import your starting professor dataset directly from JSON
- **Professor management** -- track emails, status, research interests, notes, reminder dates
- **Status tracking** -- Pending / Sent / Reminder / No Opening / Accepted / Rejected
- **Inline editing** -- update status from the table, open detail drawer for full edit
- **Dark mode** support
- **Responsive, animated UI** with Framer Motion

---

## Tech Stack

| Layer       | Technology                                  |
|-------------|---------------------------------------------|
| Framework   | Next.js 16 (App Router)                     |
| Language    | TypeScript                                  |
| Styling     | Tailwind CSS v4                             |
| Components  | shadcn/ui (New York style)                  |
| Animation   | Framer Motion                               |
| Backend     | Next.js Server Actions                      |
| Database    | Notion API v2                               |

---

## Quick Start

1. Copy .env.example to .env.local and fill in NOTION_API_KEY + NOTION_PARENT_PAGE_ID
2. npm install
3. npm run dev
4. Visit http://localhost:3000/setup to create Notion databases
5. Copy the generated DB IDs into .env.local, restart
6. Visit http://localhost:3000/migrate to import your `emails.json` data

---

## Project Structure

src/
  actions/          - Server Actions (backend logic)
  app/              - Next.js App Router pages
  components/       - UI components
  lib/              - Notion client, service layer, migration utilities
  types/            - Shared TypeScript types

---

## Routes

  /         Main dashboard
  /setup    Create Notion databases (run once)
  /migrate  Import and migrate JSON data

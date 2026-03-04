import { fetchCountries } from "@/actions/countries";
import { AppShell } from "@/components/AppShell";
import type { Country } from "@/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let countries: Country[] = [];
  try {
    countries = await fetchCountries();
  } catch {
    // Will show empty state if env vars missing
  }
  return <AppShell initialCountries={countries} />;
}

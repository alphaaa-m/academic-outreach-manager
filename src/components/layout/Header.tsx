import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { GraduationCap } from "lucide-react";
import Link from "next/link";

export function Header() {
  return (
    <header className="h-14 border-b flex items-center justify-between px-6 bg-background sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
        <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center">
          <GraduationCap className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="font-semibold text-sm">Academic Outreach Manager</span>
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  );
}

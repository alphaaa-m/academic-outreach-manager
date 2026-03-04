"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Globe, Building2, Loader2, Upload, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Country, University } from "@/types";

interface SidebarProps {
  countries: Country[];
  selectedCountryId: string | null;
  selectedUniversityId: string | null;
  universitiesByCountry: Record<string, University[]>;
  loadingUniversities: Record<string, boolean>;
  onSelectCountry: (id: string) => void;
  onSelectUniversity: (countryId: string, universityId: string) => void;
  onLoadUniversities: (countryId: string) => void;
  onAddCountry: () => void;
}

export function Sidebar({
  countries,
  selectedCountryId,
  selectedUniversityId,
  universitiesByCountry,
  loadingUniversities,
  onSelectCountry,
  onSelectUniversity,
  onLoadUniversities,
  onAddCountry,
}: SidebarProps) {
  const [expandedCountries, setExpandedCountries] = useState<Set<string>>(new Set());

  const toggleCountry = useCallback(
    (id: string) => {
      const next = new Set(expandedCountries);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        onLoadUniversities(id);
      }
      setExpandedCountries(next);
      onSelectCountry(id);
    },
    [expandedCountries, onSelectCountry, onLoadUniversities]
  );

  return (
    <aside className="flex flex-col w-64 min-h-screen border-r bg-background">
      {/* Header */}
      <div className="px-4 py-4 border-b flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">
          Countries
        </span>
        <Button
          variant="outline"
          size="sm"
          className="h-7 rounded-lg px-2"
          onClick={onAddCountry}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <nav className="py-2">
          {countries.length === 0 && (
            <p className="px-4 py-6 text-xs text-muted-foreground text-center">
              No countries yet. Import data from the migrate page to populate records.
            </p>
          )}
          {countries.map((country) => {
            const isExpanded = expandedCountries.has(country.id);
            const isSelected = selectedCountryId === country.id;
            const universities = universitiesByCountry[country.id] ?? [];
            const isLoading = loadingUniversities[country.id];

            return (
              <div key={country.id}>
                {/* Country row */}
                <button
                  type="button"
                  onClick={() => toggleCountry(country.id)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg mx-1 transition-colors",
                    isSelected
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-muted text-foreground"
                  )}
                >
                  <motion.div
                    animate={{ rotate: isExpanded ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  </motion.div>
                  <Globe className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="flex-1 text-left truncate">{country.name}</span>
                  {isLoading && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                </button>

                {/* Universities list */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key="unis"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="pl-6 pr-2 pb-1">
                        {universities.map((uni) => (
                          <button
                            key={uni.id}
                            type="button"
                            onClick={() => onSelectUniversity(country.id, uni.id)}
                            className={cn(
                              "w-full flex items-center gap-2 px-2 py-1.5 text-xs rounded-md transition-colors",
                              selectedUniversityId === uni.id
                                ? "bg-primary/10 text-primary font-medium"
                                : "hover:bg-muted text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <Building2 className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate text-left">{uni.name}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t p-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-xs text-muted-foreground"
          onClick={() => (window.location.href = "/migrate")}
        >
          <Upload className="h-3.5 w-3.5 mr-2" />
          Import Data
        </Button>
      </div>
    </aside>
  );
}

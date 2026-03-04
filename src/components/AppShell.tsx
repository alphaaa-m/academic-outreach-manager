"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";
import { UniversityCard } from "@/components/universities/UniversityCard";
import { ProfessorTable } from "@/components/professors/ProfessorTable";
import { ProfessorDrawer } from "@/components/professors/ProfessorDrawer";
import { AddCountryDialog } from "@/components/countries/AddCountryDialog";
import { AddUniversityDialog } from "@/components/universities/AddUniversityDialog";
import { AddProfessorDialog } from "@/components/professors/AddProfessorDialog";
import { fetchCountries } from "@/actions/countries";
import { fetchUniversities } from "@/actions/universities";
import { fetchProfessors } from "@/actions/professors";
import { Building2, Globe, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Country, University, Professor } from "@/types";

export function AppShell({ initialCountries }: { initialCountries: Country[] }) {
  const [countries, setCountries] = useState<Country[]>(initialCountries);
  const [universitiesByCountry, setUniversitiesByCountry] = useState<Record<string, University[]>>({});
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [loadingUniversities, setLoadingUniversities] = useState<Record<string, boolean>>({});
  const [loadingProfessors, setLoadingProfessors] = useState(false);

  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedUniversityId, setSelectedUniversityId] = useState<string | null>(null);
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [countryDialogOpen, setCountryDialogOpen] = useState(false);
  const [universityDialogOpen, setUniversityDialogOpen] = useState(false);
  const [professorDialogOpen, setProfessorDialogOpen] = useState(false);

  const selectedCountry = countries.find((c) => c.id === selectedCountryId) ?? null;
  const selectedUniversity = selectedCountryId
    ? (universitiesByCountry[selectedCountryId] ?? []).find((u) => u.id === selectedUniversityId) ?? null
    : null;

  const loadUniversities = useCallback(async (countryId: string) => {
    if (universitiesByCountry[countryId]) return;
    setLoadingUniversities((prev) => ({ ...prev, [countryId]: true }));
    try {
      const unis = await fetchUniversities(countryId);
      setUniversitiesByCountry((prev) => ({ ...prev, [countryId]: unis }));
    } finally {
      setLoadingUniversities((prev) => ({ ...prev, [countryId]: false }));
    }
  }, [universitiesByCountry]);

  const loadProfessors = useCallback(async (universityId: string) => {
    setLoadingProfessors(true);
    try {
      const profs = await fetchProfessors(universityId);
      setProfessors(profs);
    } finally {
      setLoadingProfessors(false);
    }
  }, []);

  const refreshProfessors = useCallback(async () => {
    if (selectedUniversityId) await loadProfessors(selectedUniversityId);
  }, [selectedUniversityId, loadProfessors]);

  const refreshCountries = useCallback(async () => {
    const next = await fetchCountries();
    setCountries(next);
  }, []);

  const refreshSelectedCountryUniversities = useCallback(async () => {
    if (!selectedCountryId) return;
    setLoadingUniversities((prev) => ({ ...prev, [selectedCountryId]: true }));
    try {
      const unis = await fetchUniversities(selectedCountryId);
      setUniversitiesByCountry((prev) => ({ ...prev, [selectedCountryId]: unis }));
    } finally {
      setLoadingUniversities((prev) => ({ ...prev, [selectedCountryId]: false }));
    }
  }, [selectedCountryId]);

  function handleSelectCountry(id: string) {
    setSelectedCountryId(id);
    setSelectedUniversityId(null);
    setProfessors([]);
  }

  function handleSelectUniversity(countryId: string, universityId: string) {
    setSelectedCountryId(countryId);
    setSelectedUniversityId(universityId);
    loadProfessors(universityId);
  }

  function handleOpenProfessor(prof: Professor) {
    setSelectedProfessor(prof);
    setDrawerOpen(true);
  }

  const currentUniversities = selectedCountryId
    ? (universitiesByCountry[selectedCountryId] ?? [])
    : [];

  return (
    <div className="flex flex-1 overflow-hidden">
      <Sidebar
        countries={countries}
        selectedCountryId={selectedCountryId}
        selectedUniversityId={selectedUniversityId}
        universitiesByCountry={universitiesByCountry}
        loadingUniversities={loadingUniversities}
        onSelectCountry={handleSelectCountry}
        onSelectUniversity={handleSelectUniversity}
        onLoadUniversities={loadUniversities}
        onAddCountry={() => setCountryDialogOpen(true)}
      />

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          {/* No selection */}
          {!selectedCountryId && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center gap-4"
            >
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
                <Globe className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Import and explore data</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Use the migrate page to import your starting JSON file, then choose a country from the sidebar.
                </p>
              </div>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => (window.location.href = "/migrate")}
              >
                Import Data
              </Button>
              <Button
                className="rounded-xl"
                onClick={() => setCountryDialogOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Country
              </Button>
            </motion.div>
          )}

          {/* Country selected, no university */}
          {selectedCountryId && !selectedUniversityId && (
            <motion.div
              key={`country-${selectedCountryId}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6">
                <div className="flex items-center justify-between gap-3">
                  <h1 className="text-2xl font-bold">{selectedCountry?.name}</h1>
                  <Button
                    onClick={() => setUniversityDialogOpen(true)}
                    className="rounded-xl"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add University
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {currentUniversities.length} universit{currentUniversities.length !== 1 ? "ies" : "y"}
                </p>
              </div>

              {currentUniversities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
                  <Building2 className="h-10 w-10 text-muted-foreground/40" />
                  <p className="text-muted-foreground text-sm">No universities yet.</p>
                  <Button className="rounded-xl" onClick={() => setUniversityDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add University
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {currentUniversities.map((uni, i) => (
                    <motion.div
                      key={uni.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <UniversityCard
                        university={uni}
                        onClick={() => handleSelectUniversity(selectedCountryId, uni.id)}
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* University selected */}
          {selectedCountryId && selectedUniversityId && (
            <motion.div
              key={`uni-${selectedUniversityId}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <button
                  type="button"
                  onClick={() => { setSelectedUniversityId(null); setProfessors([]); }}
                  className="hover:text-foreground transition-colors"
                >
                  {selectedCountry?.name}
                </button>
                <span>/</span>
                <span className="text-foreground font-medium">{selectedUniversity?.name}</span>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold">{selectedUniversity?.name}</h1>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {professors.length} professor{professors.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <Button
                  className="rounded-xl"
                  onClick={() => setProfessorDialogOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Professor
                </Button>
              </div>

              {loadingProfessors ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <ProfessorTable
                  professors={professors}
                  onSelectProfessor={handleOpenProfessor}
                  onRefresh={refreshProfessors}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Drawers & Dialogs */}
      <ProfessorDrawer
        professor={selectedProfessor}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={refreshProfessors}
      />

      <AddCountryDialog
        open={countryDialogOpen}
        onClose={() => setCountryDialogOpen(false)}
        onSuccess={refreshCountries}
      />

      <AddUniversityDialog
        open={universityDialogOpen}
        countryId={selectedCountryId ?? ""}
        countryName={selectedCountry?.name ?? ""}
        onClose={() => setUniversityDialogOpen(false)}
        onSuccess={refreshSelectedCountryUniversities}
      />

      <AddProfessorDialog
        open={professorDialogOpen}
        universityId={selectedUniversityId ?? ""}
        universityName={selectedUniversity?.name ?? ""}
        onClose={() => setProfessorDialogOpen(false)}
        onSuccess={refreshProfessors}
      />
    </div>
  );
}

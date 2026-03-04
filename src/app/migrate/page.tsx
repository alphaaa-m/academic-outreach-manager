"use client";

import { useState, useTransition } from "react";
import { migrateJsonText, migrateRootJson } from "@/actions/migration";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, XCircle, Loader2, ArrowLeft, Braces,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import type { MigrationResult } from "@/actions/migration";

type ImportKind = "root-json" | "paste-json" | null;

export default function MigratePage() {
  const [jsonText, setJsonText] = useState("");
  const [result, setResult] = useState<MigrationResult | null>(null);
  const [importKind, setImportKind] = useState<ImportKind>(null);
  const [isPending, startTransition] = useTransition();

  function handleRootJsonMigrate() {
    startTransition(async () => {
      setImportKind("root-json");
      setResult(null);
      try {
        const res = await migrateRootJson();
        setResult(res);
        if (res.success) {
          toast.success(`Starting JSON import complete! ${res.stats?.professors} professors added.`);
        } else {
          toast.error(res.error ?? "JSON import failed");
        }
      } finally {
        setImportKind(null);
      }
    });
  }

  function handlePastedJsonMigrate() {
    startTransition(async () => {
      setImportKind("paste-json");
      setResult(null);
      try {
        const res = await migrateJsonText(jsonText);
        setResult(res);
        if (res.success) {
          toast.success(`Pasted JSON import complete! ${res.stats?.professors} professors added.`);
        } else {
          toast.error(res.error ?? "JSON import failed");
        }
      } finally {
        setImportKind(null);
      }
    });
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div>
          <h1 className="text-2xl font-bold">Import Data</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Use your starting JSON data once, then manually add future records from the dashboard.
          </p>
        </div>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="pt-6">
            <Button
              className="w-full rounded-xl"
              onClick={handleRootJsonMigrate}
              disabled={isPending}
            >
              {isPending && importKind === "root-json" ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Importing starting JSON…</>
              ) : (
                <><Braces className="h-4 w-4 mr-2" />Use root JSON file: emails.json</>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Paste JSON and Import</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={jsonText}
              onChange={(event) => setJsonText(event.target.value)}
              placeholder='Paste JSON as { "Country": { "University": [{"Name":"...","Email":"..."}] } }'
              className="rounded-xl min-h-48 font-mono text-xs"
            />
            <Button
              className="w-full rounded-xl"
              onClick={handlePastedJsonMigrate}
              disabled={isPending}
            >
              {isPending && importKind === "paste-json" ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Importing pasted JSON…</>
              ) : (
                <><Braces className="h-4 w-4 mr-2" />Import Pasted JSON</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* JSON format guide */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Expected JSON Format</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs text-muted-foreground font-mono bg-muted/40 rounded-xl p-4 whitespace-pre-wrap">
{`{
  "Germany": {
    "Technical University of Munich": [
      {
        "Name": "Prof. John Doe",
        "Email": "john@tum.de",
        "Research Interest": "Machine Learning",
        "Website": "https://john.tum.de",
        "Status": "Pending"
      }
    ]
  }
}`}
            </pre>
          </CardContent>
        </Card>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    {result.success ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                    <CardTitle className="text-sm">
                      {result.success ? "Migration Complete" : "Migration Failed"}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.success && result.stats && (
                    <div className="grid grid-cols-4 gap-3">
                      {[
                        { label: "Countries", value: result.stats.countries },
                        { label: "Universities", value: result.stats.universities },
                        { label: "Professors", value: result.stats.professors },
                        { label: "Skipped", value: result.stats.skipped },
                      ].map((s) => (
                        <div key={s.label} className="rounded-xl bg-muted/40 p-3 text-center">
                          <p className="text-xl font-bold">{s.value}</p>
                          <p className="text-xs text-muted-foreground">{s.label}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.error && (
                    <p className="text-sm text-destructive">{result.error}</p>
                  )}

                  {result.log.length > 0 && (
                    <div className="rounded-xl bg-muted/40 p-3 max-h-64 overflow-y-auto">
                      {result.log.map((line, i) => (
                        <p key={i} className="text-xs font-mono text-muted-foreground leading-relaxed">
                          {line}
                        </p>
                      ))}
                    </div>
                  )}

                  {result.success && (
                    <Link href="/">
                      <Button className="w-full rounded-xl">
                        View Dashboard
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

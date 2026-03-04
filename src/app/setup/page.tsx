"use client";

import { useState, useTransition } from "react";
import { runSetup } from "@/actions/setup";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Database, CheckCircle2, Loader2, Copy } from "lucide-react";
import { toast } from "sonner";

export default function SetupPage() {
  const [result, setResult] = useState<Awaited<ReturnType<typeof runSetup>> | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSetup() {
    startTransition(async () => {
      const res = await runSetup();
      setResult(res);
      if (res.success) {
        toast.success("Databases created successfully!");
      } else {
        toast.error(res.error ?? "Setup failed");
      }
    });
  }

  function copyEnv() {
    if (result?.envSnippet) {
      navigator.clipboard.writeText(result.envSnippet);
      toast.success("Copied to clipboard!");
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Database className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Setup Notion Databases</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Create the Countries, Universities, and Professors databases
                  in your Notion workspace.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border bg-muted/30 p-4 text-sm space-y-2">
              <p className="font-medium">Prerequisites</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 text-xs">
                <li>Set <code className="bg-muted px-1 rounded">NOTION_API_KEY</code> in your <code>.env.local</code></li>
                <li>Set <code className="bg-muted px-1 rounded">NOTION_PARENT_PAGE_ID</code> — the Notion page where databases will be created</li>
                <li>Your integration must have access to the parent page</li>
              </ul>
            </div>

            {!result?.success ? (
              <Button
                className="w-full rounded-xl"
                onClick={handleSetup}
                disabled={isPending}
              >
                {isPending ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Creating databases…</>
                ) : (
                  <><Database className="h-4 w-4 mr-2" />Create Notion Databases</>
                )}
              </Button>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Databases created!</span>
                </div>
                <div className="rounded-xl border bg-muted/40 p-4 space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Add these to your .env.local
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyEnv}
                      className="h-7 rounded-lg text-xs"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                  </div>
                  <pre className="text-xs font-mono text-foreground whitespace-pre-wrap break-all">
                    {result.envSnippet}
                  </pre>
                </div>
                <Button
                  variant="outline"
                  className="w-full rounded-xl"
                  onClick={() => (window.location.href = "/")}
                >
                  Go to Dashboard
                </Button>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

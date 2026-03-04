"use client";

import { useState, useTransition } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "@/components/StatusBadge";
import { editProfessor } from "@/actions/professors";
import { toast } from "sonner";
import { ExternalLink, Mail, Save, Loader2 } from "lucide-react";
import type { Professor, ProfessorStatus } from "@/types";

const STATUS_OPTIONS: ProfessorStatus[] = [
  "Pending", "Sent", "Reminder", "No Opening", "Accepted", "Rejected",
];

interface Props {
  professor: Professor | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function ProfessorDrawer({ professor, open, onClose, onSaved }: Props) {
  const [form, setForm] = useState<Partial<Professor>>({});
  const [isPending, startTransition] = useTransition();

  // Sync form with professor when drawer opens
  function handleOpenChange(isOpen: boolean) {
    if (isOpen && professor) setForm({ ...professor });
    if (!isOpen) onClose();
  }

  function update<K extends keyof Professor>(key: K, value: Professor[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSave() {
    if (!professor) return;
    startTransition(async () => {
      const res = await editProfessor(professor.id, {
        name: form.name,
        email: form.email,
        website: form.website,
        researchInterest: form.researchInterest,
        status: form.status as ProfessorStatus,
        reminderDate: form.reminderDate,
        notes: form.notes,
        followedUp: form.followedUp,
      });
      if (res.success) {
        toast.success("Saved to Notion");
        onSaved();
        onClose();
      } else {
        toast.error(res.error ?? "Save failed");
      }
    });
  }

  const data = form as Professor;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-lg truncate">{professor?.name}</SheetTitle>
          <div className="flex items-center gap-3 mt-1">
            <StatusBadge status={(data.status ?? professor?.status ?? "Pending")} />
            <span className="text-xs text-muted-foreground">
              {professor?.universityName}
            </span>
          </div>
        </SheetHeader>

        <div className="space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input
              value={data.name ?? ""}
              onChange={(e) => update("name", e.target.value)}
              className="rounded-xl"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label>Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                value={data.email ?? ""}
                onChange={(e) => update("email", e.target.value)}
                className="rounded-xl pl-9"
              />
            </div>
            {data.email && (
              <a
                href={`mailto:${data.email}`}
                className="text-xs text-primary hover:underline"
              >
                Send email →
              </a>
            )}
          </div>

          {/* Website */}
          <div className="space-y-1.5">
            <Label>Website</Label>
            <div className="relative">
              <ExternalLink className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="url"
                value={data.website ?? ""}
                onChange={(e) => update("website", e.target.value)}
                className="rounded-xl pl-9"
              />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select
              value={data.status ?? "Pending"}
              onValueChange={(v) => update("status", v as ProfessorStatus)}
            >
              <SelectTrigger className="rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Reminder Date */}
          <div className="space-y-1.5">
            <Label>Reminder Date</Label>
            <Input
              type="date"
              value={data.reminderDate ?? ""}
              onChange={(e) => update("reminderDate", e.target.value)}
              className="rounded-xl"
            />
          </div>

          {/* Research Interest */}
          <div className="space-y-1.5">
            <Label>Research Interest</Label>
            <Textarea
              value={data.researchInterest ?? ""}
              onChange={(e) => update("researchInterest", e.target.value)}
              className="rounded-xl min-h-24 resize-none"
              placeholder="Describe research interests…"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea
              value={data.notes ?? ""}
              onChange={(e) => update("notes", e.target.value)}
              className="rounded-xl min-h-24 resize-none"
              placeholder="Add notes…"
            />
          </div>

          {/* Followed Up */}
          <div className="flex items-center gap-2">
            <Checkbox
              id="followedUp"
              checked={data.followedUp ?? false}
              onCheckedChange={(v) => update("followedUp", Boolean(v))}
              className="rounded-md"
            />
            <Label htmlFor="followedUp" className="cursor-pointer">Followed Up</Label>
          </div>

          {/* Save button */}
          <Button
            className="w-full rounded-xl"
            onClick={handleSave}
            disabled={isPending}
          >
            {isPending ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving…</>
            ) : (
              <><Save className="h-4 w-4 mr-2" />Save to Notion</>
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

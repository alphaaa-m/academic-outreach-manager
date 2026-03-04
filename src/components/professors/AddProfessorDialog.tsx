"use client";

import { useActionState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { addProfessor } from "@/actions/professors";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { ProfessorStatus } from "@/types";

const STATUS_OPTIONS: ProfessorStatus[] = [
  "Pending", "Sent", "Reminder", "No Opening", "Accepted", "Rejected",
];

interface Props {
  open: boolean;
  universityId: string;
  universityName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const initialState: { success: boolean; error?: string } = { success: false };

export function AddProfessorDialog({ open, universityId, universityName, onClose, onSuccess }: Props) {
  const [state, formAction, isPending] = useActionState(addProfessor, initialState);

  useEffect(() => {
    if (state.success) {
      toast.success("Professor added to Notion");
      onSuccess();
      onClose();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-2xl sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Professor</DialogTitle>
          <p className="text-sm text-muted-foreground">University: {universityName}</p>
        </DialogHeader>
        <form action={formAction} className="space-y-4 mt-2">
          <input type="hidden" name="universityId" value={universityId} />

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="prof-name">Full Name *</Label>
              <Input id="prof-name" name="name" placeholder="Prof. Jane Smith" className="rounded-xl" required autoFocus />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-email">Email</Label>
              <Input id="prof-email" name="email" type="email" placeholder="jane@university.edu" className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-website">Website</Label>
              <Input id="prof-website" name="website" type="url" placeholder="https://..." className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-status">Status</Label>
              <Select name="status" defaultValue="Pending">
                <SelectTrigger id="prof-status" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-reminder">Reminder Date</Label>
              <Input id="prof-reminder" name="reminderDate" type="date" className="rounded-xl" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="prof-research">Research Interest</Label>
              <Textarea
                id="prof-research"
                name="researchInterest"
                placeholder="Machine learning, NLP…"
                className="rounded-xl min-h-20 resize-none"
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="prof-notes">Notes</Label>
              <Textarea
                id="prof-notes"
                name="notes"
                placeholder="Additional notes…"
                className="rounded-xl min-h-20 resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-xl">
              {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Professor
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

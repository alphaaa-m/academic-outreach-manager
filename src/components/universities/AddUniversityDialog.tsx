"use client";

import { useActionState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addUniversity } from "@/actions/universities";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  countryId: string;
  countryName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const initialState: { success: boolean; error?: string } = { success: false };

export function AddUniversityDialog({ open, countryId, countryName, onClose, onSuccess }: Props) {
  const [state, formAction, isPending] = useActionState(addUniversity, initialState);

  useEffect(() => {
    if (state.success) {
      toast.success("University added");
      onSuccess();
      onClose();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add University</DialogTitle>
          <p className="text-sm text-muted-foreground">Under: {countryName}</p>
        </DialogHeader>
        <form action={formAction} className="space-y-4 mt-2">
          <input type="hidden" name="countryId" value={countryId} />
          <div className="space-y-1.5">
            <Label htmlFor="name">University Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. MIT"
              className="rounded-xl"
              required
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="website">Website (optional)</Label>
            <Input
              id="website"
              name="website"
              type="url"
              placeholder="https://..."
              className="rounded-xl"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-xl">
              {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add University
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

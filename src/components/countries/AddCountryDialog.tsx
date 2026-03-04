"use client";

import { useActionState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addCountry } from "@/actions/countries";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const initialState: { success: boolean; error?: string } = { success: false };

export function AddCountryDialog({ open, onClose, onSuccess }: Props) {
  const [state, formAction, isPending] = useActionState(addCountry, initialState);

  useEffect(() => {
    if (state.success) {
      toast.success("Country added");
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
          <DialogTitle>Add Country</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Country Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. Germany"
              className="rounded-xl"
              required
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-xl">
              {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Country
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

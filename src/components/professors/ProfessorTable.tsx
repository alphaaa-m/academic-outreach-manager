"use client";

import { useState, useMemo, useTransition } from "react";
import { motion } from "framer-motion";
import {
  ExternalLink, Mail, MoreHorizontal, Pencil, Trash2, ChevronUp, ChevronDown,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/StatusBadge";
import { updateStatus, toggleFollowedUp, removeProfessor } from "@/actions/professors";
import { toast } from "sonner";
import type { Professor, ProfessorStatus } from "@/types";

const STATUS_OPTIONS: ProfessorStatus[] = [
  "Pending", "Sent", "Reminder", "No Opening", "Accepted", "Rejected",
];

type SortKey = "name" | "reminderDate";
type SortDir = "asc" | "desc";

interface Props {
  professors: Professor[];
  onSelectProfessor: (prof: Professor) => void;
  onRefresh: () => void;
}

export function ProfessorTable({ professors, onSelectProfessor, onRefresh }: Props) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<ProfessorStatus | "All">("All");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    let list = professors;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)
      );
    }
    if (filterStatus !== "All") {
      list = list.filter((p) => p.status === filterStatus);
    }
    list = [...list].sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const cmp = av.localeCompare(bv);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [professors, search, filterStatus, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return null;
    return sortDir === "asc"
      ? <ChevronUp className="h-3 w-3 inline ml-0.5" />
      : <ChevronDown className="h-3 w-3 inline ml-0.5" />;
  }

  async function handleStatusChange(id: string, status: ProfessorStatus) {
    startTransition(async () => {
      const res = await updateStatus(id, status);
      if (res.success) {
        toast.success("Status updated");
        onRefresh();
      } else {
        toast.error(res.error ?? "Failed to update status");
      }
    });
  }

  async function handleToggleFollowedUp(id: string, current: boolean) {
    startTransition(async () => {
      const res = await toggleFollowedUp(id, !current);
      if (res.success) onRefresh();
      else toast.error(res.error ?? "Failed");
    });
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete ${name}?`)) return;
    startTransition(async () => {
      const res = await removeProfessor(id);
      if (res.success) {
        toast.success("Professor deleted");
        onRefresh();
      } else {
        toast.error(res.error ?? "Failed to delete");
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 w-64 rounded-xl"
        />
        <Select
          value={filterStatus}
          onValueChange={(v) => setFilterStatus(v as ProfessorStatus | "All")}
        >
          <SelectTrigger className="h-9 w-40 rounded-xl">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
              <th className="w-10 px-3 py-3"></th>
              <th
                className="px-3 py-3 text-left cursor-pointer select-none hover:text-foreground"
                onClick={() => toggleSort("name")}
              >
                Name <SortIcon k="name" />
              </th>
              <th className="px-3 py-3 text-left">Email</th>
              <th className="px-3 py-3 text-left">Website</th>
              <th className="px-3 py-3 text-left">Status</th>
              <th
                className="px-3 py-3 text-left cursor-pointer select-none hover:text-foreground"
                onClick={() => toggleSort("reminderDate")}
              >
                Reminder <SortIcon k="reminderDate" />
              </th>
              <th className="px-3 py-3 text-center">Followed Up</th>
              <th className="w-10 px-3 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-12 text-muted-foreground text-sm">
                  No professors found.
                </td>
              </tr>
            )}
            {filtered.map((prof, idx) => (
              <motion.tr
                key={prof.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="border-b last:border-0 hover:bg-muted/30 transition-colors group"
              >
                <td className="px-3 py-3">
                  <Checkbox
                    className="rounded-md"
                    aria-label={`Select ${prof.name}`}
                  />
                </td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onSelectProfessor(prof)}
                    className="font-medium hover:text-primary hover:underline text-left"
                  >
                    {prof.name}
                  </button>
                </td>
                <td className="px-3 py-3">
                  {prof.email ? (
                    <a
                      href={`mailto:${prof.email}`}
                      className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-xs"
                    >
                      <Mail className="h-3 w-3" />
                      {prof.email}
                    </a>
                  ) : (
                    <span className="text-muted-foreground/40 text-xs">—</span>
                  )}
                </td>
                <td className="px-3 py-3">
                  {prof.website ? (
                    <a
                      href={prof.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-xs"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Link
                    </a>
                  ) : (
                    <span className="text-muted-foreground/40 text-xs">—</span>
                  )}
                </td>
                <td className="px-3 py-3">
                  <Select
                    value={prof.status}
                    onValueChange={(v) => handleStatusChange(prof.id, v as ProfessorStatus)}
                    disabled={isPending}
                  >
                    <SelectTrigger className="h-7 border-0 bg-transparent p-0 shadow-none focus:ring-0 w-auto">
                      <StatusBadge status={prof.status} />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-3 py-3 text-xs text-muted-foreground">
                  {prof.reminderDate || <span className="text-muted-foreground/40">—</span>}
                </td>
                <td className="px-3 py-3 text-center">
                  <Checkbox
                    checked={prof.followedUp}
                    onCheckedChange={() => handleToggleFollowedUp(prof.id, prof.followedUp)}
                    className="rounded-md"
                    aria-label="Followed up"
                  />
                </td>
                <td className="px-3 py-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl">
                      <DropdownMenuItem onClick={() => onSelectProfessor(prof)}>
                        <Pencil className="h-3.5 w-3.5 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDelete(prof.id, prof.name)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProfessorStatus } from "@/types";

const STATUS_STYLES: Record<ProfessorStatus, string> = {
  Pending:     "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  Sent:        "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Reminder:    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  "No Opening":"bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  Accepted:    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  Rejected:    "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300",
};

interface Props {
  status: ProfessorStatus;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent text-xs font-medium px-2 py-0.5 rounded-lg",
        STATUS_STYLES[status] ?? STATUS_STYLES.Pending,
        className
      )}
    >
      {status}
    </Badge>
  );
}

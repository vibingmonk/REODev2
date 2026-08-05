import { cn } from "@/lib/utils";
import type { BuyerRole, Contact } from "@/lib/types";

const ROLE_LABEL: Record<BuyerRole, string> = {
  champion: "Champion",
  "economic-buyer": "Economic buyer",
  user: "User",
  blocker: "Blocker",
};

const ROLE_CLASS: Record<BuyerRole, string> = {
  champion: "border-primary/30 bg-primary/10 text-primary",
  "economic-buyer": "border-blue-200 bg-blue-50 text-blue-700",
  user: "border-border bg-muted text-muted-foreground",
  blocker: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function BuyingCommitteeList({ contacts }: { contacts: Contact[] }) {
  if (contacts.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {contacts.map((contact) => (
        <div
          key={contact.id}
          className="flex items-center gap-1.5 rounded-md border border-border bg-secondary/40 px-2 py-1 text-xs"
        >
          <span className="font-medium text-foreground">{contact.name}</span>
          <span className="text-muted-foreground">{contact.title}</span>
          <span
            className={cn(
              "rounded-full border px-1.5 py-0.5 text-[10px] font-medium leading-none",
              ROLE_CLASS[contact.role],
            )}
          >
            {ROLE_LABEL[contact.role]}
          </span>
        </div>
      ))}
    </div>
  );
}

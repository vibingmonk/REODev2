import { AccountCard } from "@/components/canvas/AccountCard";
import type { PrioritizedAccount } from "@/lib/types";

export function AccountList({ accounts }: { accounts: PrioritizedAccount[] }) {
  return (
    <div className="flex flex-col gap-2.5">
      {accounts.map((account, i) => (
        <AccountCard key={account.id} account={account} index={i} />
      ))}
    </div>
  );
}

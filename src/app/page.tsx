"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { WorkspaceHeader } from "@/components/chat/WorkspaceHeader";
import { HomeView } from "@/components/home/HomeView";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { CanvasPanel } from "@/components/canvas/CanvasPanel";
import { useRunStore } from "@/store/run-store";

export default function HomePage() {
  const stage = useRunStore((s) => s.stage);
  const workspaceCollapsed = useRunStore((s) => s.workspaceCollapsed);

  const isSplit =
    (stage === "plan" || stage === "executing" || stage === "confirmed") && !workspaceCollapsed;
  const isHome = stage === "idle";

  return (
    <div className="flex h-dvh w-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {isHome && <HomeView />}

        {!isHome && !isSplit && (
          <>
            <TopBar />
            <div className="flex min-h-0 flex-1 justify-center">
              <div className="flex h-full w-full max-w-3xl flex-col">
                <ChatPanel />
              </div>
            </div>
          </>
        )}

        {!isHome && isSplit && (
          <>
            <WorkspaceHeader />
            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
              <div className="h-[46vh] w-full shrink-0 border-b border-border md:h-full md:w-[420px] md:border-b-0 md:border-r">
                <ChatPanel />
              </div>
              <div className="min-h-0 flex-1">
                <CanvasPanel />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

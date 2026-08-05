"use client";

import { useRef, useState } from "react";
import { AtSign, Send, Sparkles } from "lucide-react";
import { handleUserMessage } from "@/lib/orchestrator";
import { SkillPillGrid } from "@/components/home/SkillPillGrid";

function timeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning, Achintya";
  if (hour < 18) return "Good afternoon, Achintya";
  return "Good evening, Achintya";
}

export function HomeView() {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function submit() {
    const trimmed = value.trim();
    if (!trimmed) return;
    void handleUserMessage(trimmed);
    setValue("");
  }

  function insertMention() {
    const el = textareaRef.current;
    if (!el) {
      setValue((v) => `${v}@`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    setValue(value.slice(0, start) + "@" + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + 1;
    });
  }

  function selectSkill(prompt: string) {
    setValue(prompt);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      el?.focus();
      el?.setSelectionRange(prompt.length, prompt.length);
    });
  }

  return (
    <div className="flex h-full flex-col items-center gap-8 overflow-y-auto px-6 pt-[16vh]">
      <div className="text-center">
        <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" />
          {timeGreeting()}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold text-foreground sm:text-3xl">
          What would you like Reo to work on?
        </h1>
      </div>

      <div className="relative w-full max-w-2xl">
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-24 -z-10 opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at 25% 30%, #818cf8, transparent 55%), radial-gradient(circle at 75% 25%, #f0abfc, transparent 55%), radial-gradient(circle at 50% 90%, #fbbf24, transparent 55%)",
          }}
        />
        <div className="rounded-2xl bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-amber-300 p-[1.5px] shadow-sm">
          <div className="rounded-[15px] bg-card p-4">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder="Which accounts should I be chasing this month?"
              rows={2}
              className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={insertMention}
                title="Mention a workflow or segment"
                className="flex size-6 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:bg-accent hover:text-foreground"
              >
                <AtSign className="size-4" />
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={!value.trim()}
                className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
              >
                <Send className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-2xl">
        <SkillPillGrid onSelect={selectSkill} />
      </div>
    </div>
  );
}

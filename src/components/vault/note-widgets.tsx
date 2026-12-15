"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface LoopStep {
  line: number;
  count: number;
  cond: boolean | null;
  status: string;
  outputs: string[];
}

const WHILE_STEPS: LoopStep[] = [
  { line: 0, count: 1, cond: null, status: "init count = 1", outputs: [] },
  { line: 2, count: 1, cond: true, status: "1 <= 5 is True → enter loop", outputs: ["hello world"] },
  { line: 2, count: 2, cond: true, status: "2 <= 5 is True → enter loop", outputs: ["hello world", "hello world"] },
  { line: 2, count: 3, cond: true, status: "3 <= 5 is True → enter loop", outputs: ["hello world", "hello world", "hello world"] },
  { line: 2, count: 4, cond: true, status: "4 <= 5 is True → enter loop", outputs: ["hello world", "hello world", "hello world", "hello world"] },
  { line: 2, count: 5, cond: true, status: "5 <= 5 is True → enter loop", outputs: ["hello world", "hello world", "hello world", "hello world", "hello world"] },
  { line: 2, count: 6, cond: false, status: "6 <= 5 is False → exit loop", outputs: ["hello world", "hello world", "hello world", "hello world", "hello world"] },
];

const CODE_LINES = [
  "count = 1",
  "",
  "while count <= 5:",
  '    print("hello world")',
  "    count += 1",
];

function WhileLoopStepper() {
  const [idx, setIdx] = useState(0);
  const step = WHILE_STEPS[idx];

  return (
    <div className="not-prose my-6 rounded-lg border border-border bg-surface/40 p-4 sm:p-5 font-mono text-[13px]">
      {/* Iteration progress strip (eg-strider style) */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5 text-xs">
        {WHILE_STEPS.map((s, i) => (
          <React.Fragment key={i}>
            <button
              type="button"
              onClick={() => setIdx(i)}
              className={`rounded px-1.5 py-0.5 transition-colors ${
                i === idx
                  ? "bg-garden text-garden-foreground font-semibold"
                  : i < idx
                  ? "bg-surface-2 text-foreground/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {i === 0 ? "init" : `c=${s.count}`}
            </button>
            {i < WHILE_STEPS.length - 1 && (
              <span className="text-muted-foreground/40">—</span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Two-column code + state grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Code trace */}
        <div className="rounded-md border border-border/80 bg-background/70 p-3">
          <div className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">
            trace
          </div>
          <div className="space-y-0.5 text-xs leading-relaxed">
            {CODE_LINES.map((text, lIdx) => {
              const isActive =
                idx === 0
                  ? lIdx === 0
                  : step.cond
                  ? lIdx === 2 || lIdx === 3 || lIdx === 4
                  : lIdx === 2;
              return (
                <div
                  key={lIdx}
                  className={`rounded px-1.5 py-0.5 transition-colors ${
                    isActive
                      ? "bg-garden/15 text-foreground font-medium"
                      : "text-muted-foreground/70"
                  }`}
                >
                  {text || "\u00A0"}
                </div>
              );
            })}
          </div>
        </div>

        {/* Live variables & condition */}
        <div className="rounded-md border border-border/80 bg-background/70 p-3">
          <div className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">
            state
          </div>
          <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
            <span className="text-muted-foreground">count</span>
            <span className="font-semibold text-foreground">{step.count}</span>

            <span className="text-muted-foreground">count &lt;= 5</span>
            <span>
              {step.cond === null ? (
                <span className="text-muted-foreground">—</span>
              ) : step.cond ? (
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-400">
                  True
                </span>
              ) : (
                <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-400">
                  False
                </span>
              )}
            </span>

            <span className="text-muted-foreground">action</span>
            <span className="text-foreground/90">{step.status}</span>
          </div>

          <div className="mt-3 border-t border-border/60 pt-2">
            <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              output ({step.outputs.length})
            </div>
            <div className="min-h-[2.5rem] space-y-0.5 text-xs text-muted-foreground">
              {step.outputs.length === 0 ? (
                <span className="opacity-50">(empty)</span>
              ) : (
                step.outputs.map((line, oIdx) => (
                  <div key={oIdx} className="text-foreground/85">
                    {oIdx + 1}. {line}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer stepper controls */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="rounded border border-border bg-background px-2.5 py-1 text-foreground transition-colors hover:border-garden/60 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ← back
          </button>
          <button
            type="button"
            disabled={idx === WHILE_STEPS.length - 1}
            onClick={() => setIdx((i) => Math.min(WHILE_STEPS.length - 1, i + 1))}
            className="rounded bg-garden px-2.5 py-1 font-medium text-garden-foreground transition-opacity hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            next →
          </button>
        </div>
        <span className="text-muted-foreground">
          step {idx + 1} of {WHILE_STEPS.length}
        </span>
      </div>
    </div>
  );
}

const WIDGET_REGISTRY: Record<string, React.ComponentType> = {
  "while-loop-stepper": WhileLoopStepper,
};

interface MountedWidget {
  id: string;
  name: string;
  el: HTMLElement;
}

/**
 * Discovers `[data-widget]` placeholder divs inside `#note-content` and
 * renders interactive React widgets into them via portals.
 */
export function NoteWidgets() {
  const [targets, setTargets] = useState<MountedWidget[]>([]);

  useEffect(() => {
    const root = document.getElementById("note-content");
    if (!root) return;
    const nodes = root.querySelectorAll<HTMLElement>("[data-widget]");
    const list: MountedWidget[] = [];
    nodes.forEach((el, i) => {
      const name = el.getAttribute("data-widget") ?? "";
      if (WIDGET_REGISTRY[name]) {
        el.innerHTML = "";
        list.push({ id: `${name}-${i}`, name, el });
      }
    });
    setTargets(list);
  }, []);

  return (
    <>
      {targets.map(({ id, name, el }) => {
        const Comp = WIDGET_REGISTRY[name];
        return Comp ? createPortal(<Comp key={id} />, el) : null;
      })}
    </>
  );
}

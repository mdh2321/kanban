"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import type { CronJob, CronJobRun } from "@/lib/types";
import { getCronJobs, createCronJob, updateCronJob, deleteCronJob } from "@/app/actions/cron-jobs";
import { getRecentCronRuns } from "@/app/actions/cron-runs";
import { CronDialog } from "./cron-dialog";
import { PageHeader } from "@/components/layout/page-header";

/** Parse the day-of-week field (5th field) of a cron expression. Returns array of 0-6 (Sun=0). */
function getCronDaysOfWeek(schedule: string): number[] {
  const parts = schedule.trim().split(/\s+/);
  const dowField = parts[4] ?? "*";

  if (dowField === "*" || dowField === "?") {
    return [0, 1, 2, 3, 4, 5, 6];
  }

  const days = new Set<number>();
  for (const segment of dowField.split(",")) {
    if (segment.includes("-")) {
      const [start, end] = segment.split("-").map(Number);
      if (!isNaN(start) && !isNaN(end)) {
        for (let d = start; d <= end; d++) {
          days.add(d % 7);
        }
      }
    } else {
      const d = Number(segment);
      if (!isNaN(d)) days.add(d % 7);
    }
  }

  return Array.from(days);
}

function getWeekDates(offset: number): Date[] {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7) + offset * 7);
  monday.setHours(0, 0, 0, 0);

  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatWeekRange(dates: Date[]): string {
  const first = dates[0];
  const last = dates[6];
  const opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric" };
  const yearOpts: Intl.DateTimeFormatOptions = { ...opts, year: "numeric" };

  if (first.getMonth() === last.getMonth()) {
    return `${first.toLocaleDateString("en-US", { month: "long" })} ${first.getDate()} – ${last.getDate()}, ${first.getFullYear()}`;
  }
  return `${first.toLocaleDateString("en-US", opts)} – ${last.toLocaleDateString("en-US", yearOpts)}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function CronList() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [runs, setRuns] = useState<CronJobRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);
  const [dialogState, setDialogState] = useState<
    | { mode: "closed" }
    | { mode: "create" }
    | { mode: "edit"; job: CronJob }
  >({ mode: "closed" });

  const refresh = useCallback(async () => {
    const [jobData, runData] = await Promise.all([
      getCronJobs(),
      getRecentCronRuns(),
    ]);
    setJobs(jobData);
    setRuns(runData);
    setLoading(false);
  }, []);

  // Build a map: cronJobId -> latest run status for each day in current week
  const runStatusByJobAndDay = useMemo(() => {
    const map = new Map<string, CronJobRun>();
    for (const run of runs) {
      const runDate = new Date(run.started_at);
      const dateKey = `${run.cron_job_id}-${runDate.getFullYear()}-${runDate.getMonth()}-${runDate.getDate()}`;
      const existing = map.get(dateKey);
      if (!existing || new Date(run.started_at) > new Date(existing.started_at)) {
        map.set(dateKey, run);
      }
    }
    return map;
  }, [runs]);

  function getRunForJobOnDate(jobId: number, date: Date): CronJobRun | undefined {
    const dateKey = `${jobId}-${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    return runStatusByJobAndDay.get(dateKey);
  }

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleSave = async (data: { name: string; description: string; schedule: string; status: "active" | "paused" }) => {
    if (dialogState.mode === "create") {
      await createCronJob(data);
    } else if (dialogState.mode === "edit") {
      await updateCronJob(dialogState.job.id, data);
    }
    setDialogState({ mode: "closed" });
    refresh();
  };

  const handleDelete = async (id: number) => {
    await deleteCronJob(id);
    setDialogState({ mode: "closed" });
    refresh();
  };

  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const today = useMemo(() => new Date(), []);

  // Map jobs to the days they run on
  const jobsByDay = useMemo(() => {
    const map: Map<number, CronJob[]> = new Map();
    for (let i = 0; i < 7; i++) map.set(i, []);

    for (const job of jobs) {
      const cronDays = getCronDaysOfWeek(job.schedule); // 0=Sun
      for (const cronDay of cronDays) {
        // Convert: cronDay 0=Sun → grid index (Mon=0...Sun=6)
        const gridIndex = cronDay === 0 ? 6 : cronDay - 1;
        map.get(gridIndex)!.push(job);
      }
    }
    return map;
  }, [jobs]);

  return (
    <>
      <PageHeader
        title="Calendar"
        action={
          <button
            onClick={() => setDialogState({ mode: "create" })}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
          >
            + New Cron Job
          </button>
        }
      />

      <div className="flex-1 overflow-auto px-8 py-6">
        {/* Week navigation */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWeekOffset((o) => o - 1)}
              className="rounded-lg px-2.5 py-1.5 text-xs"
              style={{ color: "var(--fg-secondary)", background: "var(--bg-card)", border: "1px solid var(--border)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-elevated)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg-card)"; }}
            >
              ‹ Prev
            </button>
            {weekOffset !== 0 && (
              <button
                onClick={() => setWeekOffset(0)}
                className="rounded-lg px-2.5 py-1.5 text-xs"
                style={{ color: "#3b82f6", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}
              >
                Today
              </button>
            )}
            <button
              onClick={() => setWeekOffset((o) => o + 1)}
              className="rounded-lg px-2.5 py-1.5 text-xs"
              style={{ color: "var(--fg-secondary)", background: "var(--bg-card)", border: "1px solid var(--border)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-elevated)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg-card)"; }}
            >
              Next ›
            </button>
          </div>
          <span className="text-sm font-medium" style={{ color: "var(--fg)" }}>
            {formatWeekRange(weekDates)}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div
              className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
              style={{ borderColor: "var(--fg-muted)", borderTopColor: "transparent" }}
            />
          </div>
        ) : (
          /* Week grid */
          <div
            className="grid overflow-hidden rounded-xl"
            style={{
              gridTemplateColumns: "repeat(7, 1fr)",
              border: "1px solid var(--border)",
            }}
          >
            {/* Day headers */}
            {weekDates.map((date, i) => {
              const isToday = isSameDay(date, today);
              return (
                <div
                  key={i}
                  className="px-3 py-2.5 text-center"
                  style={{
                    background: isToday ? "rgba(59,130,246,0.06)" : "var(--bg-elevated)",
                    borderBottom: "1px solid var(--border)",
                    borderRight: i < 6 ? "1px solid var(--border)" : "none",
                  }}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
                    {DAY_LABELS[i]}
                  </div>
                  <div
                    className="mt-0.5 text-lg font-semibold"
                    style={{ color: isToday ? "#3b82f6" : "var(--fg)" }}
                  >
                    {date.getDate()}
                  </div>
                </div>
              );
            })}

            {/* Day cells with events */}
            {weekDates.map((date, i) => {
              const isToday = isSameDay(date, today);
              const dayJobs = jobsByDay.get(i) ?? [];
              return (
                <div
                  key={`cell-${i}`}
                  className="flex min-h-[120px] flex-col gap-1.5 p-2"
                  style={{
                    background: isToday ? "rgba(59,130,246,0.03)" : "var(--bg-card)",
                    borderRight: i < 6 ? "1px solid var(--border)" : "none",
                  }}
                >
                  {dayJobs.map((job) => {
                    const run = getRunForJobOnDate(job.id, date);
                    return (
                      <button
                        key={job.id}
                        onClick={() => setDialogState({ mode: "edit", job })}
                        className="w-full cursor-pointer rounded-md px-2 py-1.5 text-left"
                        style={{
                          background: job.status === "active" ? "rgba(16,185,129,0.12)" : "rgba(245,158,11,0.12)",
                          border: `1px solid ${job.status === "active" ? "rgba(16,185,129,0.25)" : "rgba(245,158,11,0.25)"}`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = "0.8";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = "1";
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <div
                            className="flex-1 truncate text-[11px] font-medium"
                            style={{ color: job.status === "active" ? "#10b981" : "#f59e0b" }}
                          >
                            {job.name}
                          </div>
                          {run && (
                            <span
                              className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold"
                              title={`${run.status === "success" ? "Succeeded" : "Failed"}${run.message ? `: ${run.message}` : ""} at ${new Date(run.started_at).toLocaleTimeString()}`}
                              style={{
                                background: run.status === "success" ? "rgba(16,185,129,0.2)" : "rgba(244,63,94,0.2)",
                                color: run.status === "success" ? "#10b981" : "#f43f5e",
                              }}
                            >
                              {run.status === "success" ? "\u2713" : "\u2717"}
                            </span>
                          )}
                        </div>
                        <div className="truncate text-[10px]" style={{ color: "var(--fg-muted)" }}>
                          {job.schedule}
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {dialogState.mode !== "closed" && (
        <CronDialog
          job={dialogState.mode === "edit" ? dialogState.job : null}
          onSave={handleSave}
          onDelete={dialogState.mode === "edit" ? () => handleDelete(dialogState.job.id) : undefined}
          onClose={() => setDialogState({ mode: "closed" })}
        />
      )}
    </>
  );
}

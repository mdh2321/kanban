import { CronList } from "@/components/calendar/cron-list";

export const dynamic = "force-dynamic";

export default function CalendarPage() {
  return (
    <div className="flex flex-1 flex-col">
      <CronList />
    </div>
  );
}

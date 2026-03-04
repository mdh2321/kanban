import { Board } from "@/components/board";

export const dynamic = "force-dynamic";

export default function TasksPage() {
  return (
    <div className="flex flex-1 flex-col px-8 py-6">
      <Board />
    </div>
  );
}

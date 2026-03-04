import { AgentTree } from "@/components/agents/agent-tree";

export const dynamic = "force-dynamic";

export default function AgentsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <AgentTree />
    </div>
  );
}

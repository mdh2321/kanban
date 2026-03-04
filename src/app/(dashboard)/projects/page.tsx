import { ProjectList } from "@/components/projects/project-list";

export const dynamic = "force-dynamic";

export default function ProjectsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <ProjectList />
    </div>
  );
}

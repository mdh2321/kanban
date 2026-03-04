import { DocumentList } from "@/components/documents/document-list";

export const dynamic = "force-dynamic";

export default function DocumentsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <DocumentList />
    </div>
  );
}

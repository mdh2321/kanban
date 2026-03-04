import { DocumentViewer } from "@/components/documents/document-viewer";

export const dynamic = "force-dynamic";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DocumentViewer id={parseInt(id, 10)} />;
}

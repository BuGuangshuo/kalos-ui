import { getAiChatSourceFiles } from "@/components/templates/dashboard-source";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return ["overview", "complete"].map(scope => ({ scope }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ scope: string }> }) {
  const { scope } = await params;
  if (scope === "overview") return Response.json(await getAiChatSourceFiles("agent-ai-workflow-builder"));
  if (scope === "complete") {
    const files = await getAiChatSourceFiles("agent-ai-workflow-builder", true);
    const body = files.map(file => [file.path, "```" + file.path.split(".").at(-1), file.content.trimEnd(), "```"].join("\n")).join("\n\n");
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  return new Response(null, { status: 404 });
}

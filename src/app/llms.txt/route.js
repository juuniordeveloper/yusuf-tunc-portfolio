import { buildLlmsText } from "@/lib/llmsText";

// Statik export'ta build sırasında llms.txt dosyası olarak üretilir.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsText(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

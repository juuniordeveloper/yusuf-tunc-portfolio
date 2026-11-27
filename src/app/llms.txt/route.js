import { buildLlmsText } from "@/lib/llmsText";

// Veriye bağlı olmayan, sabit içerik: build sırasında önceden üretilir.
export function GET() {
  return new Response(buildLlmsText(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

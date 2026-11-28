import type { VedicChart } from "@/lib/vedic/chart";
import { maybePolishWithLlm, type AiReading } from "@/lib/vedic/interpret";

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    return Response.json({ polished: false });
  }

  let body: { chart?: VedicChart; reading?: AiReading };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.chart || !body.reading) {
    return Response.json({ error: "chart and reading required" }, { status: 400 });
  }

  const reading = await maybePolishWithLlm(body.chart, body.reading);
  return Response.json({ polished: true, reading });
}

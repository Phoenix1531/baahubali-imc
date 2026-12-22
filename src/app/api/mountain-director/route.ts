import { buildPrompt, fallbackDecision, parseDecision, validateRequest } from '@/lib/director';

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 4000) return Response.json({ error: 'request too large' }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: 'invalid json' }, { status: 400 });
  }
  const req = validateRequest(body);
  if (!req) return Response.json({ error: 'invalid request' }, { status: 400 });

  const key = process.env.GROQ_API_KEY;
  if (key && key !== 'replace_me') {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
          messages: buildPrompt(req),
          response_format: { type: 'json_object' },
          max_tokens: 120,
          temperature: 0.7,
        }),
        // under the client's 3 s abort so the fallback still reaches the browser
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const json = await res.json();
        const choice = parseDecision(json.choices?.[0]?.message?.content, req.allowedChallengePackIds);
        if (choice) return Response.json({ ...choice, source: 'ai' });
      } else {
        console.warn('mountain-director: groq', res.status);
      }
    } catch (err) {
      console.warn('mountain-director: groq failed', (err as Error).name);
    }
  }
  return Response.json({ ...fallbackDecision(req), source: 'fallback' });
}

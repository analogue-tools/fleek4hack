import { generateObject } from "ai";
import type { z } from "zod";

const MODEL = process.env.FIT_CHECK_MODEL ?? "anthropic/claude-haiku-4.5";

/**
 * Thin AI Gateway helper used by demand/sell/match agents.
 * Requires AI_GATEWAY_API_KEY (or VERCEL_OIDC_TOKEN) at runtime.
 */
export async function generateJSON<T extends z.ZodType>({
  schema,
  system,
  prompt,
  feature,
}: {
  schema: T;
  system: string;
  prompt: string;
  feature?: string;
}): Promise<z.infer<T>> {
  void feature;
  const { object } = await generateObject({
    model: MODEL,
    schema,
    system,
    prompt,
    temperature: 0,
  });
  return object as z.infer<T>;
}

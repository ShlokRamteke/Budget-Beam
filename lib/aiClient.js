import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

export const AI_MODEL = "gemini-3.5-flash-lite";

let client;

export function isAiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export class AiError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = "AiError";
    this.status = status;
  }
}

function getClient() {
  if (!isAiConfigured()) {
    throw new AiError(
      "AI features are not configured yet (missing GEMINI_API_KEY).",
      503
    );
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}

export function normalizeAiError(err) {
  if (err instanceof AiError) {
    return { message: err.message, status: err.status };
  }
  const status = Number(err?.status ?? err?.statusCode);
  if (status === 429) {
    return {
      message: "AI rate limit reached. Please wait a moment and try again.",
      status: 429,
    };
  }
  if (status === 401 || status === 403) {
    return {
      message: "AI service rejected credentials. Check GEMINI_API_KEY.",
      status: 503,
    };
  }
  if (status === 400) {
    return {
      message: "Could not process this input with the AI service.",
      status: 400,
    };
  }
  return {
    message: "AI service request failed. Please try again.",
    status: 502,
  };
}

export async function generateStructuredJson({
  contents,
  schema,
  systemInstruction,
}) {
  const ai = getClient();
  const responseJsonSchema = z.toJSONSchema(schema);
  const response = await ai.models.generateContent({
    model: AI_MODEL,
    contents,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseJsonSchema,
    },
  });

  const text = response?.text;
  if (!text) {
    throw new AiError("AI returned an empty response.", 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AiError("AI returned invalid JSON.", 502);
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new AiError("AI response did not match the expected schema.", 502);
  }
  return result.data;
}

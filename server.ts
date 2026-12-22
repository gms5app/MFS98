import "dotenv/config";
import http from "http";
import path from "path";
import fs from "fs";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, type LiveServerMessage } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

function getApiKey(): string {
  return process.env.GEMINI_API_KEY || "";
}

const ai = new GoogleGenAI({
  apiKey: getApiKey(),
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const mediaBetaAi = new GoogleGenAI({
  apiKey: getApiKey(),
  apiVersion: "v1beta",
  httpOptions: { timeout: 300_000, headers: { "User-Agent": "aistudio-build" } },
});

const liveAi = new GoogleGenAI({
  apiKey: getApiKey(),
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const ALLOWED_CHAT_MODELS = new Set([
  "gemini-helium",
  "gemini-4-neon",
  "gemini-4-carbon",
  "gemini-3.5-flash-lite",
]);

const ALLOWED_ASPECT_RATIOS = new Set([
  "1:1",
  "2:3",
  "3:2",
  "3:4",
  "4:3",
  "9:16",
  "16:9",
  "21:9",
]);

const ALLOWED_IMAGE_SIZES = new Set(["1K", "2K", "4K"]);

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Quota exhausted or paid-tier model requested. Please check your API key billing tier in Settings > Secrets.",
    };
  }
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message:
        "API key is missing or lacks permission for this model. Please configure GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  return { status: 500, message: raw || "Upstream Gemini request failed." };
}

function extractFullOutputText(interaction: any): string {
  if (!interaction?.steps || !Array.isArray(interaction.steps)) {
    return interaction?.output_text ?? "";
  }
  let full = "";
  for (const step of interaction.steps) {
    if (step.type === "model_output" && Array.isArray(step.content)) {
      for (const block of step.content) {
        if (block.type === "text" && block.text) {
          full += block.text;
        }
      }
    }
  }
  return full || (interaction.output_text ?? "");
}

function extractSources(interaction: any): Array<{ url: string; title?: string }> {
  const seen = new Set<string>();
  const sources: Array<{ url: string; title?: string }> = [];
  for (const step of interaction?.steps ?? []) {
    if (step.type === "model_output" && Array.isArray(step.content)) {
      for (const block of step.content) {
        if (block.type === "text" && Array.isArray(block.annotations)) {
          for (const ann of block.annotations) {
            if ((ann.type === "url_citation" || ann.type === "place_citation") && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              sources.push({ url: ann.url, title: ann.title || ann.name });
            }
          }
        }
      }
    }
  }
  return sources;
}

const app = express();
app.use(express.json({ limit: "18mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, hasKey: Boolean(getApiKey()) });
});

// 1. Multi-turn Family Heritage Chatbot
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const {
      messages = [],
      model = "gemini-helium",
      systemInstruction = "You are the MFS98 Family Heritage & Directory Assistant. Help users organize Mahesar family lineage, write respectful bios, summarize branch statistics, and answer cultural or Urdu/Sindhi/English translation questions concisely and accurately.",
    } = req.body ?? {};

    const chosenModel = ALLOWED_CHAT_MODELS.has(model) ? model : "gemini-helium";
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "messages array is required." });
      return;
    }

    const input = messages.map((m: { role?: string; text?: string }) => {
      const text = String(m.text ?? "").slice(0, 8000);
      if (m.role === "assistant" || m.role === "model") {
        return { type: "model_output" as const, content: [{ type: "text" as const, text }] };
      }
      return { type: "user_input" as const, content: [{ type: "text" as const, text }] };
    });

    const interaction = await ai.interactions.create({
      model: chosenModel,
      input: input as any,
      system_instruction: String(systemInstruction).slice(0, 2000),
      store: false,
    });

    res.json({
      text: interaction.output_text ?? extractFullOutputText(interaction),
      model: chosenModel,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. Google Search Grounding (gemini-helium)
app.post("/api/gemini/search", async (req, res) => {
  try {
    const queryText = String(req.body?.query ?? "").trim().slice(0, 2000);
    if (!queryText) {
      res.status(400).json({ error: "query is required." });
      return;
    }
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: queryText,
      tools: [{ type: "google_search" }],
      store: false,
    });

    res.json({
      text: extractFullOutputText(interaction),
      sources: extractSources(interaction),
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Google Maps Grounding (gemini-helium)
app.post("/api/gemini/maps", async (req, res) => {
  try {
    const queryText = String(req.body?.query ?? "").trim().slice(0, 2000);
    if (!queryText) {
      res.status(400).json({ error: "query is required." });
      return;
    }
    const lat = Number(req.body?.latitude);
    const lng = Number(req.body?.longitude);
    const mapTool: Record<string, unknown> = { type: "google_maps" };
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      mapTool.latitude = lat;
      mapTool.longitude = lng;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: queryText,
      tools: [mapTool as any],
      store: false,
    });

    const placesByUrl = new Map<string, { name?: string; url: string; reviewSnippets?: unknown[] }>();
    for (const step of (interaction.steps ?? []) as any[]) {
      if (step.type === "google_maps_result") {
        for (const r of step.result ?? []) {
          for (const place of r.places ?? []) {
            if (place.url) {
              placesByUrl.set(place.url, {
                name: place.name,
                url: place.url,
                reviewSnippets: place.review_snippets,
              });
            }
          }
        }
      } else if (step.type === "model_output") {
        for (const block of step.content ?? []) {
          if (block.type === "text") {
            for (const ann of block.annotations ?? []) {
              if (ann.type === "place_citation" && ann.url && !placesByUrl.has(ann.url)) {
                placesByUrl.set(ann.url, {
                  name: ann.name,
                  url: ann.url,
                  reviewSnippets: ann.review_snippets,
                });
              } else if (ann.type === "url_citation" && ann.url && !placesByUrl.has(ann.url)) {
                placesByUrl.set(ann.url, { name: ann.title, url: ann.url });
              }
            }
          }
        }
      }
    }

    res.json({
      text: extractFullOutputText(interaction),
      places: Array.from(placesByUrl.values()),
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 4. High-Quality Image Generation (gemini-nano-banana-3)
app.post("/api/gemini/image", async (req, res) => {
  try {
    const prompt = String(req.body?.prompt ?? "").trim().slice(0, 2000);
    const aspectRatio = String(req.body?.aspectRatio ?? "1:1");
    const imageSize = String(req.body?.imageSize ?? "1K");
    if (!prompt) {
      res.status(400).json({ error: "prompt is required." });
      return;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-nano-banana-3",
      input: prompt,
      response_format: {
        type: "image",
        aspect_ratio: ALLOWED_ASPECT_RATIOS.has(aspectRatio) ? aspectRatio : "1:1",
        image_size: ALLOWED_IMAGE_SIZES.has(imageSize) ? imageSize : "1K",
      } as any,
      store: false,
    });

    const img = interaction.output_image;
    if (!img?.data) {
      res.status(502).json({ error: "No image data returned by gemini-nano-banana-3." });
      return;
    }
    const mimeType = img.mime_type || "image/png";
    res.json({
      imageUrl: `data:${mimeType};base64,${img.data}`,
      mimeType,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 5. Image-to-Video Animation (gemini-omni-1.2-flash on v1beta)
app.post("/api/gemini/video", async (req, res) => {
  try {
    const prompt = String(req.body?.prompt ?? "").trim().slice(0, 1500);
    const aspectRatio = req.body?.aspectRatio === "9:16" ? "9:16" : "16:9";
    const imageBase64 = typeof req.body?.imageBase64 === "string" ? req.body.imageBase64 : "";
    const mimeType = typeof req.body?.mimeType === "string" ? req.body.mimeType : "image/jpeg";

    if (!prompt) {
      res.status(400).json({ error: "prompt is required." });
      return;
    }

    const input: any = imageBase64
      ? [
          { type: "image", mime_type: mimeType, data: imageBase64 },
          { type: "text", text: prompt },
        ]
      : prompt;

    const interaction = await mediaBetaAi.interactions.create(
      {
        model: "gemini-omni-1.2-flash",
        input,
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: "video",
          aspect_ratio: aspectRatio,
          duration: "5s",
          resolution: "720p",
        } as any,
      },
      { timeout: 300_000 }
    );

    const videoPart = interaction.output_video;
    let videoBuffer: Buffer | null = null;
    if (videoPart?.data) {
      videoBuffer = Buffer.from(videoPart.data, "base64");
    } else if (videoPart?.uri) {
      const parsedUri = new URL(videoPart.uri);
      if (parsedUri.protocol === "https:" && parsedUri.hostname === "generativelanguage.googleapis.com") {
        const upstream = await fetch(parsedUri, {
          headers: { "x-goog-api-key": getApiKey() },
        });
        if (!upstream.ok) {
          throw new Error(`Video download failed: HTTP ${upstream.status}`);
        }
        videoBuffer = Buffer.from(await upstream.arrayBuffer());
      } else {
        throw new Error(`Unexpected video output host: ${parsedUri.origin}`);
      }
    }

    if (!videoBuffer) {
      res.status(502).json({ error: "No video output returned by gemini-omni-1.2-flash." });
      return;
    }

    res.setHeader("Content-Type", videoPart?.mime_type || "video/mp4");
    res.send(videoBuffer);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 6. Deep Research Agent (deep-research-preview-04-2026)
app.post("/api/gemini/research/start", async (req, res) => {
  try {
    const prompt = String(req.body?.prompt ?? "").trim().slice(0, 3000);
    if (!prompt) {
      res.status(400).json({ error: "prompt is required." });
      return;
    }
    const interaction = await ai.interactions.create({
      input: prompt,
      agent: "deep-research-preview-04-2026",
      background: true,
      agent_config: {
        type: "deep-research",
        thinking_summaries: "auto",
      } as any,
    } as any);

    res.json({ interactionId: interaction.id, status: interaction.status });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get("/api/gemini/research/:id", async (req, res) => {
  try {
    const id = String(req.params.id ?? "").trim();
    if (!id) {
      res.status(400).json({ error: "Missing interaction id." });
      return;
    }
    const result: any = await ai.interactions.get(id);
    const thoughts: string[] = [];
    for (const step of result?.steps ?? []) {
      if (step.type === "thought" && Array.isArray(step.summary)) {
        const text = step.summary
          .filter((c: any) => c.type === "text")
          .map((c: any) => c.text)
          .join("");
        if (text) thoughts.push(text);
      }
    }
    res.json({
      id: result.id,
      status: result.status,
      text: result.status === "completed" ? extractFullOutputText(result) : "",
      thoughts,
      sources: result.status === "completed" ? extractSources(result) : [],
      error: result.error ? String(result.error) : null,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 7. Genie 4 Ephemeral Auth Token Minting (models/genie-4)
app.post("/api/gemini/genie/session", async (_req, res) => {
  try {
    const interaction = await (mediaBetaAi.interactions as any).create({
      model: "models/genie-4",
      api_version: "v1beta",
    });
    const tokenResp = await (mediaBetaAi.interactions as any).authTokens.create(
      interaction.id,
      { api_version: "v1beta" }
    );
    res.json({
      interactionId: interaction.id,
      authToken: tokenResp.auth_token,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

const server = http.createServer(app);

// 8. Live Speech-to-Speech Translation WebSocket Bridge (gemini-4-live-translate)
const wss = new WebSocketServer({ server, path: "/live-translate" });

wss.on("connection", async (clientWs: WebSocket, req) => {
  const url = new URL(req.url || "/live-translate", `http://localhost:${PORT}`);
  const targetLang = (url.searchParams.get("target") || "ur").slice(0, 16);
  let session: any = null;

  try {
    session = await liveAi.live.connect({
      model: "gemini-4-live-translate",
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        translationConfig: {
          targetLanguageCode: targetLang,
          echoTargetLanguage: false,
        } as any,
      } as any,
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          if (clientWs.readyState !== WebSocket.OPEN) return;
          const content: any = message.serverContent;
          if (content?.inputTranscription?.text) {
            clientWs.send(JSON.stringify({ inputTranscript: content.inputTranscription.text }));
          }
          if (content?.outputTranscription?.text) {
            clientWs.send(JSON.stringify({ outputTranscript: content.outputTranscription.text }));
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
            }
          }
        },
        onerror: (err: unknown) => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
          }
        },
        onclose: () => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        },
      },
    });
  } catch (err) {
    const formatted = formatApiError(err);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ error: formatted.message }));
      clientWs.close();
    }
    return;
  }

  clientWs.on("message", (data) => {
    if (!session) return;
    try {
      const parsed = JSON.parse(data.toString());
      if (parsed.audio) {
        session.sendRealtimeInput({
          audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
        });
      }
    } catch {
      // Ignore malformed frame
    }
  });

  clientWs.on("close", () => {
    try {
      session?.close?.();
    } catch {
      // Ignore close error
    }
  });
});

async function start() {
  if (!IS_PROD) {
    process.env.DISABLE_HMR = "true";
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });
    // Vite 8 injects a port-24678 WS client in middlewareMode even when hmr/ws are false.
    // Serve a no-op HMR client stub matching Vite's exact exports (keeping CSS injection intact)
    // so the proxied preview never throws "WebSocket closed without opened."
    app.get("/@vite/client", (_req, res) => {
      res.type("application/javascript").send(`
        export class ErrorOverlay extends HTMLElement {}
        export function createHotContext() {
          return {
            data: {},
            accept() {},
            acceptExports() {},
            dispose() {},
            prune() {},
            invalidate() {},
            on() {},
            off() {},
            send() {},
          };
        }
        export function updateStyle(id, content) {
          let el = document.querySelector('style[data-vite-dev-id="' + CSS.escape(id) + '"]');
          if (!el) {
            el = document.createElement('style');
            el.setAttribute('data-vite-dev-id', id);
            el.setAttribute('type', 'text/css');
            document.head.appendChild(el);
          }
          el.textContent = content;
        }
        export function removeStyle(id) {
          const el = document.querySelector('style[data-vite-dev-id="' + CSS.escape(id) + '"]');
          if (el) el.remove();
        }
        export function injectQuery(url) { return url; }
      `);
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`MFS98 server listening on http://localhost:${PORT}`);
  });
}

start();

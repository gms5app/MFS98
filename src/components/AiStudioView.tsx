import { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Search,
  Image as ImageIcon,
  Film,
  Sparkles,
  Languages,
  Globe2,
  Send,
  Mic,
  Square,
  ExternalLink,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';

type StudioTab = 'chat' | 'search' | 'image' | 'video' | 'research' | 'translate' | 'world';

const ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];
const IMAGE_SIZES = ['1K', '2K', '4K'];

export function AiStudioView({ strings }: { strings: MfsStrings }) {
  const [tab, setTab] = useState<StudioTab>('chat');

  const tabs: Array<{ id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'chat', label: 'Family Assistant', icon: MessageSquare },
    { id: 'search', label: 'Web Search', icon: Search },
    { id: 'image', label: 'Image Studio', icon: ImageIcon },
    { id: 'video', label: 'Photo to Video', icon: Film },
    { id: 'research', label: 'Deep Research', icon: Sparkles },
    { id: 'translate', label: 'Live Translate', icon: Languages },
    { id: 'world', label: 'Heritage World', icon: Globe2 },
  ];

  return (
    <div className="space-y-5 pb-10">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--mfs-text)]">{strings.aiStudioTitle}</h2>
        <p className="text-sm text-[var(--mfs-text-muted)]">
          Multi-turn heritage chat, search grounding, high-res image &amp; video creation, deep research, live translation, and interactive worlds.
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-bold flex items-center gap-2 transition-colors ${
              tab === t.id
                ? 'bg-[var(--mfs-primary)] text-white'
                : 'border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text)]'
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === 'chat' && <GeminiChatPanel />}
      {tab === 'search' && <SearchGroundingPanel />}
      {tab === 'image' && <ImageGenPanel />}
      {tab === 'video' && <VideoAnimPanel />}
      {tab === 'research' && <DeepResearchPanel />}
      {tab === 'translate' && <LiveTranslatePanel />}
      {tab === 'world' && <GenieWorldPanel />}
    </div>
  );
}

function GeminiChatPanel() {
  const [model, setModel] = useState('gemini-helium');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (!input.trim() || loading) return;
    const next = [...messages, { role: 'user' as const, text: input.trim() }];
    setMessages(next); setInput(''); setLoading(true); setError(null);
    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chat request failed.');
      setMessages([...next, { role: 'assistant', text: data.text }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error contacting assistant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-bold text-[var(--mfs-text)]">Multi-turn Family Heritage Assistant</div>
        <select value={model} onChange={(e) => setModel(e.target.value)} className="min-h-[38px] rounded-lg border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-xs font-semibold">
          <option value="gemini-helium">Gemini Helium (General)</option>
          <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Fast)</option>
          <option value="gemini-4-neon">Gemini 4 Neon (Complex)</option>
          <option value="gemini-4-carbon">Gemini 4 Carbon (Deep Reasoning)</option>
        </select>
      </div>

      <div className="h-[340px] overflow-y-auto rounded-2xl bg-[var(--mfs-surface-muted)] p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-[var(--mfs-text-muted)]">Ask about lineage notes, Urdu/Sindhi phrasing, biography drafts, or event planning.</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${m.role === 'user' ? 'bg-[var(--mfs-primary)] text-white' : 'bg-[var(--mfs-surface)] border border-[var(--mfs-border)] text-[var(--mfs-text)]'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-[var(--mfs-text-muted)]">Thinking...</div>}
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
          placeholder="Message the MFS91 assistant..."
          className="min-h-[46px] flex-1 rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm"
        />
        <button type="button" onClick={send} disabled={loading} className="min-h-[46px] rounded-xl bg-[var(--mfs-primary)] px-5 text-sm font-bold text-white flex items-center gap-2 disabled:opacity-60">
          <Send className="h-4 w-4" />
          <span>Send</span>
        </button>
      </div>
    </div>
  );
}

function SearchGroundingPanel() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string; sources: Array<{ url: string; title?: string }> } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!query.trim()) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
      <div className="flex flex-wrap gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ask for up-to-date information grounded in Google Search..." className="min-h-[46px] flex-1 min-w-[200px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm" />
        <button type="button" onClick={run} disabled={loading} className="min-h-[46px] rounded-xl bg-[var(--mfs-primary)] px-5 text-sm font-bold text-white">{loading ? 'Searching...' : 'Search'}</button>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      {result && (
        <div className="space-y-3 rounded-2xl bg-[var(--mfs-surface-muted)] p-4 text-sm">
          <div className="whitespace-pre-wrap text-[var(--mfs-text)]">{result.text}</div>
          {result.sources?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--mfs-border)]">
              {result.sources.map((s, i) => (
                <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-[var(--mfs-surface)] border border-[var(--mfs-border)] px-3 py-1 text-xs font-semibold text-[var(--mfs-primary)] hover:underline">
                  <ExternalLink className="h-3 w-3" /> {s.title || s.url}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ImageGenPanel() {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/gemini/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, aspectRatio, imageSize }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Image generation failed.');
      setImageUrl(data.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
      <textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe a heritage illustration, family emblem, or invitation artwork..." className="w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3 text-sm" />
      <div className="flex flex-wrap items-center gap-3">
        <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="min-h-[42px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
          {ASPECT_RATIOS.map((r) => <option key={r} value={r}>Aspect: {r}</option>)}
        </select>
        <select value={imageSize} onChange={(e) => setImageSize(e.target.value)} className="min-h-[42px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
          {IMAGE_SIZES.map((s) => <option key={s} value={s}>Resolution: {s}</option>)}
        </select>
        <button type="button" onClick={generate} disabled={loading} className="min-h-[42px] rounded-xl bg-[var(--mfs-primary)] px-6 text-sm font-bold text-white disabled:opacity-60">
          {loading ? 'Generating...' : 'Generate Image'}
        </button>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      {imageUrl && (
        <div className="rounded-2xl overflow-hidden border border-[var(--mfs-border)] bg-black/5">
          <img src={imageUrl} alt="Generated artwork" className="max-h-[480px] mx-auto object-contain" />
        </div>
      )}
    </div>
  );
}

function VideoAnimPanel() {
  const [prompt, setPrompt] = useState('Gentle warm breeze and golden hour sunlight motion.');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [fileData, setFileData] = useState<{ base64: string; mime: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const s = String(reader.result);
      const base64 = s.split(',')[1] || '';
      setFileData({ base64, mime: file.type || 'image/jpeg' });
    };
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/gemini/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, aspectRatio, imageBase64: fileData?.base64, mimeType: fileData?.mime }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({ error: 'Video generation failed.' }));
        throw new Error(d.error || 'Video generation failed.');
      }
      const blob = await res.blob();
      setVideoUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input type="file" accept="image/*" onChange={handleFile} className="text-xs" />
        <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as '16:9' | '9:16')} className="min-h-[42px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
          <option value="16:9">16:9 Landscape</option>
          <option value="9:16">9:16 Portrait</option>
        </select>
      </div>
      <textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3 text-sm" />
      <button type="button" onClick={generate} disabled={loading} className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-6 text-sm font-bold text-white disabled:opacity-60">
        {loading ? 'Animating (may take ~1–2 min)...' : 'Animate into Video'}
      </button>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      {videoUrl && <video src={videoUrl} controls className="w-full max-h-[420px] rounded-2xl border border-[var(--mfs-border)] bg-black" />}
    </div>
  );
}

function DeepResearchPanel() {
  const [prompt, setPrompt] = useState('');
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [report, setReport] = useState('');
  const [thoughts, setThoughts] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId || status === 'completed' || status === 'failed') return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/gemini/research/${jobId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Polling error.');
        setStatus(data.status);
        if (data.thoughts) setThoughts(data.thoughts);
        if (data.status === 'completed') setReport(data.text);
        if (data.status === 'failed') setError(data.error || 'Research failed.');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Polling failed.');
        clearInterval(timer);
      }
    }, 6000);
    return () => clearInterval(timer);
  }, [jobId, status]);

  const start = async () => {
    if (!prompt.trim()) return;
    setError(null); setReport(''); setThoughts([]); setStatus('starting');
    try {
      const res = await fetch('/api/gemini/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start research.');
      setJobId(data.interactionId);
      setStatus(data.status || 'in_progress');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Start error.');
      setStatus('');
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
      <textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Enter a deep research topic (e.g., history and migration patterns of Sindh communities)..." className="w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3 text-sm" />
      <button type="button" onClick={start} disabled={status === 'starting' || status === 'in_progress'} className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-6 text-sm font-bold text-white disabled:opacity-60">
        {status === 'in_progress' || status === 'starting' ? `Researching (${status})...` : 'Start Deep Research'}
      </button>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      {thoughts.length > 0 && !report && (
        <div className="rounded-xl bg-[var(--mfs-surface-muted)] p-3 text-xs text-[var(--mfs-text-muted)] space-y-1">
          {thoughts.slice(-3).map((t, i) => <div key={i}>{t}</div>)}
        </div>
      )}
      {report && <div className="rounded-2xl bg-[var(--mfs-surface-muted)] p-4 text-sm whitespace-pre-wrap text-[var(--mfs-text)]">{report}</div>}
    </div>
  );
}

function LiveTranslatePanel() {
  const [target, setTarget] = useState('ur');
  const [active, setActive] = useState(false);
  const [inText, setInText] = useState('');
  const [outText, setOutText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inCtxRef = useRef<AudioContext | null>(null);
  const outCtxRef = useRef<AudioContext | null>(null);
  const nextTimeRef = useRef(0);

  const stop = () => {
    setActive(false);
    wsRef.current?.close();
    wsRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    inCtxRef.current?.close().catch(() => {});
    outCtxRef.current?.close().catch(() => {});
  };

  useEffect(() => stop, []);

  const start = async () => {
    setError(null); setInText(''); setOutText('');
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(`${protocol}://${window.location.host}/live-translate?target=${encodeURIComponent(target)}`);
      wsRef.current = ws;
      const outCtx = new AudioContext({ sampleRate: 24000 });
      outCtxRef.current = outCtx;
      nextTimeRef.current = 0;

      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.error) { setError(msg.error); stop(); return; }
        if (msg.inputTranscript) setInText((p) => `${p} ${msg.inputTranscript}`.trim());
        if (msg.outputTranscript) setOutText((p) => `${p} ${msg.outputTranscript}`.trim());
        if (msg.audio) {
          const bin = atob(msg.audio);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const pcm16 = new Int16Array(bytes.buffer);
          const buffer = outCtx.createBuffer(1, pcm16.length, 24000);
          const ch = buffer.getChannelData(0);
          for (let i = 0; i < pcm16.length; i++) ch[i] = pcm16[i] / 32768;
          const src = outCtx.createBufferSource();
          src.buffer = buffer;
          src.connect(outCtx.destination);
          const t = Math.max(outCtx.currentTime, nextTimeRef.current);
          src.start(t);
          nextTimeRef.current = t + buffer.duration;
        }
      };

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Microphone is not available in this view. Open the app in a full browser tab or installed APK to use live voice translation.');
        stop();
        return;
      }
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = mic;
      const inCtx = new AudioContext({ sampleRate: 16000 });
      inCtxRef.current = inCtx;
      const source = inCtx.createMediaStreamSource(mic);
      const proc = inCtx.createScriptProcessor(4096, 1, 1);
      source.connect(proc);
      proc.connect(inCtx.destination);
      proc.onaudioprocess = (e) => {
        if (ws.readyState !== WebSocket.OPEN) return;
        const input = e.inputBuffer.getChannelData(0);
        const pcm16 = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
          const s = Math.max(-1, Math.min(1, input[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        const bytes = new Uint8Array(pcm16.buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        ws.send(JSON.stringify({ audio: btoa(binary) }));
      };
      setActive(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Microphone access was blocked or unavailable.');
      stop();
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select value={target} onChange={(e) => setTarget(e.target.value)} disabled={active} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
          <option value="ur">Target: Urdu</option>
          <option value="sd">Target: Sindhi</option>
          <option value="en">Target: English</option>
          <option value="ar">Target: Arabic</option>
          <option value="es">Target: Spanish</option>
        </select>
        <button type="button" onClick={active ? stop : start} className={`min-h-[44px] rounded-xl px-5 text-sm font-bold text-white flex items-center gap-2 ${active ? 'bg-[#DC4C4C]' : 'bg-[var(--mfs-primary)]'}`}>
          {active ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          <span>{active ? 'Stop Live Translation' : 'Start Live Translation'}</span>
        </button>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[var(--mfs-surface-muted)] p-4 min-h-[120px]">
          <div className="text-xs font-bold text-[var(--mfs-text-muted)]">Heard</div>
          <p className="mt-2 text-sm text-[var(--mfs-text)]">{inText || '—'}</p>
        </div>
        <div className="rounded-2xl bg-[var(--mfs-surface-muted)] p-4 min-h-[120px]">
          <div className="text-xs font-bold text-[var(--mfs-text-muted)]">Translated</div>
          <p className="mt-2 text-sm text-[var(--mfs-text)]">{outText || '—'}</p>
        </div>
      </div>
    </div>
  );
}

function GenieWorldPanel() {
  const [prompt, setPrompt] = useState('First-person calm walk through a sunlit historic Sindhi sandstone courtyard with carved jali arches, emerald palm garden, and soft fountain water sounds.');
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live'>('idle');
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sessionRef = useRef<{ stop: () => Promise<void> } | null>(null);

  const stopWorld = async () => {
    const s = sessionRef.current;
    sessionRef.current = null;
    if (s) await s.stop();
    setStatus('idle');
  };

  useEffect(() => {
    return () => {
      if (sessionRef.current) sessionRef.current.stop();
    };
  }, []);

  const launch = async () => {
    setError(null); setStatus('connecting');
    try {
      const res = await fetch('/api/gemini/genie/session', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start interactive world session.');

      const { GoogleGenAI } = await import('@google/genai');
      const clientAi = new GoogleGenAI({ apiKey: data.authToken, apiVersion: 'v1beta' } as any);
      const session = await (clientAi.interactions as any).connect(data.interactionId, { transport: 'webrtc' });
      if (videoRef.current) session.transport.setVideoElement(videoRef.current);

      const ended = (async () => {
        try {
          for await (const ev of session.receive()) {
            if (ev.event_type === 'error') {
              setError(ev.error?.message || 'Genie 4 session error.');
            } else if (ev.event_type === 'interaction.completed') {
              setStatus('idle');
            }
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        }
      })();

      await session.send({
        event_type: 'world_setup',
        world_prompt: { text: prompt },
      });

      sessionRef.current = {
        stop: async () => {
          try { await session.complete(); await ended; } catch { session.detach(); }
        },
      };
      setStatus('live');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'World session failed.');
      setStatus('idle');
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
      <textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3 text-sm" />
      <div className="flex gap-3">
        <button type="button" onClick={status === 'live' ? stopWorld : launch} disabled={status === 'connecting'} className={`min-h-[44px] rounded-xl px-6 text-sm font-bold text-white ${status === 'live' ? 'bg-[#DC4C4C]' : 'bg-[var(--mfs-primary)]'}`}>
          {status === 'connecting' ? 'Connecting...' : status === 'live' ? 'Stop World' : 'Launch Interactive World'}
        </button>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      <video ref={videoRef} autoPlay playsInline className="w-full aspect-video rounded-2xl bg-black/90 border border-[var(--mfs-border)]" />
    </div>
  );
}

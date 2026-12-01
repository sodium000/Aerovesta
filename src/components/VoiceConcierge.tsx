import { Mic, MicOff, PhoneCall, PhoneOff, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

interface TranscriptEntry {
  id: string;
  speaker: 'user' | 'advisor';
  text: string;
}

const STARTER_PROMPTS = [
  'Compare Malaysia and Thailand 7-day packages',
  'What documents do I need for a Singapore e-Visa?',
  'Where is your Dhaka office located?',
];

function float32ToPcm16Base64(float32Data: Float32Array): { base64: string; rms: number } {
  const len = float32Data.length;
  const pcm16 = new Int16Array(len);
  let sumSquares = 0;

  for (let i = 0; i < len; i++) {
    const sample = Math.max(-1, Math.min(1, float32Data[i]));
    sumSquares += sample * sample;
    pcm16[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }

  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }

  return {
    base64: btoa(binary),
    rms: Math.sqrt(sumSquares / len),
  };
}

function base64Pcm24ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

export default function VoiceConcierge() {
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isAdvisorSpeaking, setIsAdvisorSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activePlaybackNodesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const isMutedRef = useRef<boolean>(false);
  const statusRef = useRef<ConnectionStatus>('idle');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (transcripts.length > 0) {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [transcripts]);

  const stopPlaybackQueue = useCallback(() => {
    activePlaybackNodesRef.current.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Already stopped
      }
    });
    activePlaybackNodesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setIsAdvisorSpeaking(false);
  }, []);

  const teardownSession = useCallback(() => {
    stopPlaybackQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      sourceNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      void inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      void outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore close error
      }
      wsRef.current = null;
    }

    setMicLevel(0);
    setIsAdvisorSpeaking(false);
  }, [stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      teardownSession();
    };
  }, [teardownSession]);

  const scheduleAudioChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const pcmFloat = base64Pcm24ToFloat32(base64Audio);
    const buffer = ctx.createBuffer(1, pcmFloat.length, 24000);
    buffer.copyToChannel(new Float32Array(pcmFloat), 0);

    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(ctx.destination);

    const startAt = Math.max(ctx.currentTime + 0.02, nextStartTimeRef.current);
    node.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activePlaybackNodesRef.current.add(node);
    setIsAdvisorSpeaking(true);

    node.onended = () => {
      activePlaybackNodesRef.current.delete(node);
      if (activePlaybackNodesRef.current.size === 0) {
        setIsAdvisorSpeaking(false);
      }
    };
  }, []);

  const appendTranscript = useCallback((speaker: 'user' | 'advisor', chunk: string) => {
    const clean = chunk;
    if (!clean) return;
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: `${last.text}${clean}`,
        };
        return updated;
      }
      return [
        ...prev.slice(-18),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          speaker,
          text: clean,
        },
      ];
    });
  }, []);

  const startVoiceCall = async () => {
    if (statusRef.current === 'connecting' || statusRef.current === 'connected') return;

    setErrorMessage(null);
    setStatus('connecting');
    setIsMuted(false);
    isMutedRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === 'ready') {
            setStatus('connected');
          } else if (msg.type === 'audio' && msg.data) {
            scheduleAudioChunk(msg.data);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendTranscript('user', msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendTranscript('advisor', msg.text);
          } else if (msg.type === 'interrupted') {
            stopPlaybackQueue();
          } else if (msg.type === 'error') {
            setErrorMessage(msg.message || 'Voice desk connection interrupted.');
            setStatus('error');
            teardownSession();
          } else if (msg.type === 'closed') {
            setStatus('idle');
            teardownSession();
          }
        } catch {
          // Ignore malformed frames
        }
      };

      ws.onerror = () => {
        setErrorMessage('Unable to reach the live voice server.');
        setStatus('error');
        teardownSession();
      };

      ws.onclose = () => {
        if (statusRef.current === 'connecting') {
          setErrorMessage('Voice connection closed before handshake completed.');
          setStatus('error');
        } else if (statusRef.current === 'connected') {
          setStatus('idle');
        }
        teardownSession();
      };

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        sourceNodeRef.current = source;
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (
            !wsRef.current ||
            wsRef.current.readyState !== WebSocket.OPEN ||
            statusRef.current !== 'connected'
          ) {
            return;
          }

          if (isMutedRef.current) {
            setMicLevel(0);
            return;
          }

          const inputData = e.inputBuffer.getChannelData(0);
          const { base64, rms } = float32ToPcm16Base64(inputData);
          setMicLevel(Math.min(1, rms * 8));

          wsRef.current.send(
            JSON.stringify({
              type: 'audio',
              data: base64,
            })
          );
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };
    } catch (err) {
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow microphone access to speak with an advisor.'
          : err instanceof Error
            ? err.message
            : 'Unable to initialize audio hardware.';
      setErrorMessage(message);
      setStatus('error');
      teardownSession();
    }
  };

  const endVoiceCall = () => {
    setStatus('idle');
    teardownSession();
  };

  const sendStarterPrompt = (promptText: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    appendTranscript('user', `${promptText} `);
    wsRef.current.send(
      JSON.stringify({
        type: 'text',
        text: promptText,
      })
    );
  };

  const levelBars = Array.from({ length: 12 }, (_, idx) => {
    const threshold = (idx + 1) / 12;
    const active = status === 'connected' && !isMuted && micLevel >= threshold * 0.65;
    return active;
  });

  return (
    <div className="rounded-2xl border border-white/15 bg-[#08152b] p-6 text-white sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
            Real-Time Voice Concierge
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-white">
            Speak Live with AeroVista Voice Desk
          </h3>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-300">
            Ask in English or Bengali about flight corridors departing Dhaka, visa checklists, package pricing, or hotel transfers in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {status === 'connected' && (
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors cursor-pointer ${
                isMuted
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                  : 'border-white/20 bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{isMuted ? 'Unmute Mic' : 'Mute Mic'}</span>
            </button>
          )}

          {status === 'connected' || status === 'connecting' ? (
            <button
              type="button"
              onClick={endVoiceCall}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-red-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-red-500 cursor-pointer"
            >
              <PhoneOff className="h-4 w-4" />
              <span>{status === 'connecting' ? 'Cancel' : 'End Call'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void startVoiceCall()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 cursor-pointer"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Start Voice Call</span>
            </button>
          )}
        </div>
      </div>

      {/* Audio Activity Meter & Live State Readout */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0d1f3f] px-4 py-3">
        <div className="flex items-center gap-3 text-xs font-medium text-slate-200">
          {isAdvisorSpeaking ? (
            <>
              <Volume2 className="h-4 w-4 text-amber-300" />
              <span className="text-amber-200">Advisor speaking...</span>
            </>
          ) : status === 'connected' ? (
            <>
              <Mic className="h-4 w-4 text-emerald-400" />
              <span>{isMuted ? 'Microphone muted' : 'Listening — speak naturally'}</span>
            </>
          ) : status === 'connecting' ? (
            <span>Connecting 16kHz voice channel...</span>
          ) : (
            <span className="text-slate-300">Ready to start real-time voice consultation</span>
          )}
        </div>

        {/* Real RMS Input Meter */}
        <div className="flex h-5 items-end gap-1" aria-hidden="true">
          {levelBars.map((active, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-sm transition-all duration-75 ${
                active ? 'bg-amber-300' : 'bg-white/15'
              }`}
              style={{ height: `${35 + ((i % 4) + 1) * 16}%` }}
            />
          ))}
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-400/40 bg-red-950/60 px-4 py-3 text-xs font-medium text-red-200"
        >
          {errorMessage}
        </div>
      )}

      {/* Quick Conversation Starters when connected */}
      {status === 'connected' && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-slate-400">Try asking:</span>
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendStarterPrompt(prompt)}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-300/50 hover:text-white cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Live Bilingual Transcript */}
      <div className="mt-5 rounded-xl border border-white/10 bg-[#061022] p-4">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          <span>Live Call Transcript</span>
          {transcripts.length > 0 && (
            <button
              type="button"
              onClick={() => setTranscripts([])}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="mt-3 max-h-44 space-y-2.5 overflow-y-auto pr-1 text-xs">
          {transcripts.length === 0 ? (
            <p className="text-slate-400">
              Your spoken questions and the advisor’s audio replies will transcribe here live during the call.
            </p>
          ) : (
            transcripts.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-lg px-3 py-2 leading-relaxed ${
                  entry.speaker === 'user'
                    ? 'bg-blue-950/70 text-blue-100'
                    : 'bg-slate-900/90 text-slate-100'
                }`}
              >
                <span className="mr-2 font-mono text-[10px] font-bold uppercase text-amber-300">
                  {entry.speaker === 'user' ? 'You' : 'AeroVista'}:
                </span>
                <span>{entry.text}</span>
              </div>
            ))
          )}
          <div ref={transcriptEndRef} />
        </div>
      </div>
    </div>
  );
}

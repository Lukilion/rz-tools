'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Lock,
  Mic,
  MicOff,
  Square,
  Volume2,
} from 'lucide-react';
import { triggerDownload } from '@/lib/siteConfig';

type StudioMode = 'tts' | 'stt';

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const DICTATION_LANGS = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'ur-PK', label: 'Urdu (Pakistan)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'ar-SA', label: 'Arabic' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
  { code: 'tr-TR', label: 'Turkish' },
];

export function SpeechTextStudioTool() {
  const [mode, setMode] = useState<StudioMode>('tts');

  // TTS state
  const [ttsText, setTtsText] = useState(
    'Welcome to Reliablz Tools. Everything runs privately inside your browser with zero file uploads.'
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  // STT state
  const [sttLang, setSttLang] = useState('en-US');
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [sttError, setSttError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        setVoices(list);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleSpeak = () => {
    setTtsError(null);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTtsError('Text-to-Speech is not supported in this browser.');
      return;
    }
    if (!ttsText.trim()) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(ttsText.trim());
    utterance.rate = rate;
    utterance.pitch = pitch;

    const chosen = voices.find((v) => v.voiceURI === selectedVoiceUri);
    if (chosen) utterance.voice = chosen;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setTtsError('Voice playback was interrupted.');
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeak = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const startDictation = () => {
    setSttError(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSttError(
        'Live Speech-to-Text requires Chrome, Edge, or Safari with Web Speech API support.'
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = sttLang;

      rec.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          if (item.isFinal) {
            finalChunk += item[0].transcript + ' ';
          } else {
            interimChunk += item[0].transcript;
          }
        }
        if (finalChunk) {
          setTranscript((prev) => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()));
        }
        setInterimText(interimChunk);
      };

      rec.onerror = (ev) => {
        setSttError(`Microphone dictation error: ${ev.error}`);
        setListening(false);
      };

      rec.onend = () => {
        setListening(false);
        setInterimText('');
      };

      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch (err) {
      setSttError(err instanceof Error ? err.message : 'Unable to start microphone dictation.');
    }
  };

  const stopDictation = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setInterimText('');
  };

  const copyTranscript = async () => {
    if (!transcript.trim()) return;
    await navigator.clipboard.writeText(transcript.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadTranscript = () => {
    if (!transcript.trim()) return;
    const blob = new Blob([transcript.trim()], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, 'reliablz-transcript.txt');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            stopDictation();
            setMode('tts');
          }}
          className={mode === 'tts' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          Text-to-Speech (Read Aloud)
        </button>
        <button
          type="button"
          onClick={() => {
            handleStopSpeak();
            setMode('stt');
          }}
          className={mode === 'stt' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <Mic className="h-3.5 w-3.5" aria-hidden="true" />
          Speech-to-Text (Dictation)
        </button>
      </div>

      {mode === 'tts' ? (
        <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div>
            <label htmlFor="tts-input" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Text to Read Aloud
            </label>
            <textarea
              id="tts-input"
              rows={5}
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
              placeholder="Paste or type any article, script, or notes to listen..."
              className="rz-input mt-1.5"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="tts-voice" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                System Voice
              </label>
              <select
                id="tts-voice"
                value={selectedVoiceUri}
                onChange={(e) => setSelectedVoiceUri(e.target.value)}
                className="rz-input mt-1.5 text-xs"
              >
                <option value="" className="bg-white dark:bg-[#1A1B1E]">Default Browser Voice</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI} className="bg-white dark:bg-[#1A1B1E]">
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                <label htmlFor="tts-rate">Speed</label>
                <span className="tabular-nums text-[#18191B] dark:text-white">{rate.toFixed(1)}×</span>
              </div>
              <input
                id="tts-rate"
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="mt-3 w-full accent-white"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                <label htmlFor="tts-pitch">Pitch</label>
                <span className="tabular-nums text-[#18191B] dark:text-white">{pitch.toFixed(1)}</span>
              </div>
              <input
                id="tts-pitch"
                type="range"
                min={0.5}
                max={1.8}
                step={0.1}
                value={pitch}
                onChange={(e) => setPitch(Number(e.target.value))}
                className="mt-3 w-full accent-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSpeak}
              disabled={!ttsText.trim()}
              className="btn-primary"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {speaking ? 'Restart Speech' : 'Speak Text'}
            </button>
            <button
              type="button"
              onClick={handleStopSpeak}
              disabled={!speaking}
              className="btn-secondary"
            >
              <Square className="h-4 w-4" aria-hidden="true" />
              Stop
            </button>
          </div>

          {ttsError && (
            <p role="alert" className="text-xs text-amber-900 dark:text-amber-200">
              {ttsError}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-[200px]">
              <label htmlFor="stt-lang" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Spoken Language
              </label>
              <select
                id="stt-lang"
                value={sttLang}
                onChange={(e) => setSttLang(e.target.value)}
                disabled={listening}
                className="rz-input mt-1.5 text-sm"
              >
                {DICTATION_LANGS.map((l) => (
                  <option key={l.code} value={l.code} className="bg-white dark:bg-[#1A1B1E]">
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {listening ? (
              <button type="button" onClick={stopDictation} className="btn-secondary">
                <MicOff className="h-4 w-4" aria-hidden="true" />
                Stop Listening
              </button>
            ) : (
              <button type="button" onClick={startDictation} className="btn-primary">
                <Mic className="h-4 w-4" aria-hidden="true" />
                Start Dictation
              </button>
            )}
          </div>

          <div>
            <label htmlFor="stt-output" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Live Transcript {listening && '· Listening...'}
            </label>
            <textarea
              id="stt-output"
              rows={7}
              value={interimText ? `${transcript} ${interimText}`.trim() : transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Click Start Dictation and speak into your microphone — your words appear here in real time..."
              className="rz-input mt-1.5 leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyTranscript}
              disabled={!transcript.trim()}
              className="btn-secondary !px-3.5 !py-2 !text-xs"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy Transcript'}
            </button>
            <button
              type="button"
              onClick={downloadTranscript}
              disabled={!transcript.trim()}
              className="btn-primary !px-3.5 !py-2 !text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .TXT
            </button>
            <button
              type="button"
              onClick={() => setTranscript('')}
              disabled={!transcript.trim()}
              className="btn-secondary !px-3.5 !py-2 !text-xs"
            >
              Clear
            </button>
          </div>

          {sttError && (
            <p role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-100">
              {sttError}
            </p>
          )}
        </div>
      )}

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">
        <Lock className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
        Powered by your browser&apos;s native Web Speech API — zero third-party voice accounts or subscriptions required.
      </p>
    </div>
  );
}

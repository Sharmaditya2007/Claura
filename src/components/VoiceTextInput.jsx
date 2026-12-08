import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, RotateCcw, AlertCircle } from 'lucide-react';

const SPEECH_LOCALES = [
  { code: 'en-US', label: 'US' },
  { code: 'en-IN', label: 'IN' },
  { code: 'en-GB', label: 'UK' },
];

/**
 * Reusable voice + editable text input for all Clario exercises.
 * Separates speech-to-text transcription from AI evaluation so users can
 * always review/edit their transcript before submitting.
 */
export default function VoiceTextInput({
  value,
  onChange,
  placeholder = 'Speak using the mic or type your response here...',
  rows = 3,
  disabled = false,
}) {
  const [speechLang, setSpeechLang] = useState('en-US');
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const recognitionRef = useRef(null);
  const userStoppedRef = useRef(false);
  const interimRef = useRef('');
  const valueRef = useRef(value);
  valueRef.current = value;

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const flushInterim = () => {
    const pending = interimRef.current.trim();
    if (pending) {
      const next = [valueRef.current.trim(), pending].filter(Boolean).join(' ');
      onChange(next);
      interimRef.current = '';
      setInterimText('');
    }
  };

  useEffect(() => {
    return () => {
      userStoppedRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const startRecording = () => {
    setErrorMsg('');
    interimRef.current = '';
    setInterimText('');
    userStoppedRef.current = false;

    if (!SpeechRecognition) {
      setErrorMsg('Voice input is not supported in this browser. Please type your response below.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = speechLang;
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += `${text} `;
        } else {
          interimChunk += text;
        }
      }
      if (finalChunk.trim()) {
        const next = [valueRef.current.trim(), finalChunk.trim()].filter(Boolean).join(' ');
        onChange(next);
      }
      interimRef.current = interimChunk;
      setInterimText(interimChunk);
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        setErrorMsg('No speech detected yet — speak closer to your mic or type below.');
        return;
      }
      userStoppedRef.current = true;
      setErrorMsg(
        event.error === 'not-allowed'
          ? 'Microphone permission denied. Please allow mic access or type manually.'
          : `Speech recognition error (${event.error}). You can type manually below.`
      );
      setIsRecording(false);
    };

    recognition.onend = () => {
      flushInterim();
      if (!userStoppedRef.current) {
        try {
          recognition.start();
          return;
        } catch {
          // stop cleanly
        }
      }
      setIsRecording(false);
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('Could not start microphone. Please type your response below.');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    userStoppedRef.current = true;
    flushInterim();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
  };

  const displayValue = [value.trim(), interimText.trim()].filter(Boolean).join(' ');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        {!isRecording ? (
          <button
            type="button"
            disabled={disabled}
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-medium border border-white/15 transition cursor-pointer disabled:opacity-50"
          >
            <Mic className="w-3.5 h-3.5" />
            Voice Input
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-black text-xs font-medium transition cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Stop Mic
          </button>
        )}

        <select
          value={speechLang}
          onChange={(e) => setSpeechLang(e.target.value)}
          disabled={isRecording || disabled}
          aria-label="Speech accent"
          className="px-2.5 py-2 rounded-xl bg-[#111111] border border-zinc-800 text-xs text-zinc-300 focus:outline-none cursor-pointer"
        >
          {SPEECH_LOCALES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>

        {value && !isRecording && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs text-zinc-400 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Clear
          </button>
        )}

        {isRecording && (
          <span className="inline-flex items-center gap-1.5 text-xs text-white ml-auto">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            Listening...
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-[#111111] border border-zinc-700 text-xs text-zinc-300">
          <AlertCircle className="w-3.5 h-3.5 text-white shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <textarea
        rows={rows}
        disabled={disabled}
        value={displayValue}
        onChange={(e) => {
          interimRef.current = '';
          setInterimText('');
          onChange(e.target.value);
        }}
        placeholder={placeholder}
        className="w-full rounded-2xl bg-[#111111] border border-zinc-800 focus:border-white/50 focus:outline-none p-4 text-sm text-white placeholder-zinc-500 resize-y"
      />
    </div>
  );
}

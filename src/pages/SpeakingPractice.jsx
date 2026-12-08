import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  Mic,
  Square,
  RotateCcw,
  Play,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import { SPEAKING_PROMPTS } from '../data/lessons';
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';

const SPEECH_LOCALES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-GB', label: 'English (UK)' },
];

export default function SpeakingPractice({ onSubmitTranscript }) {
  const [selectedPrompt, setSelectedPrompt] = useState(SPEAKING_PROMPTS[0]);
  const [speechLang, setSpeechLang] = useState('en-US');
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  const [isSpeakingPrompt, setIsSpeakingPrompt] = useState(false);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const userStoppedRef = useRef(false);
  const interimRef = useRef('');

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const flushInterimToTranscript = () => {
    const pending = interimRef.current.trim();
    if (pending) {
      setTranscript((prev) => [prev.trim(), pending].filter(Boolean).join(' '));
      interimRef.current = '';
      setInterimText('');
    }
  };

  const stopMediaRecorder = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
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
      stopMediaRecorder();
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [audioUrl]);

  const handleReadPrompt = () => {
    if (!('speechSynthesis' in window)) {
      setErrorMsg('Text-to-speech is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(selectedPrompt.prompt);
    utterance.lang = speechLang;
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeakingPrompt(true);
    utterance.onend = () => setIsSpeakingPrompt(false);
    utterance.onerror = () => setIsSpeakingPrompt(false);
    window.speechSynthesis.speak(utterance);
  };

  const startRecording = async () => {
    setErrorMsg('');
    interimRef.current = '';
    setInterimText('');
    userStoppedRef.current = false;

    if (!SpeechRecognition) {
      setErrorMsg(
        'Speech Recognition is not supported in this browser (try Chrome or Edge). You can type your response manually below.'
      );
      return;
    }

    // Start Web Speech Recognition first so mic capture is prioritized
    const recognition = new SpeechRecognition();
    recognition.lang = speechLang;
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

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
        setTranscript((prev) =>
          [prev.trim(), finalChunk.trim()].filter(Boolean).join(' ')
        );
      }
      interimRef.current = interimChunk;
      setInterimText(interimChunk);
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        // Keep listening if user hasn't stopped; just show a gentle hint
        setErrorMsg('No speech detected yet — please speak closer to your microphone.');
        return;
      }
      userStoppedRef.current = true;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setErrorMsg('Microphone permission was denied. Please allow mic access or type manually.');
      } else if (event.error === 'audio-capture') {
        setErrorMsg('No microphone was found. Please check your audio input device or type manually.');
      } else {
        setErrorMsg(`Speech recognition error (${event.error}). You can retry or edit manually.`);
      }
      stopRecording();
    };

    recognition.onend = () => {
      flushInterimToTranscript();
      if (!userStoppedRef.current) {
        // Automatically resume if browser ended recognition on a brief pause
        try {
          recognition.start();
          return;
        } catch {
          // fall through to clean stop
        }
      }
      stopMediaRecorder();
      setIsRecording(false);
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch {
      setErrorMsg(
        'Could not start speech recognition. Please refresh or enter your response manually below.'
      );
      setIsRecording(false);
      return;
    }

    // Optionally capture audio for replay without blocking SpeechRecognition
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        audioChunksRef.current = [];
        const mimeType =
          typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : undefined;
        const mediaRecorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const blob = new Blob(audioChunksRef.current, {
              type: mimeType || 'audio/webm',
            });
            if (audioUrl) URL.revokeObjectURL(audioUrl);
            setAudioUrl(URL.createObjectURL(blob));
          }
        };

        mediaRecorder.start();
      }
    } catch {
      // Replay audio unavailable, but SpeechRecognition continues working
    }
  };

  const stopRecording = () => {
    userStoppedRef.current = true;
    flushInterimToTranscript();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    stopMediaRecorder();
    setIsRecording(false);
  };

  const handleRetry = () => {
    stopRecording();
    setTranscript('');
    interimRef.current = '';
    setInterimText('');
    setErrorMsg('');
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  };

  const handleSubmit = () => {
    flushInterimToTranscript();
    const cleaned = [transcript.trim(), interimRef.current.trim()]
      .filter(Boolean)
      .join(' ')
      .trim();
    if (!cleaned) {
      setErrorMsg('Transcript is empty. Please record or type a response before submitting.');
      return;
    }
    onSubmitTranscript(cleaned);
  };

  const displayValue = [transcript.trim(), interimText.trim()]
    .filter(Boolean)
    .join(' ');

  return (
    <Reveal>
      <div className="space-y-6 max-w-4xl">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-wider">
          Solution 3
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mt-2">
          Speaking Practice
        </h1>
        <p className="text-sm text-zinc-300 mt-1.5 bg-[#111111] border border-zinc-800 rounded-xl px-4 py-2.5">
          This is the solution to the third problem: letting you listen, record, replay audio, and
          review or edit your transcript before evaluation.
        </p>
      </div>

      {/* Prompt Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {SPEAKING_PROMPTS.map((item) => {
          const active = item.id === selectedPrompt.id;
          return (
            <button
              key={item.id}
              onClick={() => setSelectedPrompt(item)}
              className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                active
                  ? 'bg-white text-black border-white'
                  : 'bg-[#0A0A0A] border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
              }`}
            >
              <div className={`text-[11px] font-medium ${active ? 'text-zinc-700' : 'text-zinc-500'}`}>
                {item.difficulty}
              </div>
              <div className="text-sm font-medium mt-0.5 line-clamp-1">{item.topic}</div>
            </button>
          );
        })}
      </div>

      {/* Prompt Card */}
      <TiltCard maxTilt={2} className="rounded-3xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#111111] text-zinc-200 border border-zinc-800">
            Prompt: {selectedPrompt.topic}
          </span>
          <button
            onClick={handleReadPrompt}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black hover:bg-[#111111] text-white text-xs font-medium border border-white/25 hover:border-white/50 transition cursor-pointer"
          >
            <Volume2 className={`w-4 h-4 text-white ${isSpeakingPrompt ? 'animate-pulse' : ''}`} />
            {isSpeakingPrompt ? 'Reading Aloud...' : 'Read Prompt Aloud'}
          </button>
        </div>

        <p className="text-lg font-medium text-white leading-relaxed">
          {selectedPrompt.prompt}
        </p>
        <p className="text-xs text-zinc-400 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-zinc-800">
          <strong className="text-white">Tip:</strong> {selectedPrompt.hint}
        </p>
      </TiltCard>

      {/* Recording Controls */}
      <TiltCard maxTilt={2} className="rounded-3xl bg-white/[0.03] border border-white/[0.1] hover:border-white/25 p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          {!isRecording ? (
            <MagneticButton
              onClick={startRecording}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-medium text-sm shadow-[0_0_24px_rgba(255,255,255,0.14)] transition cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              Start Recording
            </MagneticButton>
          ) : (
            <MagneticButton
              onClick={stopRecording}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-200 hover:bg-white text-black font-medium text-sm transition cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              Stop Recording
            </MagneticButton>
          )}

          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-black hover:bg-[#111111] text-white text-sm font-medium border border-white/25 hover:border-white/50 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Retry
          </button>

          <select
            value={speechLang}
            onChange={(e) => setSpeechLang(e.target.value)}
            disabled={isRecording}
            aria-label="Speech recognition accent"
            className="px-3 py-2.5 rounded-xl bg-[#111111] border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-white/50 disabled:opacity-50 cursor-pointer"
          >
            {SPEECH_LOCALES.map((loc) => (
              <option key={loc.code} value={loc.code}>
                {loc.label}
              </option>
            ))}
          </select>

          {isRecording && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-white ml-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              Listening...
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#111111] border border-zinc-700 text-zinc-200 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 text-white shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Audio Replay */}
        {audioUrl && (
          <div className="p-3.5 rounded-xl bg-[#111111] border border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
              <Play className="w-3.5 h-3.5 text-white" />
              Replay Recorded Audio
            </div>
            <audio controls src={audioUrl} className="h-8 w-full sm:w-auto flex-1" />
          </div>
        )}

        {/* Editable Transcript */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-white" />
              Review &amp; Edit Transcript (or type manually)
            </label>
            <span className="text-[11px] text-zinc-500">{displayValue.length} chars</span>
          </div>

          <textarea
            rows={4}
            value={displayValue}
            onChange={(e) => {
              interimRef.current = '';
              setInterimText('');
              setTranscript(e.target.value);
            }}
            placeholder="Your spoken response will appear here. You can also type or edit any misrecognized words before submitting..."
            className="w-full rounded-xl bg-[#111111] border border-zinc-800 focus:border-white/50 focus:outline-none p-4 text-sm text-white placeholder-zinc-500 resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <CheckCircle2 className="w-4 h-4 text-white" />
            Lario 2.0 never evaluates an unreviewed transcript.
          </div>
          <MagneticButton
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-medium text-sm shadow-[0_0_24px_rgba(255,255,255,0.14)] transition cursor-pointer"
          >
            Submit for Smart Feedback
            <ArrowRight className="w-4 h-4" />
          </MagneticButton>
        </div>
      </TiltCard>
    </div>
    </Reveal>
  );
}

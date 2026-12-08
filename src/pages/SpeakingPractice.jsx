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

export default function SpeakingPractice({ onSubmitTranscript }) {
  const [selectedPrompt, setSelectedPrompt] = useState(SPEAKING_PROMPTS[0]);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  const [isSpeakingPrompt, setIsSpeakingPrompt] = useState(false);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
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
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeakingPrompt(true);
    utterance.onend = () => setIsSpeakingPrompt(false);
    utterance.onerror = () => setIsSpeakingPrompt(false);
    window.speechSynthesis.speak(utterance);
  };

  const startRecording = async () => {
    setErrorMsg('');
    setInterimText('');

    if (!SpeechRecognition) {
      setErrorMsg(
        'Speech Recognition is not supported in this browser (try Chrome or Edge). You can type your response manually below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();

      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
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
        if (finalChunk) {
          setTranscript((prev) => `${prev}${finalChunk}`.trimStart());
        }
        setInterimText(interimChunk);
      };

      recognition.onerror = (event) => {
        if (event.error === 'no-speech') {
          setErrorMsg('No speech was detected. Please speak clearly or type your response manually.');
        } else if (event.error === 'not-allowed') {
          setErrorMsg('Microphone permission was denied. Please allow mic access or type manually.');
        } else {
          setErrorMsg(`Speech recognition error (${event.error}). You can retry or edit manually.`);
        }
        stopRecording();
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch {
      setErrorMsg(
        'Could not access microphone. Please check permissions or enter your response manually below.'
      );
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
    setInterimText('');
  };

  const handleRetry = () => {
    stopRecording();
    setTranscript('');
    setInterimText('');
    setErrorMsg('');
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  };

  const handleSubmit = () => {
    const cleaned = transcript.trim();
    if (!cleaned) {
      setErrorMsg('Transcript is empty. Please record or type a response before submitting.');
      return;
    }
    onSubmitTranscript(cleaned);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-xs font-medium text-blue-400 uppercase tracking-wider">
          Solution 3 — Speech Recognition &amp; Review
        </div>
        <h1 className="text-2xl font-bold text-white mt-1">Speaking Practice</h1>
        <p className="text-sm text-slate-400 mt-1">
          Listen to the prompt, record your answer, and always review or edit your transcript
          before submitting for feedback.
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
                  ? 'bg-blue-600/15 border-blue-500/40 text-white'
                  : 'bg-[#0B1120] border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-medium text-blue-400">{item.difficulty}</div>
              <div className="text-sm font-medium mt-0.5 line-clamp-1">{item.topic}</div>
            </button>
          );
        })}
      </div>

      {/* Prompt Card */}
      <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20">
            Prompt: {selectedPrompt.topic}
          </span>
          <button
            onClick={handleReadPrompt}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700/80 transition cursor-pointer"
          >
            <Volume2 className={`w-4 h-4 text-blue-400 ${isSpeakingPrompt ? 'animate-pulse' : ''}`} />
            {isSpeakingPrompt ? 'Reading Aloud...' : 'Read Prompt Aloud'}
          </button>
        </div>

        <p className="text-lg font-medium text-white leading-relaxed">
          {selectedPrompt.prompt}
        </p>
        <p className="text-xs text-slate-400 bg-[#0F172A] px-3.5 py-2.5 rounded-xl border border-slate-800/80">
          <strong className="text-slate-300">Tip:</strong> {selectedPrompt.hint}
        </p>
      </div>

      {/* Recording Controls */}
      <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-medium text-sm shadow-lg shadow-blue-600/20 transition cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm shadow-lg shadow-rose-600/20 transition cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              Stop Recording
            </button>
          )}

          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-sm font-medium border border-slate-700/80 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Retry
          </button>

          {isRecording && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-rose-400 ml-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              Listening...
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Audio Replay */}
        {audioUrl && (
          <div className="p-3.5 rounded-xl bg-[#0F172A] border border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Play className="w-3.5 h-3.5 text-blue-400" />
              Replay Recorded Audio
            </div>
            <audio controls src={audioUrl} className="h-8 w-full sm:w-auto flex-1" />
          </div>
        )}

        {/* Editable Transcript */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-blue-400" />
              Review &amp; Edit Transcript (or type manually)
            </label>
            <span className="text-[11px] text-slate-500">{transcript.length} chars</span>
          </div>

          <textarea
            rows={4}
            value={transcript + (interimText ? ` ${interimText}` : '')}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your spoken response will appear here. You can also type or edit any misrecognized words before submitting..."
            className="w-full rounded-xl bg-[#0F172A] border border-slate-800 focus:border-blue-500/60 focus:outline-none p-4 text-sm text-white placeholder-slate-500 resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Lario 2.0 never evaluates an unreviewed transcript.
          </div>
          <button
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-medium text-sm shadow-lg shadow-blue-600/20 transition cursor-pointer"
          >
            Submit for Smart Feedback
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

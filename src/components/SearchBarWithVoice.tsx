import React, { useState } from 'react';
import { Mic, MicOff, Search } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { t } from '../i18n/translations';

interface SearchBarWithVoiceProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

export const SearchBarWithVoice: React.FC<SearchBarWithVoiceProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder,
}) => {
  const { lang } = usePlatform();
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const handleVoiceSearch = () => {
    setVoiceNote(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote(t(lang, 'voiceUnsupported'));
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = lang === 'te' ? 'te-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          onChange(transcript);
          if (onSubmit) onSubmit();
        }
      };

      rec.onerror = () => {
        setListening(false);
        setVoiceNote(
          lang === 'te'
            ? 'మైక్రోఫోన్ అనుమతి అందుబాటులో లేదు.'
            : 'Microphone permission unavailable or no speech detected.'
        );
      };

      rec.onend = () => {
        setListening(false);
      };

      rec.start();
    } catch {
      setListening(false);
      setVoiceNote(t(lang, 'voiceUnsupported'));
    }
  };

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (onSubmit) onSubmit();
        }}
        className="flex items-center gap-2 bg-white border border-[#DCE6DC] rounded-xl p-1.5 focus-within:border-[#14532D] transition-colors"
      >
        <Search className="w-5 h-5 text-[#4A5D4E] ml-2.5 shrink-0" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || t(lang, 'searchPlaceholder')}
          className="flex-1 min-w-0 bg-transparent text-sm text-[#111C14] placeholder:text-[#4A5D4E]/70 px-2 py-2 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleVoiceSearch}
          title={t(lang, 'voiceSearch')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            listening
              ? 'bg-[#B45309] text-white'
              : 'bg-[#EDF4EE] text-[#14532D] hover:bg-[#DCE6DC]'
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span className="hidden sm:inline">
            {listening ? t(lang, 'voiceListening') : t(lang, 'voiceSearch')}
          </span>
        </button>
        {onSubmit && (
          <button
            type="submit"
            className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {lang === 'te' ? 'వెతకండి' : 'Search'}
          </button>
        )}
      </form>
      {voiceNote && (
        <p className="text-xs text-[#B45309] mt-1.5 px-1">{voiceNote}</p>
      )}
    </div>
  );
};

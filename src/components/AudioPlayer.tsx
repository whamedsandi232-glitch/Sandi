import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Square, Loader2, Volume2, ChevronDown } from 'lucide-react';
import { generateSpeech } from '../services/gemini';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Voice = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

interface AudioPlayerProps {
  text: string;
  className?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ text, className }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<Voice>('Kore');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlay = async () => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }

    if (!text.trim()) return;

    setIsLoading(true);
    const base64 = await generateSpeech(text, selectedVoice);
    
    if (base64) {
      const blob = await fetch(`data:audio/wav;base64,${base64}`).then(r => r.blob());
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setIsPlaying(true);
    }
    setIsLoading(false);
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    // Reset audio when text or voice changes
    setAudioUrl(null);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [text, selectedVoice]);

  useEffect(() => {
    if (audioUrl && audioRef.current && isPlaying) {
      audioRef.current.play();
    }
  }, [audioUrl]);

  return (
    <div className={cn("flex items-center gap-4 bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-stone-200 shadow-sm", className)}>
      <audio 
        ref={audioRef} 
        src={audioUrl || undefined} 
        onEnded={() => setIsPlaying(false)}
        className="hidden"
      />
      
      <div className="flex items-center gap-2">
        <button
          onClick={isPlaying ? handlePause : handlePlay}
          disabled={isLoading}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-stone-900 text-white hover:bg-stone-800 transition-colors disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current ml-1" />
          )}
        </button>

        <button
          onClick={handleStop}
          disabled={isLoading || (!isPlaying && !audioUrl)}
          className="w-10 h-10 flex items-center justify-center rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors disabled:opacity-30"
        >
          <Square className="w-4 h-4 fill-current" />
        </button>
      </div>

      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2 text-stone-500 text-[10px] font-medium uppercase tracking-wider">
            <Volume2 className="w-3 h-3" />
            <span>Reading Assistant</span>
          </div>
          
          <div className="relative group">
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value as Voice)}
              className="appearance-none bg-transparent text-[10px] font-bold text-stone-900 pr-4 cursor-pointer focus:outline-none uppercase tracking-tighter"
            >
              <option value="Kore">Kore</option>
              <option value="Puck">Puck</option>
              <option value="Charon">Charon</option>
              <option value="Fenrir">Fenrir</option>
              <option value="Zephyr">Zephyr</option>
            </select>
            <ChevronDown className="w-2 h-2 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400" />
          </div>
        </div>
        <div className="h-1 bg-stone-100 rounded-full overflow-hidden">
          {isPlaying && (
            <div className="h-full bg-stone-900 animate-pulse w-full" />
          )}
        </div>
      </div>
    </div>
  );
};

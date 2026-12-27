/* Estilo de Matheus Mongarde (ZapFlow OS, MIT). https://github.com/matheusmongarde/zapflow */
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, FileText } from 'lucide-react';

const WAVE_BARS = [
  28, 52, 76, 40, 88, 64, 96, 54, 78, 42, 92, 68, 48, 84,
  36, 74, 98, 60, 44, 82, 56, 90, 46, 70, 38, 62, 42, 30,
];

function fmtTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function VoiceMessagePlayer({
  src,
  transcription,
  voiceLabel,
}: {
  src: string;
  transcription?: string;
  voiceLabel?: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [rate, setRate] = useState(1);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onMeta = () => setDuration(el.duration || 0);
    const onTime = () => setCurrent(el.currentTime || 0);
    const onEnd = () => {
      setPlaying(false);
      setCurrent(0);
    };
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', onEnd);
    return () => {
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', onEnd);
    };
  }, [src]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.playbackRate = rate;
      await el.play();
      setPlaying(true);
    }
  };

  const cycleRate = () => {
    const next = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1;
    setRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const progress = duration > 0 ? current / duration : 0;

  return (
    <div className="vp-wrap">
      <audio ref={audioRef} src={src} preload="metadata" />

      <div className="vp-main">
        <button
          className="vp-play"
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pausar áudio' : 'Reproduzir áudio'}
        >
          {playing ? <Pause size={15} /> : <Play size={15} style={{ marginLeft: 2 }} />}
        </button>

        <div className="vp-wave-col">
          <div className="vp-wave" role="slider" aria-label="Progresso do áudio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            {WAVE_BARS.map((h, i) => {
              const frac = (i + 1) / WAVE_BARS.length;
              const active = frac <= progress;
              return (
                <button
                  key={i}
                  type="button"
                  className={`vp-bar ${active ? 'on' : ''}`}
                  style={{ height: `${h}%` }}
                  onClick={() => {
                    const el = audioRef.current;
                    if (!el || !duration) return;
                    el.currentTime = (i / WAVE_BARS.length) * duration;
                    setCurrent(el.currentTime);
                  }}
                  aria-label={`Ir para ${Math.round(frac * 100)}%`}
                />
              );
            })}
          </div>
          <div className="vp-meta">
            <span className="mono">{fmtTime(playing || current > 0 ? current : duration)}</span>
            {voiceLabel && <span className="vp-voice-tag">{voiceLabel}</span>}
          </div>
        </div>

        <button className="vp-rate mono" type="button" onClick={cycleRate} title="Velocidade de reprodução">
          {rate}×
        </button>
      </div>

      {transcription && (
        <div className="vp-tr-wrap">
          <button
            className="vp-tr-btn"
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <FileText size={12} /> {showTranscript ? 'Ocultar transcrição' : 'Ver transcrição'}
            </span>
            {showTranscript ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
          {showTranscript && <div className="vp-tr-body">{transcription}</div>}
        </div>
      )}
    </div>
  );
}

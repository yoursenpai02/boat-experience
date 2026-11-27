import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Info,
  Play,
  RotateCcw,
  ShoppingBag,
  Sliders,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BOAT_CATALOG,
  EQ_BANDS,
  SOUND_PROFILES,
  type SoundProfileId,
} from '../../data/catalog';
import {
  calculateAcousticMetrics,
  computeWaveAmplitude,
  formatINR,
} from '../../utils/audioLogic';
import { useStore } from '../../context/StoreContext';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';
import { MagneticWrap } from '../ui/MagneticWrap';

const NOTE_FREQS: Record<SoundProfileId, number[]> = {
  BASS: [55, 65.41, 82.41, 73.42],
  GAMING: [196, 246.94, 293.66, 220],
  WORKOUT: [130.81, 164.81, 196, 220],
  TRAVEL: [174.61, 220, 261.63, 196],
  EVERYDAY: [146.83, 185, 220, 246.94],
};

export const SoundLabSection: React.FC = () => {
  const { addToBag, openProductModal } = useStore();
  const sectionRef = useRef<HTMLElement>(null);
  useSectionScrollChoreography(sectionRef);
  const [activeProfileId, setActiveProfileId] = useState<SoundProfileId>('BASS');
  const [eqGains, setEqGains] = useState<[number, number, number, number, number]>([
    ...SOUND_PROFILES[0].eqGains,
  ]);
  const [isCustomEq, setIsCustomEq] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.18);

  const activeProfile = useMemo(
    () => SOUND_PROFILES.find((p) => p.id === activeProfileId) ?? SOUND_PROFILES[0],
    [activeProfileId]
  );

  const recommendedProduct = useMemo(
    () =>
      BOAT_CATALOG.find((p) => p.id === activeProfile.recommendedProductId) ??
      BOAT_CATALOG[0],
    [activeProfile.recommendedProductId]
  );

  const acousticMetrics = useMemo(() => calculateAcousticMetrics(eqGains), [eqGains]);

  const gainsRef = useRef(eqGains);
  gainsRef.current = eqGains;
  const speedRef = useRef(activeProfile.waveSpeed);
  speedRef.current = activeProfile.waveSpeed;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Web Audio nodes
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterNodesRef = useRef<BiquadFilterNode[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const spectrumDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const noteIntervalRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);

  // Canvases (Oscilloscope + 24-bar Spectrum)
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);

  const stopAudio = useCallback(() => {
    if (noteIntervalRef.current !== null) {
      window.clearInterval(noteIntervalRef.current);
      noteIntervalRef.current = null;
    }
    if (masterGainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setTargetAtTime(0, now, 0.04);
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (noteIntervalRef.current !== null) {
        window.clearInterval(noteIntervalRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Update 5-band BiquadFilterNode gains in real time
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    filterNodesRef.current.forEach((node, idx) => {
      node.gain.setTargetAtTime(eqGains[idx] ?? 0, ctx.currentTime, 0.05);
    });
  }, [eqGains]);

  // Update master gain live
  useEffect(() => {
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !isPlaying) return;
    master.gain.setTargetAtTime(Math.max(0.01, volume * 0.45), ctx.currentTime, 0.05);
  }, [volume, isPlaying]);

  const schedulePulse = useCallback((profileId: SoundProfileId) => {
    const ctx = audioCtxRef.current;
    const firstFilter = filterNodesRef.current[0];
    if (!ctx || !firstFilter || ctx.state !== 'running') return;

    const scale = NOTE_FREQS[profileId];
    const baseFreq = scale[stepIdxRef.current % scale.length];
    stepIdxRef.current += 1;

    const now = ctx.currentTime;
    const dur = profileId === 'GAMING' ? 0.22 : 0.42;

    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = profileId === 'GAMING' ? 'sawtooth' : profileId === 'BASS' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(baseFreq * 0.5, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(noteGain);
    subOsc.connect(noteGain);
    noteGain.connect(firstFilter);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + dur + 0.02);
    subOsc.stop(now + dur + 0.02);
  }, []);

  const togglePlay = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();

        const filters = EQ_BANDS.map((band) => {
          const bq = ctx.createBiquadFilter();
          bq.type = 'peaking';
          bq.frequency.value = band.hz;
          bq.Q.value = 1.1;
          bq.gain.value = eqGains[EQ_BANDS.indexOf(band)] ?? 0;
          return bq;
        });

        for (let i = 0; i < filters.length - 1; i++) {
          filters[i].connect(filters[i + 1]);
        }

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.78;

        const master = ctx.createGain();
        master.gain.value = 0;

        filters[filters.length - 1].connect(master);
        master.connect(analyser);
        analyser.connect(ctx.destination);

        audioCtxRef.current = ctx;
        filterNodesRef.current = filters;
        analyserRef.current = analyser;
        spectrumDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        masterGainRef.current = master;
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (masterGainRef.current) {
        masterGainRef.current.gain.setTargetAtTime(
          Math.max(0.01, volume * 0.45),
          ctx.currentTime,
          0.05
        );
      }

      setIsPlaying(true);
      schedulePulse(activeProfileId);

      if (noteIntervalRef.current !== null) {
        window.clearInterval(noteIntervalRef.current);
      }
      const intervalMs = activeProfileId === 'GAMING' ? 280 : activeProfileId === 'WORKOUT' ? 380 : 520;
      noteIntervalRef.current = window.setInterval(() => {
        schedulePulse(activeProfileId);
      }, intervalMs);
    } catch {
      setIsPlaying(false);
    }
  };

  // Switch loop cadence if playing when profile changes
  useEffect(() => {
    if (!isPlaying) return;
    if (noteIntervalRef.current !== null) {
      window.clearInterval(noteIntervalRef.current);
    }
    const intervalMs = activeProfileId === 'GAMING' ? 280 : activeProfileId === 'WORKOUT' ? 380 : 520;
    noteIntervalRef.current = window.setInterval(() => {
      schedulePulse(activeProfileId);
    }, intervalMs);
  }, [activeProfileId, isPlaying, schedulePulse]);

  // Dual Canvas Loop: Reactive Oscilloscope + 24-Bar Frequency Spectrum (paused off-screen via IntersectionObserver)
  useEffect(() => {
    let time = 0;
    let isSectionVisible = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderFrame = () => {
      if (!isSectionVisible) return;
      const waveCanvas = waveCanvasRef.current;
      const specCanvas = spectrumCanvasRef.current;
      const currentGains = gainsRef.current;

      // 1. Oscilloscope Canvas
      if (waveCanvas) {
        const ctx = waveCanvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = waveCanvas.getBoundingClientRect();
        if (ctx && rect.width > 0 && rect.height > 0) {
          const w = Math.floor(rect.width * dpr);
          const h = Math.floor(rect.height * dpr);
          if (waveCanvas.width !== w || waveCanvas.height !== h) {
            waveCanvas.width = w;
            waveCanvas.height = h;
          }

          ctx.clearRect(0, 0, w, h);

          // Studio Grid
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
          ctx.lineWidth = 1;
          for (let g = 1; g < 6; g++) {
            const y = (h / 6) * g;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }

          // Center hairline
          ctx.strokeStyle = 'rgba(227, 30, 36, 0.25)';
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();

          const layers = [
            { alpha: 0.22, width: 1.5, phase: 0.8, ampScale: 0.52 },
            { alpha: 0.45, width: 2, phase: 0.4, ampScale: 0.76 },
            { alpha: 0.95, width: 3, phase: 0, ampScale: 1 },
          ];

          layers.forEach((layer, idx) => {
            ctx.beginPath();
            ctx.strokeStyle = idx === 2 ? '#E31E24' : `rgba(227, 30, 36, ${layer.alpha})`;
            ctx.lineWidth = layer.width * dpr;

            const samples = 96;
            for (let i = 0; i <= samples; i++) {
              const xNorm = i / samples;
              const amp =
                computeWaveAmplitude(xNorm, time, currentGains, layer.phase) * layer.ampScale;
              const y = h / 2 - amp * (h * 0.34);
              const x = xNorm * w;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          });
        }
      }

      // 2. 24-Bar Real-Time Frequency Spectrum Canvas
      if (specCanvas) {
        const ctx = specCanvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = specCanvas.getBoundingClientRect();
        if (ctx && rect.width > 0 && rect.height > 0) {
          const w = Math.floor(rect.width * dpr);
          const h = Math.floor(rect.height * dpr);
          if (specCanvas.width !== w || specCanvas.height !== h) {
            specCanvas.width = w;
            specCanvas.height = h;
          }
          ctx.clearRect(0, 0, w, h);

          const binCount = 24;
          let liveBins: number[] | null = null;
          if (isPlayingRef.current && analyserRef.current && spectrumDataRef.current) {
            analyserRef.current.getByteFrequencyData(spectrumDataRef.current);
            liveBins = Array.from({ length: binCount }, (_, i) => {
              const mapped = Math.min(
                spectrumDataRef.current!.length - 1,
                Math.floor((i / binCount) * spectrumDataRef.current!.length)
              );
              return (spectrumDataRef.current![mapped] ?? 0) / 255;
            });
          }

          const gap = 4 * dpr;
          const barW = Math.max(2, (w - gap * (binCount - 1)) / binCount);

          for (let i = 0; i < binCount; i++) {
            // Interpolate mathematical envelope across the 5 EQ bands so every slider visibly moves bars
            const bandPos = (i / (binCount - 1)) * 4;
            const lo = Math.floor(bandPos);
            const hi = Math.min(4, lo + 1);
            const frac = bandPos - lo;
            const interpGain =
              (currentGains[lo] ?? 0) * (1 - frac) + (currentGains[hi] ?? 0) * frac;
            const env = Math.max(0.08, Math.min(1, (interpGain + 12) / 24));

            const shimmer = reducedMotion
              ? 0
              : Math.sin(time * 2.2 + i * 0.45) * 0.07;
            const audioDrive = liveBins ? liveBins[i] * 0.55 : 0;
            const level = Math.max(0.08, Math.min(0.98, env * 0.78 + audioDrive + shimmer));

            const barH = Math.max(4 * dpr, level * (h - 6 * dpr));
            const x = i * (barW + gap);
            const y = h - barH;

            ctx.fillStyle = level > 0.65 ? '#E31E24' : 'rgba(255,255,255,0.68)';
            ctx.fillRect(x, y, barW, barH);
          }
        }
      }

      if (!reducedMotion) {
        time += 0.045 * speedRef.current * (isPlayingRef.current ? 1.35 : 0.85);
      }
      if (isSectionVisible) {
        rafRef.current = window.requestAnimationFrame(renderFrame);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isSectionVisible = entry?.isIntersecting ?? true;
        window.cancelAnimationFrame(rafRef.current);
        if (isSectionVisible) {
          rafRef.current = window.requestAnimationFrame(renderFrame);
        }
      },
      { rootMargin: '120px 0px' }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    rafRef.current = window.requestAnimationFrame(renderFrame);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSelectProfile = (id: SoundProfileId) => {
    const profile = SOUND_PROFILES.find((p) => p.id === id);
    if (!profile) return;
    setActiveProfileId(id);
    setEqGains([...profile.eqGains] as [number, number, number, number, number]);
    setIsCustomEq(false);
  };

  const handleBandChange = (idx: number, dbValue: number) => {
    setEqGains((prev) => {
      const next = [...prev] as [number, number, number, number, number];
      next[idx] = dbValue;
      return next;
    });
    setIsCustomEq(true);
  };

  const handleResetEq = () => {
    setEqGains([...activeProfile.eqGains] as [number, number, number, number, number]);
    setIsCustomEq(false);
  };

  // Smooth SVG spline points for dB contour overlay
  const eqSplinePath = useMemo(() => {
    const xs = [10, 30, 50, 70, 90];
    const pts = eqGains.map((g, idx) => ({
      x: xs[idx],
      y: 42 - ((g + 12) / 24) * 34,
    }));
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return { d, pts };
  }, [eqGains]);

  return (
    <section
      id="sound-lab"
      ref={sectionRef}
      className="relative bg-[#080808] text-white py-20 lg:py-28 border-t border-white/10 scroll-mt-16 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Studio Header */}
        <div className="pb-8 border-b border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p
              data-gsap="eyebrow"
              className="font-mono-tech text-xs tracking-[0.22em] text-[#E31E24] uppercase mb-3"
            >
              03 // MIXING STUDIO — THE SOUND LAB
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.03]">
              <MaskedWords text="Sculpt the signal. Dial your signature." accentIndices={[3, 4, 5]} />
            </h2>
          </div>

          <div className="flex items-start gap-2.5 px-4 py-3 bg-[#101010] border border-white/10 max-w-md">
            <Info className="w-4 h-4 text-[#E31E24] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-mono-tech text-[11px] text-[#A1A1AA] leading-relaxed">
              Live Web Audio peaking-EQ synthesis &amp; 24-band visual spectrum for exploration. Audio stays muted until started.
            </p>
          </div>
        </div>

        {/* Acoustic Profile Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 py-5 border-b border-white/10"
          role="tablist"
          aria-label="Sound Lab acoustic presets"
        >
          {SOUND_PROFILES.map((profile) => {
            const active = profile.id === activeProfileId;
            return (
              <button
                key={profile.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectProfile(profile.id)}
                className={`px-5 py-2.5 font-mono-tech text-xs font-bold tracking-[0.14em] uppercase transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#E31E24] border-[#E31E24] text-white shadow-[0_0_24px_rgba(227,30,36,0.28)]'
                    : 'bg-[#101010] border-white/12 text-[#A1A1AA] hover:text-white hover:border-white/30'
                }`}
              >
                {profile.label}
              </button>
            );
          })}
        </div>

        {/* Main Studio Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Console: Oscilloscope, EQ Curve, Vertical Studio Faders, Spectrum (7 cols) */}
          <div
            data-cursor="sound"
            className="lg:col-span-7 bg-[#101010] border border-white/10 p-5 sm:p-7 flex flex-col justify-between gap-6"
          >
            {/* Transport + Volume Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className={`inline-flex items-center gap-2 px-4 py-2 font-mono-tech text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    isPlaying
                      ? 'bg-white text-[#080808] hover:bg-[#F5F5F5]'
                      : 'bg-[#E31E24] text-white hover:bg-[#B81419]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      Preview Synth
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetEq}
                  disabled={!isCustomEq}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 font-mono-tech text-[11px] uppercase tracking-wider text-[#A1A1AA] hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-default"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset Curve
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[#A1A1AA]" aria-hidden="true">
                  {isPlaying ? (
                    <Volume2 className="w-4 h-4 text-[#E31E24]" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </span>
                <label htmlFor="sound-lab-volume" className="sr-only">
                  Demo synthesizer output volume
                </label>
                <input
                  id="sound-lab-volume"
                  type="range"
                  min={0.05}
                  max={0.6}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="eq-slider w-24 accent-[#E31E24]"
                />
                <span className="font-mono-tech text-[11px] text-[#A1A1AA] w-10 text-right">
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </div>

            {/* Dual Oscilloscope + SVG EQ Curve */}
            <div className="relative bg-[#080808] border border-white/10 p-3">
              <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.18em] text-[#A1A1AA] mb-2">
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#E31E24]" aria-hidden="true" />
                  {activeProfile.subtitle}
                </span>
                <span className={isCustomEq ? 'text-[#E31E24]' : 'text-[#A1A1AA]'}>
                  {isCustomEq ? 'CUSTOM CURVE' : `${activeProfile.label} PRESET`}
                </span>
              </div>

              <div className="relative h-44 sm:h-52 w-full">
                <canvas
                  ref={waveCanvasRef}
                  className="w-full h-full block"
                  aria-label="Live interactive acoustic waveform oscilloscope"
                />
                <svg
                  viewBox="0 0 100 50"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
                  aria-hidden="true"
                >
                  <path
                    d={eqSplinePath.d}
                    fill="none"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="0.6"
                    strokeDasharray="1.5 1.5"
                  />
                  {eqSplinePath.pts.map((pt, idx) => (
                    <circle
                      key={EQ_BANDS[idx].freq}
                      cx={pt.x}
                      cy={pt.y}
                      r="1.35"
                      fill={idx === acousticMetrics.peakBandIndex ? '#E31E24' : '#FFFFFF'}
                    />
                  ))}
                </svg>
              </div>
            </div>

            {/* 5 Vertical Studio Faders */}
            <div className="bg-[#080808] border border-white/10 p-4 sm:p-5">
              <div className="grid grid-cols-5 gap-2 sm:gap-4 items-center">
                {EQ_BANDS.map((band, idx) => {
                  const gain = eqGains[idx] ?? 0;
                  const isPeak = idx === acousticMetrics.peakBandIndex;
                  return (
                    <div
                      key={band.freq}
                      className="flex flex-col items-center gap-2.5 text-center"
                    >
                      <span
                        className={`font-mono-tech text-[11px] font-bold ${
                          gain > 0
                            ? 'text-[#E31E24]'
                            : gain < 0
                            ? 'text-[#A1A1AA]'
                            : 'text-white'
                        }`}
                      >
                        {gain > 0 ? `+${gain}` : gain} dB
                      </span>

                      <div className="py-1 flex items-center justify-center">
                        <input
                          type="range"
                          min={-12}
                          max={12}
                          step={1}
                          value={gain}
                          onChange={(e) => handleBandChange(idx, Number(e.target.value))}
                          aria-label={`${band.freq} ${band.label} gain in decibels`}
                          className="studio-fader"
                        />
                      </div>

                      <div>
                        <p
                          className={`font-mono-tech text-[11px] font-bold ${
                            isPeak ? 'text-[#E31E24]' : 'text-white'
                          }`}
                        >
                          {band.freq}
                        </p>
                        <p className="text-[10px] text-[#A1A1AA] hidden sm:block">
                          {band.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 24-Bar Frequency Spectrum + Live Acoustic Readouts */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-1">
              <div className="sm:col-span-6 bg-[#080808] border border-white/10 p-3">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA] mb-2">
                  24-Band Frequency Spectrum
                </p>
                <canvas
                  ref={spectrumCanvasRef}
                  className="w-full h-14 block"
                  aria-label="24-band live frequency spectrum bar readout"
                />
              </div>

              <div className="sm:col-span-6 grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#080808] border border-white/10 p-2.5">
                  <p className="font-mono-tech text-[10px] uppercase text-[#A1A1AA]">Bass Weight</p>
                  <p className="font-mono-tech text-base font-bold text-white mt-0.5">
                    {acousticMetrics.bassWeight}%
                  </p>
                </div>
                <div className="bg-[#080808] border border-white/10 p-2.5">
                  <p className="font-mono-tech text-[10px] uppercase text-[#A1A1AA]">Vocal Core</p>
                  <p className="font-mono-tech text-base font-bold text-white mt-0.5">
                    {acousticMetrics.vocalClarity}%
                  </p>
                </div>
                <div className="bg-[#080808] border border-white/10 p-2.5">
                  <p className="font-mono-tech text-[10px] uppercase text-[#A1A1AA]">Air &amp; Detail</p>
                  <p className="font-mono-tech text-base font-bold text-[#E31E24] mt-0.5">
                    {acousticMetrics.brilliance}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Mode-Paired Hardware Recommendation with Transparent Cutout (5 cols) */}
          <div className="lg:col-span-5 bg-[#101010] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={recommendedProduct.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="flex flex-col h-full justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E31E24]">
                      PAIRED HARDWARE // {activeProfile.label}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#A1A1AA]">
                      {recommendedProduct.category}
                    </span>
                  </div>

                  {/* Transparent Cutout Stage */}
                  <div className="relative h-56 sm:h-64 flex items-center justify-center bg-gradient-to-b from-[#181818] to-[#080808] border border-white/8 overflow-hidden p-5">
                    <div
                      aria-hidden="true"
                      className="absolute w-44 h-44 rounded-full bg-[#E31E24]/15 blur-2xl"
                    />
                    <img
                      src={recommendedProduct.image}
                      alt={recommendedProduct.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="relative z-10 max-h-48 w-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.8)]"
                    />
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-heading text-2xl font-bold text-white">
                        {recommendedProduct.name}
                      </h3>
                      <span className="font-mono-tech text-lg font-bold text-[#E31E24]">
                        {formatINR(recommendedProduct.priceINR)}
                      </span>
                    </div>
                    <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                      {activeProfile.description}
                    </p>
                  </div>

                  <ul className="space-y-2 border-t border-white/10 pt-4">
                    {activeProfile.lifestyleHighlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-center gap-2.5 text-xs text-white/90"
                      >
                        <span className="w-1.5 h-1.5 bg-[#E31E24] shrink-0" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openProductModal(recommendedProduct, 0)}
                    className="btn-secondary-sweep inline-flex items-center justify-center gap-2 px-4 py-3 border border-white/25 hover:border-white text-xs font-semibold uppercase tracking-wider text-white transition-colors cursor-pointer"
                  >
                    <span>{activeProfile.ctaLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <MagneticWrap strength={0.2} className="w-full">
                    <button
                      type="button"
                      onClick={() => addToBag(recommendedProduct, 0, true)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#E31E24] hover:bg-[#B81419] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer active:scale-95"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add to Bag</span>
                    </button>
                  </MagneticWrap>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

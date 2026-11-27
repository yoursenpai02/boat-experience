import React, { useEffect, useRef, useState } from 'react';
import { BatteryCharging, Cpu, Headphones, Mic, Waves, Zap } from 'lucide-react';
import { motion, useInView } from 'motion/react';
import { MEDIA_ASSETS } from '../../data/catalog';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';

interface CounterProps {
  target: number;
  suffix: string;
}

const AnimatedCounter: React.FC<CounterProps> = ({ target, suffix }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(target);
      return;
    }
    const start = performance.now();
    const duration = 650;
    let raf = 0;

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref} className="font-mono-tech">
      {val}
      {suffix}
    </span>
  );
};

export const EngineeredSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionScrollChoreography(sectionRef);
  const [ancEnabled, setAncEnabled] = useState(true);
  const [chargeSampleIdx, setChargeSampleIdx] = useState<0 | 1 | 2>(0);
  const [isBeastMode, setIsBeastMode] = useState(true);
  const [syncPulse, setSyncPulse] = useState(0);
  const [isEnxActive, setIsEnxActive] = useState(true);

  const chargePresets = [
    {
      model: 'Airdopes Supreme',
      plugMins: '10 Mins',
      playResult: '150 Mins Playback',
      totalRuntime: '50H Total Case Runtime',
      fillPercent: 84,
    },
    {
      model: 'Airdopes 141',
      plugMins: '5 Mins',
      playResult: '75 Mins Playback',
      totalRuntime: '42H Total Case Runtime',
      fillPercent: 68,
    },
    {
      model: 'Rockerz 551ANC',
      plugMins: '10 Mins',
      playResult: '10 Hours Playback',
      totalRuntime: '100H Total Rated Battery',
      fillPercent: 95,
    },
  ] as const;

  const activeCharge = chargePresets[chargeSampleIdx];

  return (
    <section
      id="engineered"
      ref={sectionRef}
      className="relative bg-white text-[#080808] py-20 lg:py-28 scroll-mt-16 overflow-hidden border-t border-black/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Light Editorial Header */}
        <div className="mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8">
            <div className="lg:col-span-7">
              <p
                data-gsap="eyebrow"
                className="font-mono-tech text-xs tracking-[0.22em] text-[#E31E24] uppercase mb-3 font-bold"
              >
                04 // ACOUSTIC ENGINEERING ARCHITECTURE
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.03] text-[#080808]">
                <MaskedWords text="Specs translated into physical clarity." accentIndices={[3, 4]} />
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p data-gsap="line" className="text-[#4A4A4A] text-base leading-relaxed">
                Every engineering pillar below is grounded strictly in published boAt hardware specs—showing how ASAP Charge, Hybrid ANC, BEAST Mode, and AI ENx solve daily noise and lag.
              </p>
            </div>
          </div>
          <div data-gsap="hairline" className="h-[1px] w-full bg-black/10" />
        </div>

        {/* Highlight Telemetry Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-12 mb-12 border-b border-black/10">
          <div data-gsap="stagger-item" className="bg-[#F5F5F5] border border-black/8 p-6">
            <div className="flex items-center justify-between text-[#4A4A4A] mb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em]">
                Acoustic Driver Size
              </span>
              <Headphones className="w-4 h-4 text-[#E31E24]" aria-hidden="true" />
            </div>
            <p className="font-heading text-4xl sm:text-5xl font-extrabold text-[#080808]">
              <AnimatedCounter target={40} suffix="mm" />
            </p>
            <p className="text-xs text-[#4A4A4A] mt-2">Rockerz 551ANC over-ear dynamic transducers</p>
          </div>

          <div className="bg-[#F5F5F5] border border-black/8 p-6">
            <div className="flex items-center justify-between text-[#4A4A4A] mb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em]">
                Max Combined Playback
              </span>
              <BatteryCharging className="w-4 h-4 text-[#E31E24]" aria-hidden="true" />
            </div>
            <p className="font-heading text-4xl sm:text-5xl font-extrabold text-[#E31E24]">
              <AnimatedCounter target={120} suffix="H" />
            </p>
            <p className="text-xs text-[#4A4A4A] mt-2">Nirvana Ion ANC charging-case stamina</p>
          </div>

          <div className="bg-[#F5F5F5] border border-black/8 p-6">
            <div className="flex items-center justify-between text-[#4A4A4A] mb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em]">
                BEAST Mode Sync
              </span>
              <Zap className="w-4 h-4 text-[#E31E24]" aria-hidden="true" />
            </div>
            <p className="font-heading text-4xl sm:text-5xl font-extrabold text-[#080808]">
              ~<AnimatedCounter target={50} suffix="ms" />
            </p>
            <p className="text-xs text-[#4A4A4A] mt-2">Airdopes 311 Pro low-latency sync lock</p>
          </div>
        </div>

        {/* Interactive Split: Macro Photo + Hybrid ANC Wave Canceller */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 relative bg-[#080808] overflow-hidden min-h-[340px] flex flex-col justify-end p-7 border border-black/15"
          >
            <img
              data-gsap="parallax"
              data-speed="6"
              src={MEDIA_ASSETS.macroDriver}
              alt="Macro illustration of dynamic acoustic driver hardware and titanium coil (concept visual)"
              loading="lazy"
              decoding="async"
              className="absolute -inset-4 w-[calc(100%+2rem)] h-[calc(100%+2rem)] object-cover opacity-80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/45 to-transparent"
            />
            <div className="relative z-10 space-y-2">
              <span className="inline-block font-mono-tech text-[10px] tracking-[0.2em] px-2.5 py-1 bg-[#E31E24] text-white uppercase font-bold">
                Concept Macro // Driver Architecture
              </span>
              <h3 className="font-heading text-2xl font-bold text-white">
                Tuned Diaphragms &amp; Acoustic Sealing
              </h3>
              <p className="text-xs text-white/80 max-w-md leading-relaxed">
                From 40mm over-ear coils to 13mm TWS dynamic drivers, boAt acoustic chambers maximize transient impact without overpowering vocals.
              </p>
            </div>
          </motion.div>

          {/* Hybrid ANC Anti-Phase Visualizer + ASAP Charge */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Hybrid ANC Toggle */}
            <div className="bg-[#080808] text-white p-6 border border-black/15 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-mono-tech text-xs text-[#E31E24] uppercase tracking-wider font-bold">
                  <Waves className="w-4 h-4" aria-hidden="true" />
                  <span>Hybrid ANC // Phase Cancellation</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAncEnabled((v) => !v)}
                  className={`px-3.5 py-1.5 font-mono-tech text-[11px] font-bold uppercase cursor-pointer transition-colors ${
                    ancEnabled ? 'bg-[#E31E24] text-white' : 'bg-white/10 text-[#A1A1AA]'
                  }`}
                >
                  {ancEnabled ? 'Hybrid ANC: ON (-35dB)' : 'Hybrid ANC: OFF'}
                </button>
              </div>

              <div className="h-20 bg-[#101010] border border-white/10 px-4 flex items-center">
                <svg viewBox="0 0 320 60" className="w-full h-full" aria-hidden="true">
                  <path
                    d="M0 30 Q 40 5, 80 30 T 160 30 T 240 30 T 320 30"
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="2"
                  />
                  {ancEnabled && (
                    <path
                      d="M0 30 Q 40 55, 80 30 T 160 30 T 240 30 T 320 30"
                      fill="none"
                      stroke="#E31E24"
                      strokeWidth="2.5"
                    />
                  )}
                  <line
                    x1="0"
                    y1="30"
                    x2="320"
                    y2="30"
                    stroke={ancEnabled ? '#FFFFFF' : 'rgba(255,255,255,0.15)'}
                    strokeWidth={ancEnabled ? '1.8' : '1'}
                    strokeDasharray={ancEnabled ? undefined : '4 4'}
                  />
                </svg>
              </div>

              <p className="text-xs text-[#A1A1AA]">
                {ancEnabled
                  ? 'Anti-phase acoustic mirrors invert low-frequency train and cabin rumble (Rockerz 551ANC: 35dB · Nirvana Ion ANC: 32dB).'
                  : 'Passive physical earcup seal only; ambient traffic rumble enters freely.'}
              </p>
            </div>

            {/* ASAP Charge Bar */}
            <div className="bg-[#F5F5F5] border border-black/10 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#E31E24]">
                  ASAP™ Charge Rapid Recovery
                </span>
                <div className="flex gap-1.5">
                  {chargePresets.map((preset, idx) => (
                    <button
                      key={preset.model}
                      type="button"
                      onClick={() => setChargeSampleIdx(idx as 0 | 1 | 2)}
                      className={`px-2.5 py-1 font-mono-tech text-[10px] uppercase cursor-pointer transition-colors border ${
                        chargeSampleIdx === idx
                          ? 'bg-[#080808] border-[#080808] text-white font-bold'
                          : 'bg-white border-black/15 text-[#4A4A4A]'
                      }`}
                    >
                      {preset.model.replace('Airdopes ', '').replace('Rockerz ', 'R')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase text-[#4A4A4A]">
                    Plug In ({activeCharge.model})
                  </p>
                  <p className="font-heading text-2xl font-bold text-[#080808]">
                    {activeCharge.plugMins}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono-tech text-[10px] uppercase text-[#E31E24] font-bold">
                    Result Returned
                  </p>
                  <p className="font-heading text-2xl font-bold text-[#E31E24]">
                    {activeCharge.playResult}
                  </p>
                </div>
              </div>

              <div className="h-2.5 bg-white border border-black/10 overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${activeCharge.fillPercent}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full bg-[#E31E24]"
                />
              </div>
              <p className="font-mono-tech text-[11px] text-[#4A4A4A]">
                {activeCharge.totalRuntime}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Pair: BEAST Mode Latency Tester + ENx Street Noise Filter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* BEAST Mode Frame Sync Tester */}
          <div className="lg:col-span-6 bg-[#080808] text-white p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#E31E24]">
                <Cpu className="w-4 h-4" aria-hidden="true" />
                <span>BEAST™ Mode // Low Latency</span>
              </div>
              <span className="font-mono-tech text-[11px] text-[#A1A1AA]">
                Airdopes 311 Pro · Airdopes 141
              </span>
            </div>

            <div>
              <h3 className="font-heading text-2xl font-bold">
                {isBeastMode ? '~50ms Ultra-Low Latency Sync' : 'Standard Bluetooth Timing'}
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1.5 leading-relaxed">
                Toggle BEAST Mode and trigger a frame pulse to visualize frame-to-audio synchronization for competitive mobile play.
              </p>
            </div>

            <div className="bg-[#101010] border border-white/10 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsBeastMode((b) => !b)}
                  className={`px-3.5 py-1.5 font-mono-tech text-[11px] uppercase cursor-pointer border transition-colors ${
                    isBeastMode
                      ? 'bg-[#E31E24] border-[#E31E24] text-white font-bold'
                      : 'bg-[#080808] border-white/25 text-[#A1A1AA]'
                  }`}
                >
                  {isBeastMode ? 'BEAST™ Mode: ON' : 'BEAST™ Mode: OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => setSyncPulse((p) => p + 1)}
                  className="px-3.5 py-1.5 bg-white text-[#080808] font-mono-tech text-[11px] font-bold uppercase hover:bg-[#F5F5F5] cursor-pointer"
                >
                  Test Frame Pulse
                </button>
              </div>

              <div className="space-y-2.5 font-mono-tech text-[10px] text-[#A1A1AA]">
                <div className="flex justify-between">
                  <span>Visual Action Frame</span>
                  <span className="text-white">0 ms</span>
                </div>
                <div className="h-2 bg-[#080808] border border-white/10 overflow-hidden">
                  <div
                    className="h-full w-4 bg-white transition-all duration-150"
                    style={{ marginLeft: syncPulse % 2 === 1 ? '88%' : '0%' }}
                  />
                </div>

                <div className="flex justify-between pt-1">
                  <span>Audio Cue Arrival</span>
                  <span className={isBeastMode ? 'text-[#E31E24] font-bold' : 'text-[#A1A1AA]'}>
                    {isBeastMode ? '~50 ms (Locked Sync)' : '~180+ ms (Audible Lag)'}
                  </span>
                </div>
                <div className="h-2 bg-[#080808] border border-white/10 overflow-hidden">
                  <div
                    className="h-full w-4 bg-[#E31E24]"
                    style={{
                      marginLeft: syncPulse % 2 === 1 ? '88%' : '0%',
                      transition: `margin-left ${isBeastMode ? '160ms' : '460ms'} cubic-bezier(0.22, 1, 0.36, 1)`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* AI ENx Street Noise Filter Demo */}
          <div className="lg:col-span-6 bg-[#F5F5F5] border border-black/10 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#E31E24]">
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span>AI ENx™ // Environmental Cancellation</span>
              </div>
              <span className="font-mono-tech text-[11px] text-[#4A4A4A]">
                Quad-Mic Supreme &amp; Nirvana
              </span>
            </div>

            <div>
              <h3 className="font-heading text-2xl font-bold text-[#080808]">
                Isolate Voice. Suppress Street Honking.
              </h3>
              <p className="text-xs text-[#4A4A4A] mt-1.5 leading-relaxed">
                Multi-mic beamforming attenuates traffic rumble and station wind noise while preserving spoken voice clarity on daily Indian commutes.
              </p>
            </div>

            <div className="bg-white border border-black/10 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] font-bold uppercase text-[#080808]">
                  Simulated Mic Profile
                </span>
                <div className="inline-flex border border-black/15">
                  <button
                    type="button"
                    onClick={() => setIsEnxActive(false)}
                    className={`px-3 py-1 font-mono-tech text-[10px] uppercase cursor-pointer ${
                      !isEnxActive ? 'bg-[#080808] text-white font-bold' : 'bg-[#F5F5F5] text-[#4A4A4A]'
                    }`}
                  >
                    Raw Street Noise
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEnxActive(true)}
                    className={`px-3 py-1 font-mono-tech text-[10px] uppercase cursor-pointer ${
                      isEnxActive ? 'bg-[#E31E24] text-white font-bold' : 'bg-[#F5F5F5] text-[#4A4A4A]'
                    }`}
                  >
                    ENx™ Active
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-1.5 items-end h-12 pt-2">
                {[38, 72, 92, 54, 86, 95, 62, 84, 70, 48, 88, 42].map((rawHeight, i) => {
                  const isVocalCore = i >= 3 && i <= 8;
                  const height = isEnxActive
                    ? isVocalCore
                      ? Math.min(95, rawHeight)
                      : Math.round(rawHeight * 0.22)
                    : rawHeight;
                  return (
                    <div
                      key={i}
                      className={`transition-all duration-300 ${
                        isEnxActive && isVocalCore
                          ? 'bg-[#E31E24]'
                          : isEnxActive
                          ? 'bg-black/20'
                          : 'bg-[#080808]'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  );
                })}
              </div>

              <p className="font-mono-tech text-[11px] text-[#4A4A4A]">
                {isEnxActive
                  ? 'ENx™ highlights human speech bands (center bars) while compressing ambient traffic spikes.'
                  : 'Unfiltered mic picks up ambient traffic equally alongside speech.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

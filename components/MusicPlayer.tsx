"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * A soft, generated lo-fi loop made with the Web Audio API: no audio file, nothing licensed, and it
 * only starts when the visitor asks for it (browsers block autoplay, and surprise sound drives people away).
 */
const BPM = 76;
const BEAT = 60 / BPM;
// Fmaj7 - Em7 - Dm7 - Cmaj7, voiced low and warm (MIDI numbers).
const CHORDS = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [48, 52, 55, 59],
];
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function createEngine() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 1800;
  // Short feedback delay gives the plucks some space.
  const delay = ctx.createDelay(1);
  delay.delayTime.value = BEAT * 0.75;
  const fb = ctx.createGain();
  fb.gain.value = 0.28;
  delay.connect(fb).connect(delay);
  tone.connect(master);
  delay.connect(master);
  master.connect(ctx.destination);

  const pad = (freq: number, t: number, dur: number) => {
    for (const detune of [-6, 6]) {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = freq;
      o.detune.value = detune;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.8);
      g.gain.setValueAtTime(0.045, t + dur - 0.6);
      g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g).connect(tone);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  };
  const pluck = (freq: number, t: number) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g);
    g.connect(tone);
    g.connect(delay);
    o.start(t);
    o.stop(t + 1);
  };
  const kick = (t: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.32);
  };

  const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
  let bar = 0;
  let next = ctx.currentTime + 0.1;
  const schedule = () => {
    while (next < ctx.currentTime + 0.6) {
      const chord = CHORDS[bar % CHORDS.length];
      const barLen = BEAT * 4;
      chord.forEach((n) => pad(midi(n - 12), next, barLen + 0.4));
      pattern.forEach((idx, i) => {
        // Leave a gap now and then so the loop breathes.
        if ((bar + i) % 7 === 6) return;
        pluck(midi(chord[idx] + 12), next + i * (BEAT / 2));
      });
      [0, 2.5].forEach((b) => kick(next + b * BEAT));
      next += barLen;
      bar++;
    }
  };
  const timer = window.setInterval(schedule, 200);
  schedule();
  return {
    fadeTo(v: number) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(v, ctx.currentTime + 1.2);
    },
    async suspend() {
      await ctx.suspend();
    },
    async resume() {
      await ctx.resume();
    },
    stop() {
      window.clearInterval(timer);
      ctx.close();
    },
  };
}

export function MusicPlayer() {
  const [on, setOn] = useState(false);
  const [hint, setHint] = useState(false);
  const engine = useRef<ReturnType<typeof createEngine> | null>(null);

  // A one-time nudge after the visitor has scrolled a little.
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 500) {
        setHint(true);
        window.removeEventListener("scroll", onScroll);
        window.setTimeout(() => setHint(false), 6000);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      engine.current?.stop();
    };
  }, []);

  const toggle = async () => {
    setHint(false);
    if (!on) {
      if (!engine.current) engine.current = createEngine();
      await engine.current.resume();
      engine.current.fadeTo(0.55);
      setOn(true);
    } else {
      engine.current?.fadeTo(0);
      setOn(false);
      window.setTimeout(() => engine.current?.suspend(), 1300);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-30 flex items-center gap-3">
      <AnimatePresence>
        {hint && !on && (
          <motion.p
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="hidden rounded-full bg-ink px-3 py-1.5 text-sm text-paper sm:block"
          >
            Some music while you look around?
          </motion.p>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={on}
        className="flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink shadow-[0_8px_24px_-12px_rgba(20,35,27,0.35)] transition-colors hover:border-cobalt"
      >
        <span aria-hidden className="flex h-4 items-end gap-[3px]">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="w-[3px] rounded-full bg-cobalt"
              animate={on ? { height: ["30%", "100%", "45%", "80%", "30%"] } : { height: "30%" }}
              transition={on ? { duration: 1.1, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" } : { duration: 0.3 }}
              style={{ height: "30%" }}
            />
          ))}
        </span>
        {on ? "Pause music" : "Play music"}
      </button>
    </div>
  );
}

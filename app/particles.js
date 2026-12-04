'use client';
import { useEffect, useState } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
let boot;
export default function Glow({ month, tint }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let active = true;
    boot ??= initParticlesEngine(async engine => { await loadSlim(engine); });
    boot.then(() => { if (active) setReady(true); }).catch(() => {});
    return () => { active = false; };
  }, []);
  if (!ready) return null;
  const color = tint || (month >= 3 && month <= 5 ? '#e9a0b6'
    : month >= 6 && month <= 8 ? '#efc970'
    : month >= 9 && month <= 11 ? '#d99e68' : '#b9b8e7');
  const options = {
    fullScreen: { enable: true, zIndex: 0 },
    fpsLimit: 30,
    detectRetina: false,
    particles: {
      number: { value: 32 },
      color: { value: color },
      opacity: { value: { min: .12, max: .5 } },
      size: { value: { min: 1, max: 4 } },
      move: { enable: true, direction: 'bottom', speed: .65, outModes: { default: 'out' } },
    },
  };
  return <Particles id="glow" options={options} />;
}

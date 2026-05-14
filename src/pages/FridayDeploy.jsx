import { useEffect, useMemo, useRef, useState } from 'react';
import '../styles/friday-deploy.css';
import { pickVerdict } from './fridayDeployVerdicts.js';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const courageLabel = (c) => {
  if (c < 10)  return 'Risk-Averse';
  if (c < 30)  return 'Cautious';
  if (c < 55)  return 'Spicy';
  if (c < 80)  return 'Cavalier';
  if (c < 95)  return 'Reckless';
  return 'TERMINAL';
};

const tierClass = (c) => {
  if (c < 10) return 'fd-t0';
  if (c < 30) return 'fd-t1';
  if (c < 55) return 'fd-t2';
  if (c < 80) return 'fd-t3';
  if (c < 95) return 'fd-t4';
  return 'fd-t5';
};

export default function FridayDeploy() {
  const [courage, setCourage] = useState(20);
  const [shaking, setShaking] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const audioCtxRef = useRef(null);
  const timeoutRef = useRef(0);

  const today = useMemo(() => new Date(), []);
  const isFriday = today.getDay() === 5;
  const dayName = DAY_NAMES[today.getDay()];

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const ensureAudio = () => {
    if (!audioCtxRef.current) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtxRef.current = new AC();
      } catch (e) { /* ignore */ }
    }
    const ac = audioCtxRef.current;
    if (ac && ac.state === 'suspended') ac.resume();
  };

  const thud = () => {
    const ac = audioCtxRef.current;
    if (!ac) return;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.32);
  };

  const ding = (kind) => {
    const ac = audioCtxRef.current;
    if (!ac) return;
    const t = ac.currentTime;
    const freq = kind === 'yes' ? 880 : kind === 'maybe' ? 440 : 196;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = kind === 'yes' ? 'triangle' : 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.7);
  };

  const handleShake = () => {
    if (shaking) return;
    ensureAudio();
    thud();
    setVerdict(null);
    setShaking(true);
    timeoutRef.current = setTimeout(() => {
      const v = pickVerdict(courage);
      setVerdict(v);
      ding(v.kind);
      setShaking(false);
    }, 1100);
  };

  const tier = tierClass(courage);

  return (
    <main className={`friday-deploy ${tier}`}>
      <div className="fd-header">
        <h1>It’s {isFriday ? 'Friday' : `${dayName} (not Friday)`} — Should I Deploy?</h1>
        <p className="fd-sub">
          {isFriday
            ? 'Consult the orb. The orb does not care about your sprint goals.'
            : 'It’s not even Friday. The orb will judge you accordingly.'}
        </p>
      </div>

      <button
        type="button"
        className={`fd-ball ${shaking ? 'shake' : ''} ${verdict ? `reveal ${verdict.kind}` : ''}`}
        onClick={handleShake}
        aria-label="Ask the 8-ball"
      >
        <div className="fd-ball__highlight" aria-hidden />
        <div className="fd-ball__window">
          <div className="fd-ball__triangle">
            {shaking && <span className="fd-dots">···</span>}
            {!shaking && verdict && <span className="fd-text">{verdict.text}</span>}
            {!shaking && !verdict && <span className="fd-prompt">TAP</span>}
          </div>
        </div>
      </button>

      <div className="fd-dial">
        <div className="fd-dial__head">
          <label htmlFor="fd-courage">Deploy courage</label>
          <span className="fd-dial__readout">{courage}%</span>
          <span className="fd-dial__label">{courageLabel(courage)}</span>
        </div>
        <input
          id="fd-courage"
          type="range"
          min="0"
          max="100"
          value={courage}
          onChange={(e) => setCourage(parseInt(e.target.value, 10))}
        />
        <p className="fd-dial__hint">
          Higher courage = higher chance of a chaotic green-light. Still mostly no.
        </p>
      </div>

      <p className="fd-footnote">No deploys were harmed in the making of this tool.</p>
    </main>
  );
}

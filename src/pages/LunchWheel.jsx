import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../styles/lunch-wheel.css';

const SPOTS = [
  { name: 'Long Chim',           note: 'Thai street food, State Buildings' },
  { name: 'Petition Kitchen',    note: 'Modern bistro, St Georges Tce' },
  { name: 'Print Hall',          note: 'Multi-level icon, Brookfield Place' },
  { name: 'Light Years',         note: 'Modern Asian diner, 140 William St' },
  { name: 'Lalla Rookh',         note: 'Italian wine bar, St Georges Tce' },
  { name: 'Hifumiya',            note: 'Udon noodle house, Murray St' },
  { name: 'Le Vietnam',          note: 'Banh mi heaven, Barrack St' },
  { name: 'Toastface Grillah',   note: 'Grilled cheese, Barrack St' },
  { name: 'Tak Chee House',      note: 'Malaysian, William St' },
  { name: 'Old Faithful',        note: 'BBQ smokehouse, King St' },
  { name: 'Angel Falls Grill',   note: 'Venezuelan, Shafto Lane' },
  { name: 'Bivouac Canteen',     note: 'Levantine bowls, William St' },
  { name: 'Pleased to Meet You', note: 'Asian small plates, Aberdeen St' },
  { name: 'Si Paradiso',         note: 'Pizza & cocktails, Beaufort St' },
  { name: 'Short Order',         note: "Perth's best burgers, Hay St" },
  { name: 'Neighbourhood Bagel', note: 'NYC-style bagels, St Georges Tce' },
];

const TIERS = [
  { max: 10,  cls: 'ob-0', name: 'Library Mode' },
  { max: 30,  cls: 'ob-1', name: 'Polite' },
  { max: 50,  cls: 'ob-2', name: 'Birthday Party' },
  { max: 70,  cls: 'ob-3', name: 'Carnival' },
  { max: 90,  cls: 'ob-4', name: 'Gameshow' },
  { max: 100, cls: 'ob-5', name: 'SENSORY ASSAULT' },
];

const PALETTE_BRIGHT = [
  '#FF0080', '#FFD700', '#00FFFF', '#00FF00',
  '#FF4500', '#FF69B4', '#1E90FF', '#FFFF00',
  '#FF1493', '#00FA9A', '#FF6347', '#9400D3',
  '#00BFFF', '#ADFF2F', '#FF8C00', '#DC143C',
];
const PALETTE_MUTED = [
  '#6c8ebf', '#a3b89c', '#d4a373', '#b78cb8',
  '#7ab7c4', '#c4a4a4', '#9ab87a', '#c4b87a',
  '#a47ac4', '#7ac4a4', '#c47a7a', '#7a8ec4',
  '#b8b87a', '#b87a8e', '#7ac4b8', '#c47ab8',
];

const EMOJI = ['🍔','🍕','🌮','🍣','🍜','🍱','🥟','🍝','🥪','🌯','🍤','🥗','🍛','🍩','🎉','💰','⭐','🎰','🎊','🔥'];

const tierFor = (v) => TIERS.find((t) => v <= t.max);

const titleFor = (v) => {
  if (v < 20) return 'Perth CBD Lunch Picker';
  if (v < 50) return 'Perth CBD Lunch Spinner';
  if (v < 80) return 'PERTH CBD LUNCH WHEEL!!!';
  return '!!! PERTH CBD LUNCH WHEEL OF DESTINY !!!';
};

const Bulbs = ({ count }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="bulb" />
    ))}
  </>
);

export default function LunchWheel() {
  const [obSlider, setObSlider] = useState(75);
  const [winner, setWinner] = useState(null);
  const [spinning, setSpinning] = useState(false);

  const wrapperRef = useRef(null);
  const wheelRef = useRef(null);
  const confettiRef = useRef(null);
  const angleRef = useRef(0);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(0);
  const confettiRafRef = useRef(0);
  const confettiParticlesRef = useRef([]);
  const confettiRunningRef = useRef(false);
  const obRef = useRef(0.75);

  const obn = obSlider / 100;
  obRef.current = obn;
  const tier = tierFor(obSlider);

  // randomize emoji drops once on mount
  const emojiDrops = useMemo(
    () =>
      Array.from({ length: 30 }, () => ({
        char: EMOJI[Math.floor(Math.random() * EMOJI.length)],
        left: Math.random() * 100,
        duration: 3 + Math.random() * 4,
        delay: Math.random() * 5,
      })),
    []
  );

  // ---- audio ----
  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtxRef.current = new AC();
      } catch (e) { /* ignore */ }
    }
    const ac = audioCtxRef.current;
    if (ac && ac.state === 'suspended') ac.resume();
  }, []);

  useEffect(() => {
    document.addEventListener('click', ensureAudio);
    return () => document.removeEventListener('click', ensureAudio);
  }, [ensureAudio]);

  const vol = (v) => (obRef.current < 0.1 ? 0 : v * obRef.current);

  const tick = () => {
    const ac = audioCtxRef.current;
    if (!ac || obRef.current < 0.1) return;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = obRef.current > 0.7 ? 'square' : 'sine';
    o.frequency.setValueAtTime(1200, t);
    o.frequency.exponentialRampToValueAtTime(600, t + 0.05);
    g.gain.setValueAtTime(vol(0.2), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.07);
  };

  const siren = (durationMs) => {
    const ac = audioCtxRef.current;
    if (!ac || obRef.current < 0.85) return;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(440, t);
    for (let i = 0; i < durationMs / 200; i++) {
      o.frequency.linearRampToValueAtTime(880, t + i * 0.2 + 0.1);
      o.frequency.linearRampToValueAtTime(440, t + i * 0.2 + 0.2);
    }
    g.gain.setValueAtTime(vol(0.15), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + durationMs / 1000);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + durationMs / 1000 + 0.05);
  };

  const airhorn = () => {
    const ac = audioCtxRef.current;
    if (!ac) return;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(220, t);
    g.gain.setValueAtTime(vol(0.25), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.55);
    const o2 = ac.createOscillator();
    o2.type = 'sawtooth';
    o2.frequency.setValueAtTime(330, t);
    const g2 = ac.createGain();
    g2.gain.setValueAtTime(vol(0.2), t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o2.connect(g2).connect(ac.destination);
    o2.start(t);
    o2.stop(t + 0.55);
  };

  const fanfare = () => {
    const ac = audioCtxRef.current;
    if (!ac || obRef.current < 0.1) return;
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((freq, i) => {
      const t = ac.currentTime + i * 0.12;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = obRef.current > 0.5 ? 'sawtooth' : 'sine';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol(0.3), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
    if (obRef.current > 0.5) {
      const t2 = ac.currentTime + 0.9;
      const o2 = ac.createOscillator();
      const g2 = ac.createGain();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(80, t2);
      o2.frequency.exponentialRampToValueAtTime(30, t2 + 0.6);
      g2.gain.setValueAtTime(vol(0.6), t2);
      g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.7);
      o2.connect(g2).connect(ac.destination);
      o2.start(t2);
      o2.stop(t2 + 0.8);
    }
    if (obRef.current > 0.85) {
      setTimeout(() => airhorn(), 200);
      setTimeout(() => airhorn(), 700);
    }
  };

  const spinWhirr = (durationMs) => {
    const ac = audioCtxRef.current;
    if (!ac || obRef.current < 0.1) return;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = obRef.current > 0.5 ? 'sawtooth' : 'sine';
    o.frequency.setValueAtTime(400, t);
    o.frequency.exponentialRampToValueAtTime(60, t + durationMs / 1000);
    g.gain.setValueAtTime(vol(0.12), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + durationMs / 1000);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + durationMs / 1000 + 0.1);
  };

  // ---- wheel drawing ----
  const drawWheel = useCallback(() => {
    const canvas = wheelRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const SIZE = canvas.width;
    const R = SIZE / 2;
    const N = SPOTS.length;
    const SEG = (Math.PI * 2) / N;
    const ob = obRef.current;
    const colors = ob < 0.3 ? PALETTE_MUTED : PALETTE_BRIGHT;

    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.save();
    ctx.translate(R, R);
    ctx.rotate(angleRef.current);

    for (let i = 0; i < N; i++) {
      const start = i * SEG - Math.PI / 2;
      const end = start + SEG;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R - 8, start, end);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = ob < 0.2 ? '#ddd' : '#fff';
      ctx.lineWidth = ob < 0.2 ? 1 : 3;
      ctx.stroke();

      ctx.save();
      ctx.rotate(start + SEG / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ob < 0.2 ? '#222' : '#fff';
      ctx.font =
        (ob < 0.2 ? '500 ' : 'bold ') +
        '20px ' +
        (ob < 0.2 ? 'Helvetica, Arial, sans-serif' : 'Impact, Arial Black, sans-serif');
      if (ob >= 0.2) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.strokeText(SPOTS[i].name.toUpperCase(), R - 25, 0);
      }
      ctx.fillText(ob < 0.2 ? SPOTS[i].name : SPOTS[i].name.toUpperCase(), R - 25, 0);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, R - 6, 0, Math.PI * 2);
    ctx.strokeStyle = ob < 0.2 ? '#aaa' : '#fff';
    ctx.lineWidth = ob < 0.2 ? 2 : 10;
    ctx.stroke();
    ctx.restore();
  }, []);

  // Redraw and push CSS vars when slider changes
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (wrapper) {
      const bgSpeed = Math.max(0.15, 0.8 - obn * 0.7);
      wrapper.style.setProperty('--bg-speed', bgSpeed + 's');
      wrapper.style.setProperty('--bulb-speed', bgSpeed + 0.1 + 's');
      wrapper.style.setProperty('--hue-speed', 4 - obn * 3 + 's');
    }
    drawWheel();
  }, [obn, drawWheel]);

  // ---- confetti ----
  const animateConfetti = useCallback(() => {
    if (!confettiRunningRef.current) return;
    const conf = confettiRef.current;
    if (!conf) return;
    const cctx = conf.getContext('2d');
    cctx.clearRect(0, 0, conf.width, conf.height);
    confettiParticlesRef.current.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.rot += p.vr;
      if (p.y > conf.height + 30) {
        p.y = -20;
        p.x = Math.random() * conf.width;
        p.vy = 2 + Math.random() * 4;
      }
      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.fillStyle = p.color;
      cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      cctx.restore();
    });
    confettiRafRef.current = requestAnimationFrame(animateConfetti);
  }, []);

  const launchConfetti = useCallback(() => {
    const conf = confettiRef.current;
    if (!conf) return;
    conf.width = window.innerWidth;
    conf.height = window.innerHeight;
    const ob = obRef.current;
    const count = Math.floor(50 + ob * 300);
    const particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * conf.width,
        y: -20 - Math.random() * conf.height,
        vx: (Math.random() - 0.5) * (3 + ob * 6),
        vy: 2 + Math.random() * (3 + ob * 4),
        size: 5 + Math.random() * (5 + ob * 6),
        color: PALETTE_BRIGHT[Math.floor(Math.random() * PALETTE_BRIGHT.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
      });
    }
    confettiParticlesRef.current = particles;
    confettiRunningRef.current = true;
    animateConfetti();
  }, [animateConfetti]);

  const stopConfetti = useCallback(() => {
    confettiRunningRef.current = false;
    cancelAnimationFrame(confettiRafRef.current);
    const conf = confettiRef.current;
    if (conf) {
      const cctx = conf.getContext('2d');
      cctx.clearRect(0, 0, conf.width, conf.height);
    }
  }, []);

  // Trigger confetti when winner appears (and only then — canvas is laid out)
  useEffect(() => {
    if (winner && obRef.current > 0.2) {
      launchConfetti();
    } else {
      stopConfetti();
    }
  }, [winner, launchConfetti, stopConfetti]);

  // keep confetti canvas sized
  useEffect(() => {
    const resize = () => {
      const conf = confettiRef.current;
      if (!conf) return;
      conf.width = window.innerWidth;
      conf.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // unmount cleanup
  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(confettiRafRef.current);
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) { /* ignore */ }
        audioCtxRef.current = null;
      }
    };
  }, []);

  // ---- spin ----
  const handleSpin = () => {
    if (spinning) return;
    ensureAudio();
    setSpinning(true);

    const N = SPOTS.length;
    const SEG = (Math.PI * 2) / N;
    const turns = 6 + Math.random() * 4;
    const targetIdx = Math.floor(Math.random() * N);
    const targetAngle = Math.PI * 2 * turns + (Math.PI * 2 - (targetIdx * SEG + SEG / 2));
    const startAngle = angleRef.current % (Math.PI * 2);
    const totalDelta = targetAngle;
    const duration = 5500;
    const startTime = performance.now();

    spinWhirr(duration);
    if (obRef.current > 0.85) siren(duration);

    let lastTickWedge = -1;
    const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

    const frame = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(t);
      angleRef.current = startAngle + totalDelta * eased;
      drawWheel();

      const normalized =
        (((-angleRef.current - Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const wedge = Math.floor(normalized / SEG);
      if (wedge !== lastTickWedge) {
        tick();
        lastTickWedge = wedge;
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        setWinner(SPOTS[targetIdx]);
        fanfare();
        setSpinning(false);
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  const handleClose = () => {
    setWinner(null);
  };

  const winnerName = winner ? winner.name + (obn > 0.5 ? '!' : '') : '???';

  return (
    <div ref={wrapperRef} className={`lunch-wheel ${tier.cls}`}>
      <div className="strobe" />

      <div className="emoji-rain">
        {emojiDrops.map((d, i) => (
          <div
            key={i}
            className="emoji-drop"
            style={{
              left: d.left + 'vw',
              animationDuration: d.duration + 's',
              animationDelay: d.delay + 's',
            }}
          >
            {d.char}
          </div>
        ))}
      </div>

      <div className="marquee top">
        <div className="marquee-track">
          ★ LUNCH TIME ★ LUNCH TIME ★ LUNCH TIME ★ FEED ME ★ LUNCH TIME ★ SPIN IT ★ LUNCH TIME ★ HUNGRY ★ LUNCH TIME ★ LUNCH TIME ★
        </div>
      </div>
      <div className="marquee bottom">
        <div className="marquee-track">
          ⚔ WHEEL OF DESTINY ⚔ PICK A SPOT ⚔ BIG WINNER ⚔ ROUND AND ROUND ⚔ FORTUNE AWAITS ⚔ WHERE WE EATIN ⚔ WHEEL OF DESTINY ⚔
        </div>
      </div>

      <div className="lights top"><Bulbs count={30} /></div>
      <div className="lights bottom"><Bulbs count={30} /></div>
      <div className="lights side left"><Bulbs count={25} /></div>
      <div className="lights side right"><Bulbs count={25} /></div>

      <div className="shaker">
        <h1>{titleFor(obSlider)}</h1>

        <div className="control">
          <label htmlFor="obSlider">Obnoxiousness</label>
          <input
            type="range"
            id="obSlider"
            min="0"
            max="100"
            value={obSlider}
            onChange={(e) => setObSlider(parseInt(e.target.value, 10))}
          />
          <span className="ob-readout">{obSlider}%</span>
          <span className="ob-tier">{tier.name}</span>
        </div>

        <div className="wheel-wrap">
          <div className="pointer" />
          <canvas ref={wheelRef} id="lw-wheel" width="520" height="520" />
          <div className="hub" />
        </div>

        <button id="lw-spinBtn" onClick={handleSpin} disabled={spinning}>
          SPIN IT!!!
        </button>
        <div className="hint">Click anywhere once to enable sound</div>
      </div>

      <div className={`winner ${winner ? 'show' : ''}`}>
        <canvas ref={confettiRef} id="lw-confetti" />
        <div className="winner-card">
          <div className="winner-label">TODAY YOU EAT AT...</div>
          <div className="winner-name">{winnerName}</div>
          <div className="winner-sub">{winner?.note || ''}</div>
          <button id="lw-closeBtn" onClick={handleClose}>SPIN AGAIN</button>
        </div>
      </div>
    </div>
  );
}

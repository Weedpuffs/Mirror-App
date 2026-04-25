import { useState, useEffect, useRef, useMemo } from "react";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=DM+Mono:wght@300;400;500&family=Cinzel:wght@400;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;}
::-webkit-scrollbar{width:2px;}::-webkit-scrollbar-thumb{background:rgba(0,229,204,.2);border-radius:1px;}
@keyframes fu{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}
@keyframes fi{from{opacity:0}to{opacity:1}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes glow{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes breathe{0%,100%{transform:scale(1);opacity:.7}50%{transform:scale(1.04);opacity:1}}
.fu{animation:fu .85s cubic-bezier(.16,1,.3,1) both}
.fu1{animation:fu .85s cubic-bezier(.16,1,.3,1) .1s both}
.fu2{animation:fu .85s cubic-bezier(.16,1,.3,1) .2s both}
.fu3{animation:fu .85s cubic-bezier(.16,1,.3,1) .32s both}
.fu4{animation:fu .85s cubic-bezier(.16,1,.3,1) .44s both}
.fu5{animation:fu .85s cubic-bezier(.16,1,.3,1) .56s both}
.fu6{animation:fu .85s cubic-bezier(.16,1,.3,1) .68s both}
.breathe{animation:breathe 3s ease infinite;}
.opt{
  cursor:pointer;transition:all .18s ease;
  border:1px solid rgba(255,255,255,.07);border-radius:10px;
  padding:15px 20px;background:rgba(255,255,255,.02);margin-bottom:10px;
  display:flex;align-items:flex-start;gap:14px;
}
.opt:hover{border-color:rgba(0,229,204,.35);background:rgba(0,229,204,.05);transform:translateX(6px);}
.opt.sel{border-color:rgba(0,229,204,.6);background:rgba(0,229,204,.09);transform:translateX(6px);}
`;

const DIMS = [
  {
    id:'presence', label:'PRESENCE', short:'PRES', color:'#00E5CC',
    desc:'Capacity to inhabit the present moment',
    highInsight:"You inhabit time differently from most. There is something unusually complete in your attention — the people around you feel it as a rare quality of contact.",
    lowInsight:"You are largely absent from your own life. The actual moment — where everything real is happening — passes mostly unseen while the mind runs its loops.",
  },
  {
    id:'reactivity', label:'STILLNESS UNDER FIRE', short:'STLF', color:'#7B8FF5',
    desc:'Ability to respond rather than automatically react',
    highInsight:"You have developed real emotional regulation. Your responses come from awareness rather than compulsion — a quality that makes you a genuinely grounding presence.",
    lowInsight:"You are still largely at the mercy of what triggers you. The patterns fire faster than the awareness that could redirect them. The body is running an older program.",
  },
  {
    id:'identity', label:'IDENTITY FREEDOM', short:'IDNT', color:'#F0A500',
    desc:'Freedom from the grip of constructed self-concept',
    highInsight:"You hold your self-concept loosely. Roles and labels are costumes you wear, not conditions of your existence. This is genuine psychological freedom — rare and hard-won.",
    lowInsight:"Your identity is doing the living for you. The labels you carry feel like skin rather than clothing. Without them, the question of who you are becomes urgent and uncomfortable.",
  },
  {
    id:'emotional', label:'EMOTIONAL HONESTY', short:'EMOT', color:'#FF6B8A',
    desc:'Authenticity and depth of felt experience',
    highInsight:"You have real access to your own interior. You feel the full range without collapsing into it or pushing it away. This depth is both rare and quietly magnetic.",
    lowInsight:"You are largely estranged from your own felt experience — through suppression, performance, or the habit of not looking too closely. The cost is a life that feels slightly unreal.",
  },
  {
    id:'fear', label:'FEARLESS LIVING', short:'FEAR', color:'#B085FF',
    desc:'Living from love and values rather than fear',
    highInsight:"Fear is present, but it doesn't make your decisions. You have found a way to act from something deeper — curiosity, love, values. This is a significant inner achievement.",
    lowInsight:"Fear is the primary architect of your choices. The strategies are intelligent and often invisible, but they are there — in what you avoid, in how much energy goes into protection.",
  },
  {
    id:'relational', label:'RELATIONAL DEPTH', short:'RLTN', color:'#5CC8FF',
    desc:'Capacity for genuine contact with others',
    highInsight:"You offer rare things in relationships: real contact, honest presence, the willingness to be known. These qualities are magnetic — and the cost is worth it.",
    lowInsight:"You maintain relationships largely from behind glass — managed, safe, performance-oriented. Real contact requires something to be at risk. Right now, very little is.",
  },
  {
    id:'inner', label:'INNER VOICE QUALITY', short:'INNR', color:'#FF8C4B',
    desc:'Nature and compassion of self-dialogue',
    highInsight:"The voice inside you has grown kinder — through practice, or through suffering that eventually softened you. Either way, it is doing something important: it is letting you live.",
    lowInsight:"You carry an inner critic that belongs to someone else — absorbed early, without your consent. Outdated software still running in the background, distorting your choices.",
  },
  {
    id:'stillness', label:'STILLNESS', short:'STLN', color:'#4BFF91',
    desc:'Comfort with emptiness, silence, and non-doing',
    highInsight:"You have found a relationship with silence that most people spend their lives avoiding. Emptiness doesn't frighten you. This is one of the most liberating things a human being can develop.",
    lowInsight:"You are running from the empty space. The constant filling of time with noise and input is not productivity — it is avoidance of what waits in the silence. Something is asking to be heard.",
  },
];

const QS = [
  {d:'presence', q:"When someone speaks to you, where is your attention?", o:[
    {t:"Already elsewhere — composing my reply, thinking of something else",s:1},
    {t:"Half there. I catch the shape of what they say, rarely the substance",s:2},
    {t:"Mostly listening, but my mind wanders in and out",s:3},
    {t:"Present with occasional drift — I notice when I leave and return",s:4},
    {t:"Fully there. Their words are the only thing happening",s:5},
  ]},
  {d:'presence', q:"In a quiet room with nothing to do, what happens inside you?", o:[
    {t:"I reach for my phone within the first minute",s:1},
    {t:"Discomfort arrives quickly. Stillness feels like wasted time",s:2},
    {t:"I can sit for a while, but restlessness builds",s:3},
    {t:"I find it restful. I can settle without needing a task",s:4},
    {t:"I feel most like myself in emptiness",s:5},
  ]},
  {d:'presence', q:"How often do you feel truly HERE — not mentally somewhere else?", o:[
    {t:"Rarely. I almost always live in a thought-version of reality",s:1},
    {t:"Occasionally, in brief flashes that pass quickly",s:2},
    {t:"Sometimes — during certain activities or conversations",s:3},
    {t:"Often. I've cultivated this deliberately",s:4},
    {t:"This moment is the only place I actually live",s:5},
  ]},
  {d:'reactivity', q:"When someone criticizes you, what happens in your body first?", o:[
    {t:"It contracts — jaw, chest, stomach. The response fires before thinking",s:1},
    {t:"A sharp internal heat. I contain it, but it works beneath the surface",s:2},
    {t:"Some stirring — I feel it, but it doesn't take over",s:3},
    {t:"Mild interest. I notice it lands, but I stay mostly steady",s:4},
    {t:"Openness. Criticism is information — the body doesn't need to brace",s:5},
  ]},
  {d:'reactivity', q:"After emotional upset, how long until you return to center?", o:[
    {t:"Days. Sometimes longer. The wound stays open and replays",s:1},
    {t:"Hours of internal commentary and rumination",s:2},
    {t:"An hour or so — I stabilize gradually",s:3},
    {t:"A few minutes of conscious settling",s:4},
    {t:"Almost immediately — center is always close",s:5},
  ]},
  {d:'reactivity', q:"When plans change unexpectedly, your first internal experience is...", o:[
    {t:"Destabilization. Upset that lasts hours and colors the day",s:1},
    {t:"Real irritation that takes deliberate effort to contain",s:2},
    {t:"Brief discomfort, then I adjust",s:3},
    {t:"Mild preference for what was — but I flow without resistance",s:4},
    {t:"Change is just change. No strong grip on the version that was",s:5},
  ]},
  {d:'identity', q:"If your title, role, and reputation were stripped away — what remains?", o:[
    {t:"Very little. Most of what I call 'me' lives in those things",s:1},
    {t:"I would feel genuinely hollow",s:2},
    {t:"I'd struggle for a while before finding ground beneath the loss",s:3},
    {t:"I'd miss them, but I know I'm more than those things",s:4},
    {t:"Fully intact. Labels never reached the real thing",s:5},
  ]},
  {d:'identity', q:"When someone sees you differently than you see yourself...", o:[
    {t:"I need to correct them. The dissonance is almost unbearable",s:1},
    {t:"I feel unseen and quietly withdraw",s:2},
    {t:"It bothers me, but I eventually release it",s:3},
    {t:"I get curious about what they're seeing",s:4},
    {t:"I find it interesting — informative data about both of us",s:5},
  ]},
  {d:'identity', q:"When your beliefs are challenged with strong evidence, you...", o:[
    {t:"Look for flaws in the evidence. The belief must survive",s:1},
    {t:"Feel defensive, though I try not to show it",s:2},
    {t:"Listen, but am genuinely slow to update",s:3},
    {t:"Update when the evidence is compelling enough",s:4},
    {t:"Actively seek to have my beliefs broken open — that's the point",s:5},
  ]},
  {d:'emotional', q:"How often do you say 'I'm fine' when you're not?", o:[
    {t:"Almost always. Honesty about struggle feels like weakness",s:1},
    {t:"Usually — vulnerability introduces too much risk",s:2},
    {t:"Sometimes, depending on who's asking and what's at stake",s:3},
    {t:"Rarely — I try to be honest about what's actually happening",s:4},
    {t:"Almost never. Hiding costs more than sharing",s:5},
  ]},
  {d:'emotional', q:"When someone near you is in genuine pain, you...", o:[
    {t:"Feel overwhelmed and immediately move to fix or minimize it",s:1},
    {t:"Get uncomfortable and deflect — solutions feel safer than presence",s:2},
    {t:"Try to comfort, but struggle to simply sit without resolving",s:3},
    {t:"Can mostly be present without needing to fix anything",s:4},
    {t:"Can hold the space completely — their pain needs only witness",s:5},
  ]},
  {d:'emotional', q:"How often do you experience emotions you cannot name?", o:[
    {t:"I prefer not to examine feelings too closely",s:1},
    {t:"Rarely — I know what I'm feeling and keep it categorized",s:2},
    {t:"Sometimes — there are feelings I can't quite identify",s:3},
    {t:"Often — emotions are complex and I'm curious about that",s:4},
    {t:"Frequently — I sit with unnamed feelings as part of being alive",s:5},
  ]},
  {d:'fear', q:"Most of your daily decisions are driven by...", o:[
    {t:"Avoiding failure, embarrassment, or disapproval",s:1},
    {t:"Keeping things safe and predictable above all else",s:2},
    {t:"A genuine mix — fear and real desire both pull",s:3},
    {t:"Mostly what feels meaningful or aligned with who I want to be",s:4},
    {t:"Curiosity, values, love — fear is background noise, not the driver",s:5},
  ]},
  {d:'fear', q:"Situations where your inadequacy might become visible...", o:[
    {t:"I avoid them actively and systematically",s:1},
    {t:"I enter only with heavy preparation as armor",s:2},
    {t:"I enter nervously but push through each time",s:3},
    {t:"They make me uncomfortable — but I lean in, knowing growth is there",s:4},
    {t:"I seek them. That's where the real thing lives",s:5},
  ]},
  {d:'fear', q:"What frightens you more — being forgotten, or being truly seen?", o:[
    {t:"Being forgotten. Invisibility feels like erasure",s:1},
    {t:"Being truly seen — and found insufficient",s:2},
    {t:"Both honestly, in roughly equal measure",s:3},
    {t:"Neither very much anymore. I've sat with both",s:4},
    {t:"Neither. I've seen through the self that once feared these things",s:5},
  ]},
  {d:'relational', q:"How many people truly know what you're struggling with right now?", o:[
    {t:"Zero. I handle things alone — it feels cleaner that way",s:1},
    {t:"One, and even they don't know the full shape of it",s:2},
    {t:"One or two people know some of it",s:3},
    {t:"A few people genuinely know — I've shared honestly",s:4},
    {t:"Several. I live with open hands — nothing needs to stay hidden",s:5},
  ]},
  {d:'relational', q:"In relationships, how often do you perform a version of yourself?", o:[
    {t:"Almost always. Authentic exposure feels too dangerous",s:1},
    {t:"Often — I carefully manage what people see of me",s:2},
    {t:"Sometimes — with certain people I can drop the performance",s:3},
    {t:"Rarely. I mostly show up as I actually am",s:4},
    {t:"Almost never. Performance exhausts me far more than honesty does",s:5},
  ]},
  {d:'relational', q:"When someone truly sees you — all of you — your first impulse is...", o:[
    {t:"To close, explain myself, or redirect their attention",s:1},
    {t:"Discomfort and self-consciousness",s:2},
    {t:"A split — part of me wants it, part of me recoils",s:3},
    {t:"To lean in, though it takes courage each time",s:4},
    {t:"Relief. Being fully seen is what I most need and rarely ask for",s:5},
  ]},
  {d:'inner', q:"Your inner voice speaks to you mostly in...", o:[
    {t:"Criticism, judgment, comparison, and never-enough",s:1},
    {t:"Worry, warning, and anticipation of threat",s:2},
    {t:"A mixture — sometimes kind, sometimes harsh",s:3},
    {t:"Observation and gentle, honest inquiry",s:4},
    {t:"Warmth, curiosity, and something that feels like compassion",s:5},
  ]},
  {d:'inner', q:"After a mistake, the inner commentary lasts...", o:[
    {t:"Days or weeks. It loops. It doesn't forgive easily",s:1},
    {t:"Hours of self-analysis, blame, and repair-planning",s:2},
    {t:"An hour or so — I let it go eventually",s:3},
    {t:"I note it, learn what I need, and release fairly quickly",s:4},
    {t:"Almost immediately — I've seen who's doing the commenting",s:5},
  ]},
  {d:'inner', q:"If your inner voice were a person, it would sound most like...", o:[
    {t:"A critical parent or the harshest teacher I ever had",s:1},
    {t:"The accumulated expectations of society, absorbed without consent",s:2},
    {t:"A worried friend who means well but catastrophizes",s:3},
    {t:"A neutral, sometimes encouraging observer",s:4},
    {t:"Something genuinely mine — quiet, clear, not borrowed from anyone",s:5},
  ]},
  {d:'stillness', q:"When there is truly nothing to do — no task, no purpose — you feel...", o:[
    {t:"Anxious. Purposelessness feels dangerous or wrong",s:1},
    {t:"The urge to fill the space arrives almost instantly",s:2},
    {t:"Okay for a while, but discomfort builds",s:3},
    {t:"Restful. There is real value in doing nothing",s:4},
    {t:"Most like myself. Emptiness is where I live",s:5},
  ]},
  {d:'stillness', q:"True silence — no device, no music, no input. When did you last feel ease in it?", o:[
    {t:"I genuinely cannot remember",s:1},
    {t:"Months ago, and even then I was restless inside it",s:2},
    {t:"Occasionally — when I deliberately try to unplug",s:3},
    {t:"Regularly — I create these pockets intentionally",s:4},
    {t:"I live close to silence even inside noise",s:5},
  ]},
  {d:'stillness', q:"When no one is watching — no witness, no recognition — you feel...", o:[
    {t:"Slightly less real. The witness gives me substance",s:1},
    {t:"I sometimes wonder if what I do matters without an audience",s:2},
    {t:"Neutral. I carry on as before",s:3},
    {t:"Freer. The performance drops and something relaxes",s:4},
    {t:"Most fully alive. Existence needs no witness to be real",s:5},
  ]},
];

const ARCHETYPES = [
  {
    min:0, max:25, name:"The Constructed Self", sub:"Deeply identified with conditioned patterns", color:"#F0A500",
    body:"You are living primarily as the identity you inherited — shaped by conditioning, fear, approval-seeking, and stories handed to you without your consent. This is not a failure. It is the default operating mode of almost every human being alive. The constructed self is elaborate, intelligent, and extraordinarily convincing. What makes you remarkable is that you are here, asking this question at all. That impulse toward self-knowing is itself the thing the constructed self cannot produce.",
  },
  {
    min:26, max:45, name:"The Awakening Sleeper", sub:"Beginning to sense what lies beneath", color:"#7B8FF5",
    body:"Something has begun to stir in you. You have tasted — perhaps briefly, perhaps recently — the difference between the constructed self and the one watching it. You still operate significantly from conditioned patterns, but part of you has started to notice this happening. That noticing is everything. The gap between who you are and who you think you are is beginning to become visible. In that gap, the real work begins.",
  },
  {
    min:46, max:62, name:"The Seeker", sub:"Genuine inquiry has taken root", color:"#5CC8FF",
    body:"You are in active dialogue with yourself. You have seen enough to know the constructed self is not the whole story, and you are searching — sometimes desperately, sometimes patiently — for what is underneath it. You experience both your own depth and the grip of your conditioning, often in the same moment. The seeking itself is your most important quality. The danger at your stage is that seeking becomes another identity.",
  },
  {
    min:63, max:78, name:"The Witness", sub:"Meaningful distance from what you observe", color:"#00E5CC",
    body:"You have developed a real capacity to observe yourself without fully collapsing into what you observe. Emotions arise and you can watch them. Stories play and you know — at least partially — that they are stories. The conditioned self still operates, but there is something in you no longer fully captured by it. This distance is not detachment — it is clarity. You are learning to live as the one who sees, rather than as everything seen.",
  },
  {
    min:79, max:100, name:"The Presence", sub:"Living as awareness behind all patterns", color:"#4BFF91",
    body:"You are living, most of the time, as the awareness that holds all patterns rather than as the patterns themselves. Fear still arises, but it doesn't drive. Identity exists, but loosely — like a garment rather than a skin. You meet life with an openness that is not manufactured or performed. This is not the end of the journey. This is what the journey looks like when the traveler begins to dissolve into what they were always searching for.",
  },
];

function computeScores(answers) {
  const dimScores = {};
  DIMS.forEach(d => {
    const indices = QS.reduce((acc, q, i) => q.d === d.id ? [...acc, i] : acc, []);
    const vals = indices.map(i => answers[i]).filter(v => v !== undefined);
    if (!vals.length) { dimScores[d.id] = 0; return; }
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    dimScores[d.id] = Math.round((avg - 1) / 4 * 100);
  });
  const overall = Math.round(Object.values(dimScores).reduce((a, b) => a + b, 0) / DIMS.length);
  return { dims: dimScores, overall };
}

function getArchetype(score) {
  return ARCHETYPES.find(a => score >= a.min && score <= a.max) || ARCHETYPES[0];
}

// ─── PARTICLES ───────────────────────────────────────────────────────────────
function Particles() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0;
    const resize = () => { W = window.innerWidth; H = window.innerHeight; canvas.width = W; canvas.height = H; };
    resize(); window.addEventListener('resize', resize);
    const N = 60;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
      r: Math.random() * 1.4 + .4
    }));
    let raf;
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.hypot(dx, dy);
        if (d < 105) { ctx.strokeStyle = `rgba(0,229,204,${(1 - d / 105) * .09})`; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
      }
      pts.forEach(p => {
        ctx.fillStyle = 'rgba(0,229,204,.38)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none', opacity: .65 }} />;
}

// ─── RADAR CHART ─────────────────────────────────────────────────────────────
function RadarChart({ scores, size = 290 }) {
  const cx = size / 2, cy = size / 2, R = size * .36, N = DIMS.length;
  const pt = (i, val) => {
    const a = (i * 2 * Math.PI / N) - Math.PI / 2;
    const d = (val / 100) * R;
    return [cx + d * Math.cos(a), cy + d * Math.sin(a)];
  };
  const pts = DIMS.map((d, i) => pt(i, scores[d.id] || 0));
  const pathD = pts.reduce((acc, [x, y], i) => acc + (i === 0 ? `M${x},${y}` : `L${x},${y}`), '') + 'Z';
  const grids = [25, 50, 75, 100];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      <defs>
        <filter id="rd1"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="rd2"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <radialGradient id="rfill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0,229,204,.15)" />
          <stop offset="100%" stopColor="rgba(0,229,204,.03)" />
        </radialGradient>
      </defs>
      {grids.map(g => (
        <polygon key={g} points={DIMS.map((_, i) => pt(i, g).join(',')).join(' ')}
          fill="none" stroke={g === 100 ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.04)'} strokeWidth=".6" />
      ))}
      {DIMS.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,.07)" strokeWidth=".5" />;
      })}
      <path d={pathD} fill="url(#rfill)" stroke="rgba(0,229,204,.55)" strokeWidth="1.8" filter="url(#rd1)" />
      {DIMS.map((d, i) => {
        const [x, y] = pts[i];
        return <circle key={d.id} cx={x} cy={y} r="4" fill={d.color} filter="url(#rd2)" opacity=".9" />;
      })}
      {DIMS.map((d, i) => {
        const a = (i * 2 * Math.PI / N) - Math.PI / 2;
        const lr = R + 24;
        const lx = cx + lr * Math.cos(a), ly = cy + lr * Math.sin(a);
        return (
          <text key={d.id} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle"
            fill={d.color} fontSize="6.2" fontFamily="'DM Mono',monospace" opacity=".85" letterSpacing=".1em">
            {d.short}
          </text>
        );
      })}
    </svg>
  );
}

// ─── LANDING ─────────────────────────────────────────────────────────────────
function Landing({ onStart }) {
  const [hov, setHov] = useState(false);
  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', textAlign: 'center' }}>
      <div className="fu" style={{ fontFamily: "'DM Mono',monospace", fontSize: '9px', letterSpacing: '.5em', color: 'rgba(0,229,204,.5)', marginBottom: '52px', textTransform: 'uppercase' }}>
        PSYCHOLOGICAL CARTOGRAPHY · INSTRUMENT 01
      </div>

      <div className="fu1" style={{ position: 'relative', marginBottom: '28px' }}>
        <h1 style={{ fontFamily: "'Cinzel',serif", fontSize: 'clamp(78px,15vw,148px)', letterSpacing: '.12em', color: '#F5F0E8', lineHeight: 1, fontWeight: 400, position: 'relative', zIndex: 1 }}>
          MIRROR
        </h1>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '120%', height: '160%', background: 'radial-gradient(ellipse,rgba(0,229,204,.07) 0%,transparent 65%)', pointerEvents: 'none' }} />
      </div>

      <p className="fu2" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(17px,2.5vw,22px)', color: 'rgba(245,240,232,.55)', maxWidth: '460px', lineHeight: 1.8, fontStyle: 'italic', marginBottom: '56px', letterSpacing: '.01em' }}>
        An honest investigation into your psychological structure — and what is actually living your life
      </p>

      <div className="fu3" style={{ display: 'flex', gap: '40px', marginBottom: '56px' }}>
        {[['24', 'QUESTIONS'], ['8', 'DIMENSIONS'], ['5', 'ARCHETYPES']].map(([n, l]) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '28px', color: 'rgba(245,240,232,.8)', fontWeight: 300, lineHeight: 1 }}>{n}</div>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: '8px', letterSpacing: '.25em', color: 'rgba(255,255,255,.25)', marginTop: '6px', textTransform: 'uppercase' }}>{l}</div>
          </div>
        ))}
      </div>

      <button className="fu4 breathe" onClick={onStart}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        style={{
          background: hov ? 'rgba(0,229,204,.09)' : 'transparent',
          border: `1px solid ${hov ? 'rgba(0,229,204,.8)' : 'rgba(0,229,204,.4)'}`,
          color: '#00E5CC', fontFamily: "'DM Mono',monospace", fontSize: '10px',
          letterSpacing: '.35em', padding: '16px 52px', cursor: 'pointer',
          textTransform: 'uppercase', transition: 'all .3s ease', borderRadius: '2px',
        }}>
        Begin the Inquiry
      </button>

      <p className="fu5" style={{ marginTop: '28px', fontFamily: "'DM Mono',monospace", fontSize: '8.5px', color: 'rgba(255,255,255,.18)', letterSpacing: '.18em', textTransform: 'uppercase', maxWidth: '300px', lineHeight: 1.8 }}>
        No correct answers. Honest answers only. This mirrors you back to yourself.
      </p>

      <div className="fu6" style={{ position: 'absolute', bottom: '32px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}>
        {DIMS.map(d => (
          <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: d.color, boxShadow: `0 0 6px ${d.color}` }} />
            <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '7.5px', letterSpacing: '.18em', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase' }}>{d.short}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── QUESTIONS ────────────────────────────────────────────────────────────────
function Questions({ qi, q, total, sel, trans, onSel, onNext, answers }) {
  const progress = (qi / total) * 100;
  const dim = DIMS.find(d => d.id === q.d);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const [btnHov, setBtnHov] = useState(false);
  const dimIdx = DIMS.findIndex(d => d.id === q.d);

  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column', maxWidth: '700px', margin: '0 auto', padding: '0 24px' }}>
      {/* Top bar */}
      <div style={{ padding: '28px 0 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,.07)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${progress}%`, background: `linear-gradient(to right,${dim.color}80,${dim.color})`, transition: 'width .6s cubic-bezier(.16,1,.3,1)', boxShadow: `0 0 8px ${dim.color}60` }} />
        </div>
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '9px', color: 'rgba(255,255,255,.28)', letterSpacing: '.22em', whiteSpace: 'nowrap' }}>
          {String(qi + 1).padStart(2, '0')} / {total}
        </span>
      </div>

      {/* Dim indicator dots */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px' }}>
        {DIMS.map((d, i) => (
          <div key={d.id} style={{ flex: 1, height: '2px', borderRadius: '1px', background: i < dimIdx ? 'rgba(255,255,255,.15)' : i === dimIdx ? d.color : 'rgba(255,255,255,.06)', boxShadow: i === dimIdx ? `0 0 6px ${d.color}` : 'none', transition: 'all .4s ease' }} />
        ))}
      </div>

      {/* Dim label */}
      <div style={{ marginBottom: '10px' }}>
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '8.5px', letterSpacing: '.45em', color: dim.color, textTransform: 'uppercase', opacity: .85 }}>
          {dim.label}
        </span>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: trans ? 0 : 1, transform: trans ? 'translateY(14px)' : 'translateY(0)', transition: 'opacity .32s ease, transform .32s ease' }}>
        <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(22px,3.5vw,34px)', fontWeight: 300, color: '#F5F0E8', lineHeight: 1.45, marginBottom: '36px', letterSpacing: '.01em' }}>
          {q.q}
        </h2>

        <div>
          {q.o.map((opt, i) => (
            <div key={i} className={`opt ${sel === opt.s ? 'sel' : ''}`} onClick={() => onSel(opt.s)}>
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '8.5px', letterSpacing: '.2em', color: sel === opt.s ? dim.color : 'rgba(255,255,255,.22)', minWidth: '14px', marginTop: '2px', transition: 'color .18s', fontWeight: 500 }}>{letters[i]}</span>
              <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(15px,2vw,17.5px)', color: sel === opt.s ? '#F5F0E8' : 'rgba(245,240,232,.65)', lineHeight: 1.55, flex: 1, transition: 'color .18s' }}>{opt.t}</span>
              {sel === opt.s && <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: dim.color, boxShadow: `0 0 8px ${dim.color}`, flexShrink: 0, marginTop: '4px' }} />}
            </div>
          ))}
        </div>

        {sel !== null && (
          <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', animation: 'fu .45s cubic-bezier(.16,1,.3,1) both' }}>
            <button onClick={onNext}
              onMouseEnter={() => setBtnHov(true)} onMouseLeave={() => setBtnHov(false)}
              style={{
                background: btnHov ? `${dim.color}15` : 'transparent',
                border: `1px solid ${btnHov ? dim.color : dim.color + '55'}`,
                color: dim.color, fontFamily: "'DM Mono',monospace", fontSize: '9.5px',
                letterSpacing: '.3em', padding: '12px 30px', cursor: 'pointer',
                textTransform: 'uppercase', transition: 'all .2s ease', borderRadius: '2px',
              }}>
              {qi < total - 1 ? 'Continue →' : 'Complete →'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom dim progress matrix */}
      <div style={{ padding: '24px 0 28px', display: 'flex', gap: '8px' }}>
        {DIMS.map(d => {
          const dqs = QS.reduce((acc, q, i) => q.d === d.id ? [...acc, i] : acc, []);
          const answered = dqs.filter(i => answers[i] !== undefined).length;
          return (
            <div key={d.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {[0, 1, 2].map(j => (
                <div key={j} style={{ height: '2px', borderRadius: '1px', background: j < answered ? d.color : 'rgba(255,255,255,.06)', opacity: d.id === q.d ? 1 : .45, transition: 'background .3s ease, opacity .3s ease', boxShadow: j < answered && d.id === q.d ? `0 0 4px ${d.color}` : 'none' }} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── CALCULATING ──────────────────────────────────────────────────────────────
function Calculating() {
  const [step, setStep] = useState(0);
  const msgs = ["Mapping your psychological architecture...", "Tracing patterns across 8 dimensions...", "Identifying your core structure...", "Preparing the mirror..."];
  useEffect(() => {
    const t = setInterval(() => setStep(s => Math.min(s + 1, msgs.length - 1)), 650);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', textAlign: 'center' }}>
      <div style={{ position: 'relative', width: '96px', height: '96px', marginBottom: '52px' }}>
        <div style={{ position: 'absolute', inset: 0, border: '1px solid rgba(0,229,204,.12)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', inset: '10px', border: '1px solid rgba(0,229,204,.07)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', inset: 0, border: '1px solid transparent', borderTopColor: 'rgba(0,229,204,.75)', borderRadius: '50%', animation: 'spin 1.6s linear infinite' }} />
        <div style={{ position: 'absolute', inset: '10px', border: '1px solid transparent', borderBottomColor: 'rgba(0,229,204,.35)', borderRadius: '50%', animation: 'spin 2.4s linear infinite reverse' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '6px', height: '6px', borderRadius: '50%', background: '#00E5CC', animation: 'glow 1.5s ease infinite' }} />
      </div>
      <p key={step} style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '18px', color: 'rgba(245,240,232,.6)', fontStyle: 'italic', letterSpacing: '.02em', animation: 'fi .5s ease both', minHeight: '28px' }}>
        {msgs[step]}
      </p>
    </div>
  );
}

// ─── RESULTS ─────────────────────────────────────────────────────────────────
function Results({ scores, onReset }) {
  const [showScore, setShowScore] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [showDims, setShowDims] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const archetype = getArchetype(scores.overall);

  useEffect(() => {
    setTimeout(() => setShowScore(true), 200);
    setTimeout(() => setShowChart(true), 700);
    setTimeout(() => setShowDims(true), 1100);
    setTimeout(() => setShowInsights(true), 1600);
  }, []);

  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', padding: '0 24px 80px', maxWidth: '820px', margin: '0 auto' }}>
      {/* Header zone */}
      <div style={{ textAlign: 'center', paddingTop: '52px', marginBottom: '56px' }}>
        <div style={{ fontFamily: "'DM Mono',monospace", fontSize: '8.5px', letterSpacing: '.5em', color: 'rgba(0,229,204,.45)', marginBottom: '48px', textTransform: 'uppercase' }}>
          YOUR PSYCHOLOGICAL STRUCTURE
        </div>

        {/* Score */}
        <div style={{ opacity: showScore ? 1 : 0, transform: showScore ? 'translateY(0)' : 'translateY(20px)', transition: 'all 1.1s cubic-bezier(.16,1,.3,1)' }}>
          <div style={{ fontFamily: "'Cinzel',serif", fontSize: 'clamp(88px,17vw,156px)', color: archetype.color, lineHeight: 1, fontWeight: 400, letterSpacing: '.04em', textShadow: `0 0 80px ${archetype.color}35` }}>
            {scores.overall}
          </div>
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: '9px', letterSpacing: '.45em', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginTop: '4px' }}>
            HUMAN INDEX
          </div>
        </div>

        {/* Archetype */}
        <div style={{ marginTop: '32px', opacity: showScore ? 1 : 0, transition: 'opacity 1.1s ease .3s' }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(28px,5vw,44px)', fontWeight: 300, color: '#F5F0E8', letterSpacing: '.04em', marginBottom: '10px' }}>
            {archetype.name}
          </h2>
          <p style={{ fontFamily: "'DM Mono',monospace", fontSize: '9px', letterSpacing: '.3em', color: archetype.color, textTransform: 'uppercase', opacity: .8 }}>
            {archetype.sub}
          </p>
        </div>
      </div>

      {/* Radar + Description */}
      <div style={{ display: 'flex', gap: '48px', alignItems: 'flex-start', marginBottom: '64px', flexWrap: 'wrap', opacity: showChart ? 1 : 0, transform: showChart ? 'translateY(0)' : 'translateY(16px)', transition: 'all 1s cubic-bezier(.16,1,.3,1)' }}>
        <div style={{ flex: '0 0 auto', display: 'flex', justifyContent: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: '-30px', background: `radial-gradient(circle,${archetype.color}07 0%,transparent 70%)`, pointerEvents: 'none' }} />
          <RadarChart scores={scores.dims} size={290} />
        </div>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(16px,2vw,19.5px)', color: 'rgba(245,240,232,.78)', lineHeight: 1.85, fontWeight: 300 }}>
            {archetype.body}
          </p>
        </div>
      </div>

      {/* Dimension Breakdown */}
      <div style={{ marginBottom: '60px' }}>
        <div style={{ fontFamily: "'DM Mono',monospace", fontSize: '8.5px', letterSpacing: '.45em', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: '32px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
          DIMENSION BREAKDOWN
        </div>
        {DIMS.map((d, i) => {
          const score = scores.dims[d.id] || 0;
          const isHigh = score >= 50;
          const insight = isHigh ? d.highInsight : d.lowInsight;
          return (
            <div key={d.id} style={{ marginBottom: '28px', opacity: showDims ? 1 : 0, transform: showDims ? 'translateY(0)' : 'translateY(10px)', transition: `opacity .7s ease ${i * .07}s, transform .7s ease ${i * .07}s` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '9px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: d.color, boxShadow: `0 0 7px ${d.color}` }} />
                  <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '8.5px', letterSpacing: '.22em', color: 'rgba(255,255,255,.45)', textTransform: 'uppercase' }}>
                    {d.label}
                  </span>
                </div>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '12px', color: d.color, fontWeight: 500 }}>{score}</span>
              </div>
              <div style={{ height: '2px', background: 'rgba(255,255,255,.05)', borderRadius: '1px', overflow: 'hidden', marginBottom: '10px' }}>
                <div style={{ height: '100%', width: showDims ? `${score}%` : '0%', background: `linear-gradient(to right,${d.color}80,${d.color})`, borderRadius: '1px', transition: `width 1.3s cubic-bezier(.16,1,.3,1) ${i * .07 + .2}s`, boxShadow: `0 0 10px ${d.color}50` }} />
              </div>
              <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '14px', color: 'rgba(245,240,232,.38)', fontStyle: 'italic', lineHeight: 1.6, opacity: showInsights ? 1 : 0, transition: `opacity .8s ease ${i * .06 + .5}s` }}>
                {insight}
              </p>
            </div>
          );
        })}
      </div>

      {/* Reading guide */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,.05)', paddingTop: '40px', marginBottom: '56px', opacity: showInsights ? 1 : 0, transition: 'opacity 1s ease .8s' }}>
        <div style={{ fontFamily: "'DM Mono',monospace", fontSize: '8.5px', letterSpacing: '.45em', color: 'rgba(255,255,255,.2)', textTransform: 'uppercase', marginBottom: '20px' }}>
          HOW TO READ THIS
        </div>
        <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '16px', color: 'rgba(245,240,232,.45)', lineHeight: 1.95, maxWidth: '580px' }}>
          Higher scores do not mean you are a better person. They indicate the degree to which your responses arise from an authentic, aware center rather than from conditioned, fear-driven, or identity-protective patterns. All human beings live across this spectrum at all times. This is a map, not a verdict.
        </p>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', opacity: showInsights ? 1 : 0, transition: 'opacity 1s ease 1s' }}>
        <button onClick={onReset}
          onMouseEnter={e => { e.currentTarget.style.color = 'rgba(255,255,255,.6)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.22)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,.28)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.1)'; }}
          style={{ background: 'transparent', border: '1px solid rgba(255,255,255,.1)', color: 'rgba(255,255,255,.28)', fontFamily: "'DM Mono',monospace", fontSize: '8.5px', letterSpacing: '.3em', padding: '13px 32px', cursor: 'pointer', textTransform: 'uppercase', transition: 'all .2s ease', borderRadius: '2px' }}>
          Begin Again
        </button>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [phase, setPhase] = useState('landing');
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sel, setSel] = useState(null);
  const [trans, setTrans] = useState(false);

  const scores = useMemo(() => computeScores(answers), [answers]);

  const next = () => {
    if (sel === null) return;
    const na = { ...answers, [qi]: sel };
    setAnswers(na);
    if (qi < QS.length - 1) {
      setTrans(true);
      setTimeout(() => { setQi(q => q + 1); setSel(null); setTrans(false); }, 340);
    } else {
      setPhase('calculating');
      setTimeout(() => setPhase('results'), 2900);
    }
  };

  const reset = () => { setPhase('landing'); setQi(0); setAnswers({}); setSel(null); setTrans(false); };

  return (
    <>
      <style>{CSS}</style>
      <div style={{ minHeight: '100vh', background: '#050508', color: '#F5F0E8', position: 'relative' }}>
        <Particles />
        {phase === 'landing' && <Landing onStart={() => setPhase('questions')} />}
        {phase === 'questions' && <Questions qi={qi} q={QS[qi]} total={QS.length} sel={sel} trans={trans} onSel={setSel} onNext={next} answers={answers} />}
        {phase === 'calculating' && <Calculating />}
        {phase === 'results' && <Results scores={scores} onReset={reset} />}
      </div>
    </>
  );
}

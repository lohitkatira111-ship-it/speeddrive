
/* ═══════════════════════════════════════
   SLIDE ENGINE
═══════════════════════════════════════ */
const TOTAL = 5;
let current = 0, transitioning = false;

// Build dots
const dotNav = document.getElementById('dotNav');
for (let i = 0; i < TOTAL; i++) {
    if (i > 0) { const l = document.createElement('div'); l.className = 'dot-line'; dotNav.appendChild(l); }
    const d = document.createElement('div'); d.className = 'dot' + (i === 0 ? ' active' : '');
    d.onclick = () => goTo(i);
    dotNav.appendChild(d);
}

function updateUI() {
    // nav buttons
    document.querySelectorAll('.nav-btn').forEach((b, i) => b.classList.toggle('active', i === current));
    // dots
    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
    // counter
    document.getElementById('cur-slide-num').textContent = String(current + 1).padStart(2, '0');
    // progress bar
    document.getElementById('prog-fill').style.width = ((current / (TOTAL - 1)) * 100) + '%';
    // arrows
    document.getElementById('btn-prev').disabled = current === 0;
    document.getElementById('btn-next').disabled = current === TOTAL - 1;
    // speedometer — only slide 1
    document.getElementById('speedo-wrap').classList.toggle('hidden', current !== 0);
    // aurora theme shift
    shiftAurora(current);
    // nav bar indicator
    updateNavBar();
    // slide-specific triggers
    if (current === 3) triggerStats();
}

function updateNavBar() {
    const btns = document.querySelectorAll('.nav-btn');
    if (!btns.length) return;
    const bar = document.getElementById('navBar_active');
    const b = btns[current];
    bar.style.left = b.offsetLeft + 'px';
    bar.style.width = b.offsetWidth + 'px';
}

function goTo(idx) {
    if (idx === current || transitioning || idx < 0 || idx >= TOTAL) return;
    transitioning = true;
    const dir = idx > current ? 1 : -1;
    const slides = document.querySelectorAll('.slide');
    const from = slides[current], to = slides[idx];
    // setup incoming
    to.style.transform = dir > 0 ? 'translateX(100%)' : 'translateX(-100%)';
    to.style.opacity = '0';
    to.style.pointerEvents = 'none';
    to.style.transition = 'none';
    // force reflow
    to.offsetHeight;
    from.style.transition = 'opacity .65s ease,transform .65s cubic-bezier(.77,0,.18,1)';
    to.style.transition = 'opacity .65s ease,transform .65s cubic-bezier(.77,0,.18,1)';
    from.style.transform = dir > 0 ? 'translateX(-100%)' : 'translateX(100%)';
    from.style.opacity = '0';
    to.style.transform = 'translateX(0)';
    to.style.opacity = '1';
    from.classList.remove('active');
    to.classList.add('active');
    current = idx;
    updateUI();
    setTimeout(() => {
        from.style.pointerEvents = 'none';
        from.style.transition = 'none';
        transitioning = false;
    }, 700);
}

function nextSlide() { goTo(current + 1); }
function prevSlide() { goTo(current - 1); }

// Keyboard
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextSlide();
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prevSlide();
});

/* ═══════════════════════════════════════
   BACKGROUND CANVAS
═══════════════════════════════════════ */
const BC = document.getElementById('bgCanvas'), BX = BC.getContext('2d');
let W, H;
const resize = () => { W = BC.width = innerWidth; H = BC.height = innerHeight; };
resize(); addEventListener('resize', resize);

// Aurora themes per slide
const themes = [
    [{ hue: 160, sat: 100 }, { hue: 290, sat: 100 }, { hue: 330, sat: 100 }, { hue: 195, sat: 100 }],
    [{ hue: 120, sat: 100 }, { hue: 80, sat: 100 }, { hue: 160, sat: 100 }, { hue: 200, sat: 80 }],
    [{ hue: 260, sat: 100 }, { hue: 300, sat: 100 }, { hue: 200, sat: 100 }, { hue: 160, sat: 80 }],
    [{ hue: 30, sat: 100 }, { hue: 0, sat: 100 }, { hue: 50, sat: 100 }, { hue: 280, sat: 80 }],
    [{ hue: 190, sat: 100 }, { hue: 270, sat: 100 }, { hue: 330, sat: 100 }, { hue: 60, sat: 80 }],
];

let auroraTarget = [...themes[0]];
let auroras = [
    { hue: 160, sat: 100, x: .2, y: .28, w: .52, h: .22, sp: .00012, phase: 0, amp: .04 },
    { hue: 290, sat: 100, x: .45, y: .2, w: .55, h: .2, sp: .00009, phase: 2, amp: .03 },
    { hue: 330, sat: 100, x: .1, y: .33, w: .42, h: .17, sp: .00015, phase: 4, amp: .05 },
    { hue: 195, sat: 100, x: .6, y: .25, w: .48, h: .21, sp: .00011, phase: 1, amp: .035 },
];

function shiftAurora(idx) { auroraTarget = themes[idx]; }

const STARS = Array.from({ length: 280 }, () => ({
    x: Math.random(), y: Math.random() * .62,
    r: .2 + Math.random() * 1.3, a: Math.random(), sp: .0003 + Math.random() * .001,
    hue: Math.random() < .3 ? 160 + Math.random() * 160 : 0,
    sat: Math.random() < .3 ? '90%' : '0%'
}));

const EMBERS = Array.from({ length: 45 }, () => ({
    x: Math.random() * 2000, y: 2000, vx: (Math.random() - .5) * .35,
    vy: -.25 - Math.random() * .7, r: .7 + Math.random() * 2.2,
    life: Math.random(), maxLife: .4 + Math.random() * .6,
    hue: [160, 290, 330, 55, 195][Math.floor(Math.random() * 5)]
}));

function drawBg(t) {
    BX.clearRect(0, 0, W, H);
    // Sky
    const g = BX.createLinearGradient(0, 0, 0, H * .68);
    const hs = Math.sin(t * .00003) * 12;
    g.addColorStop(0, `hsl(${220 + hs},60%,3%)`);
    g.addColorStop(.35, `hsl(${260 + hs},50%,5%)`);
    g.addColorStop(.7, `hsl(${200 + hs},38%,7%)`);
    g.addColorStop(1, `hsl(${185 + hs},34%,11%)`);
    BX.fillStyle = g; BX.fillRect(0, 0, W, H * .68);
    // Ground
    const gg = BX.createLinearGradient(0, H * .68, 0, H);
    gg.addColorStop(0, 'rgba(2,8,18,.97)'); gg.addColorStop(1, 'rgba(0,2,6,1)');
    BX.fillStyle = gg; BX.fillRect(0, H * .68, W, H * .32);

    // Stars
    STARS.forEach(s => {
        const a = .15 + .85 * Math.abs(Math.sin(t * s.sp * 100 + s.x * 200));
        BX.beginPath(); BX.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        BX.fillStyle = `hsl(${s.hue},${s.sat},100%,${a * .85})`; BX.fill();
    });

    // Lerp aurora hues
    auroras.forEach((a, i) => {
        if (auroraTarget[i]) a.hue += (auroraTarget[i].hue - a.hue) * .025;
        const yOff = Math.sin(t * a.sp + a.phase) * a.amp;
        const x = a.x * W, y = (a.y + yOff) * H;
        const rg = BX.createRadialGradient(x, y, 0, x, y, a.w * W);
        rg.addColorStop(0, `hsla(${a.hue},${a.sat}%,65%,.14)`);
        rg.addColorStop(.5, `hsla(${a.hue},${a.sat}%,55%,.06)`);
        rg.addColorStop(1, 'hsla(0,0%,0%,0)');
        BX.save(); BX.scale(1, a.h / a.w * (H / W) * 2.4);
        BX.fillStyle = rg; BX.beginPath();
        BX.ellipse(x, y / (a.h / a.w * (H / W) * 2.4), a.w * W, a.h * H, 0, 0, Math.PI * 2);
        BX.fill(); BX.restore();
    });

    // Mountains
    const ridge = [[0, .72], [.06, .60], [.13, .50], [.21, .57], [.29, .44], [.37, .54], [.45, .42], [.53, .51], [.61, .43], [.69, .52], [.77, .38], [.85, .50], [.93, .40], [1, .58], [1, 1], [0, 1]];
    BX.beginPath();
    ridge.forEach(([px, py]) => BX.lineTo(W * px, H * (py + Math.sin(t * .0003 + px * 3) * .01)));
    BX.closePath();
    const mg = BX.createLinearGradient(0, H * .3, 0, H);
    mg.addColorStop(0, 'rgba(4,40,55,0.96)'); mg.addColorStop(1, 'rgba(1,8,18,1)');
    BX.fillStyle = mg; BX.fill();
    // ridge glow
    BX.beginPath();
    ridge.slice(0, -2).forEach(([px, py], i) => {
        const fy = H * (py + Math.sin(t * .0003 + px * 3) * .01);
        i ? BX.lineTo(W * px, fy) : BX.moveTo(W * px, fy);
    });
    BX.strokeStyle = 'rgba(0,255,231,.05)'; BX.lineWidth = 1.5; BX.stroke();

    // Road
    const cx = W * .5 + Math.sin(t * .0004) * W * .015, vy = H * .61;
    BX.beginPath(); BX.moveTo(cx - 8, vy); BX.lineTo(cx + 8, vy);
    BX.lineTo(W * .82, H); BX.lineTo(W * .18, H); BX.closePath();
    const rg2 = BX.createLinearGradient(0, vy, 0, H);
    rg2.addColorStop(0, 'rgba(0,255,231,0)'); rg2.addColorStop(.5, 'rgba(10,30,50,.45)'); rg2.addColorStop(1, 'rgba(0,10,25,.9)');
    BX.fillStyle = rg2; BX.fill();
    // Road edges
    BX.beginPath(); BX.moveTo(cx - 8, vy); BX.lineTo(W * .18, H);
    BX.strokeStyle = 'rgba(0,255,231,.3)'; BX.lineWidth = 1.3; BX.stroke();
    BX.beginPath(); BX.moveTo(cx + 8, vy); BX.lineTo(W * .82, H);
    BX.strokeStyle = 'rgba(255,45,120,.22)'; BX.lineWidth = 1.3; BX.stroke();
    // Dashes
    for (let i = 0; i < 14; i++) {
        const p = ((i / 14) + (t * .0007) % 1) % 1;
        const yp = vy + (H - vy) * p, hw = 1 + p * 12, dh = p * 10, al = p * .65;
        const hs2 = (t * .01 + p * 180) % 360;
        BX.beginPath(); BX.moveTo(cx - hw, yp - dh); BX.lineTo(cx + hw, yp - dh);
        BX.lineTo(cx + hw, yp + dh); BX.lineTo(cx - hw, yp + dh); BX.closePath();
        BX.fillStyle = `hsla(${hs2},100%,70%,${al})`; BX.fill();
    }
    // Embers
    EMBERS.forEach(e => {
        e.x += e.vx; e.y += e.vy; e.life += .003;
        if (e.life > e.maxLife || e.y < 0) { e.x = Math.random() * W; e.y = H; e.life = 0; e.maxLife = .4 + Math.random() * .6; }
        const prog = e.life / e.maxLife, al = (1 - prog) * .65;
        BX.beginPath(); BX.arc(e.x, e.y, e.r * (1 - prog * .4), 0, Math.PI * 2);
        BX.fillStyle = `hsla(${e.hue},100%,70%,${al})`; BX.fill();
    });

    requestAnimationFrame(drawBg);
}
requestAnimationFrame(drawBg);

/* ═══════════════════════════════════════
   SPEEDOMETER
═══════════════════════════════════════ */
const needleEl = document.getElementById('sp-needle');
const spValEl = document.getElementById('sp-val');
const spArcEl = document.getElementById('sp-arc');
let tSpd = 0, cSpd = 0;
function simSpd() { tSpd = 50 + Math.random() * 190; setTimeout(simSpd, 2000 + Math.random() * 3000); }
setTimeout(simSpd, 2800);
(function buildTicks() {
    const g = document.getElementById('sp-ticks');
    for (let i = 0; i <= 28; i++) {
        const a = -210 + i * (240 / 28), rad = a * Math.PI / 180, maj = i % 4 === 0, r1 = 54, r2 = maj ? 46 : 51;
        const x1 = 65 + r1 * Math.cos(rad), y1 = 65 + r1 * Math.sin(rad), x2 = 65 + r2 * Math.cos(rad), y2 = 65 + r2 * Math.sin(rad);
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
        l.setAttribute('stroke', maj ? 'rgba(0,255,231,.5)' : 'rgba(0,255,231,.16)');
        l.setAttribute('stroke-width', maj ? '1.5' : '0.7'); g.appendChild(l);
    }
})();
(function animSpd() {
    cSpd += (tSpd - cSpd) * .022;
    const pct = cSpd / 240;
    needleEl.setAttribute('transform', `rotate(${-210 + pct * 240} 65 65)`);
    spValEl.textContent = Math.round(cSpd);
    spArcEl.setAttribute('stroke-dasharray', `${pct * 226} 340`);
    requestAnimationFrame(animSpd);
})();

/* ═══════════════════════════════════════
   GALLERY CANVASES
═══════════════════════════════════════ */
const galleryPalettes = [
    { bg: '#040a14', c1: '#00ffe7', c2: '#ff2d78', label: 'Summit Dawn' },
    { bg: '#0a0412', c1: '#b429f9', c2: '#ff7c00', label: 'Hairpin' },
    { bg: '#040814', c1: '#00ffe7', c2: '#39ff14', label: 'Glacier' },
    { bg: '#08040f', c1: '#b429f9', c2: '#ff2d78', label: 'Aurora Night' },
    { bg: '#030a0f', c1: '#00ffe7', c2: '#ffe066', label: 'Infinity' },
];
function initGalleryCanvas(id, pal) {
    const el = document.getElementById(id); if (!el) return;
    const ctx = el.getContext('2d');
    const pr = window.devicePixelRatio || 1;
    function resize() {
        el.width = el.offsetWidth * pr; el.height = el.offsetHeight * pr;
        ctx.scale(pr, pr);
    }
    resize();
    const pts = Array.from({ length: 8 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: .5 + Math.random() * 1.5, a: Math.random(), sp: .001 + Math.random() * .003 }));
    const mts = [];
    let px = 0;
    while (px < 1) { mts.push([px, 0.4 + Math.random() * .35]); px += 0.05 + Math.random() * .08; }
    mts.push([1, .7], [1, 1], [0, 1]);
    let t = 0;
    function draw() {
        const W = el.offsetWidth, H = el.offsetHeight;
        ctx.clearRect(0, 0, W, H);
        // Sky
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, pal.bg); g.addColorStop(.7, pal.bg); g.addColorStop(1, 'rgba(0,0,0,.9)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // Glow orb
        const og = ctx.createRadialGradient(W * .6, H * .25, 0, W * .6, H * .25, W * .4);
        og.addColorStop(0, pal.c1.replace('#', 'rgba(').replace(/(..)(..)(..)$/, (_, r, g, b) => `${parseInt(r, 16)},${parseInt(g, 16)},${parseInt(b, 16)},.18)`));
        og.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = og; ctx.fillRect(0, 0, W, H);
        // Stars
        pts.forEach(s => {
            const a = .2 + .8 * Math.abs(Math.sin(t * s.sp * 100 + s.x * 50));
            ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${a * .7})`; ctx.fill();
        });
        // Mountains
        ctx.beginPath(); ctx.moveTo(0, mts[0][1] * H);
        mts.forEach(([px, py]) => ctx.lineTo(px * W, (py + Math.sin(t * .001 + px * 2) * .012) * H));
        ctx.closePath();
        const mg = ctx.createLinearGradient(0, H * .3, 0, H);
        const hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
        const [r, gv, b] = hex2rgb(pal.c1);
        mg.addColorStop(0, `rgba(${r},${gv},${b},.06)`); mg.addColorStop(1, 'rgba(0,0,0,.95)');
        ctx.fillStyle = mg; ctx.fill();
        // Ridge line glow
        ctx.beginPath(); ctx.moveTo(0, mts[0][1] * H);
        mts.slice(0, -3).forEach(([px, py]) => ctx.lineTo(px * W, (py + Math.sin(t * .001 + px * 2) * .012) * H));
        ctx.strokeStyle = `rgba(${r},${gv},${b},.25)`; ctx.lineWidth = 1; ctx.stroke();
        t++;
        requestAnimationFrame(draw);
    }
    draw();
}
setTimeout(() => {
    ['gc1', 'gc2', 'gc3', 'gc4', 'gc5'].forEach((id, i) => initGalleryCanvas(id, galleryPalettes[i]));
}, 500);

/* ═══════════════════════════════════════
   STATS COUNTERS
═══════════════════════════════════════ */
let statsTriggered = false;
function triggerStats() {
    if (statsTriggered) return; statsTriggered = true;
    function count(id, end, dur, dec) {
        const el = document.getElementById(id); let s = 0;
        const step = end / (dur / 16);
        const t = setInterval(() => {
            s = Math.min(s + step, end);
            el.textContent = dec ? s.toFixed(dec) : Math.round(s);
            if (s >= end) clearInterval(t);
        }, 16);
    }
    count('anim-elev', 3842, 2200);
    count('am-speed', 287, 1800);
    count('am-temp', -18, 1500);
    count('am-laps', 132, 2000);
    count('am-km', 326, 1900);
    // progress bars
    setTimeout(() => {
        const pb1 = document.getElementById('pb1');
        const pb2 = document.getElementById('pb2');
        const pb3 = document.getElementById('pb3');
        pb1.style.width = '88%'; document.getElementById('elev-pct').textContent = '88%';
        pb2.style.width = '74%'; document.getElementById('route-pct').textContent = '74%';
        pb3.style.width = '96%'; document.getElementById('diff-pct').textContent = '96%';
    }, 300);
}

/* ═══════════════════════════════════════
   CURSOR
═══════════════════════════════════════ */
const cur = document.getElementById('cur'), ring = document.getElementById('cur-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
(function ac() {
    rx += (mx - rx) * .16; ry += (my - ry) * .16;
    cur.style.left = mx + 'px'; cur.style.top = my + 'px';
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(ac);
})();
document.querySelectorAll('button,a,input,select,.dot,.social-icon,.gallery-item,.route-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
        cur.style.transform = 'translate(-50%,-50%) scale(2.8)';
        ring.style.transform = 'translate(-50%,-50%) scale(1.5)';
        ring.style.borderColor = 'rgba(255,45,120,.6)';
    });
    el.addEventListener('mouseleave', () => {
        cur.style.transform = 'translate(-50%,-50%) scale(1)';
        ring.style.transform = 'translate(-50%,-50%) scale(1)';
        ring.style.borderColor = 'rgba(0,255,231,.45)';
    });
});

/* ═══════════════════════════════════════
   PARALLAX ON HERO CARD
═══════════════════════════════════════ */
const mainCard = document.getElementById('mainCard');
document.addEventListener('mousemove', e => {
    if (current !== 0) return;
    const dx = (e.clientX / innerWidth - .5) * 12, dy = (e.clientY / innerHeight - .5) * 7;
    mainCard.style.transform = `perspective(900px) rotateY(${dx}deg) rotateX(${-dy}deg)`;
});

/* ═══════════════════════════════════════
   TOAST
═══════════════════════════════════════ */
function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
}

/* ═══════════════════════════════════════
   LAUNCH JOURNEY
═══════════════════════════════════════ */
function launchJourney() {
    const btn = document.querySelector('.btn-launch');
    btn.textContent = '⟳  LAUNCHING...';
    setTimeout(() => {
        showToast('Journey Initiated — Godspeed!');
        btn.textContent = '✓  JOURNEY LAUNCHED';
        btn.style.background = 'linear-gradient(110deg,#39ff14,#00ffe7)';
    }, 1500);
}

/* ═══════════════════════════════════════
   RIPPLE ON BUTTONS
═══════════════════════════════════════ */
document.querySelectorAll('.btn-main,.btn-launch,.route-select-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
        const r = document.createElement('span'), rc = this.getBoundingClientRect();
        Object.assign(r.style, {
            position: 'absolute', borderRadius: '50%', width: '8px', height: '8px',
            background: 'rgba(255,255,255,0.35)', pointerEvents: 'none',
            left: (e.clientX - rc.left - 4) + 'px', top: (e.clientY - rc.top - 4) + 'px',
            transform: 'scale(0)', animation: 'rpl .65s linear forwards'
        });
        this.appendChild(r);
        if (!document.getElementById('rpl-style')) {
            const s = document.createElement('style'); s.id = 'rpl-style';
            s.textContent = '@keyframes rpl{to{transform:scale(40);opacity:0}}'; document.head.appendChild(s);
        }
        setTimeout(() => r.remove(), 700);
    });
});

/* ═══════════════════════════════════════
   LIVE CLOCK
═══════════════════════════════════════ */
function tick() {
    const n = new Date(), h = String(n.getHours()).padStart(2, '0'),
        m = String(n.getMinutes()).padStart(2, '0'), s = String(n.getSeconds()).padStart(2, '0');
    document.getElementById('live-time').textContent = `${h}:${m}:${s}`;
}
tick(); setInterval(tick, 1000);

/* ═══════════════════════════════════════
   INIT
═══════════════════════════════════════ */
updateUI();

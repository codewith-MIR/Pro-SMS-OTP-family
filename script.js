const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d', { alpha: true });
let width = 0, height = 0, dpr = 1, particles = [], rockets = [], lastLaunch = 0;

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas, { passive: true });
resizeCanvas();

const palette = ['#f8e8bc', '#e5bf70', '#c99445', '#fff9e9', '#b8a4e8', '#e9a9a0'];
function launchRocket() {
  const x = width * (.12 + Math.random() * .76);
  const targetY = height * (.12 + Math.random() * .42);
  rockets.push({ x, y: height + 8, vx: (Math.random() - .5) * 1.1,
    vy: -(5.5 + Math.random() * 2.3), targetY, color: palette[Math.floor(Math.random() * palette.length)] });
}
function explode(x, y, color) {
  const count = 65 + Math.floor(Math.random() * 40);
  const offset = Math.random() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const angle = offset + (Math.PI * 2 * i / count);
    const speed = 1 + Math.random() * 3.6;
    particles.push({ x, y, px: x, py: y, vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed, gravity: .022 + Math.random() * .018,
      friction: .985, life: 55 + Math.random() * 35, maxLife: 90,
      color: Math.random() > .22 ? color : palette[Math.floor(Math.random() * palette.length)],
      radius: .7 + Math.random() * 1.4 });
  }
  // A few delicate glitter sparks around the main burst.
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2, r = 20 + Math.random() * 55;
    particles.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r,
      px: x, py: y, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6,
      gravity: .008, friction: .99, life: 35 + Math.random() * 30, maxLife: 65,
      color: '#fff1c9', radius: .8 + Math.random() });
  }
}
function draw() {
  ctx.clearRect(0, 0, width, height);
  const now = performance.now();
  if (now - lastLaunch > 720 + Math.random() * 500) {
    launchRocket();
    lastLaunch = now;
  }

  rockets = rockets.filter(r => r.y > r.targetY);
  for (const r of rockets) {
    r.x += r.vx; r.y += r.vy; r.vy += .035;
    ctx.beginPath(); ctx.moveTo(r.x, r.y + 13); ctx.lineTo(r.x, r.y);
    ctx.strokeStyle = r.color; ctx.globalAlpha = .8; ctx.lineWidth = 1.2; ctx.stroke();
    if (r.y <= r.targetY || r.vy >= -1) { explode(r.x, r.y, r.color); r.y = -100; }
  }

  particles = particles.filter(p => p.life > 0);
  for (const p of particles) {
    p.px = p.x; p.py = p.y;
    p.x += p.vx; p.y += p.vy; p.vy += p.gravity;
    p.vx *= p.friction; p.vy *= p.friction; p.life--;
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 9; ctx.shadowColor = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// A subtle entrance reveal for the message and cards.
const revealTargets = document.querySelectorAll('.message-panel, .wish-card');
if ('IntersectionObserver' in window) {
  revealTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
    el.style.transition = 'opacity .8s ease, transform .8s ease';
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  revealTargets.forEach(el => observer.observe(el));
}

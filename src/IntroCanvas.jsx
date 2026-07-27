import { useEffect, useRef, useState } from "react";
import "./IntroCanvas.css";

const clouds = [
  { x: 0.50, y: 0.18, sx: 0.05, sy: 0.15, colors: ["#355cff", "#4f78ff", "#63b6ff"] },
  { x: 0.50, y: 0.47, sx: 0.06, sy: 0.14, colors: ["#16bad9", "#4de1c9", "#74d9ff"] },
  { x: 0.50, y: 0.75, sx: 0.07, sy: 0.16, colors: ["#4c4be8", "#6b43d7", "#397cff"] },
  { x: 0.29, y: 0.37, sx: 0.08, sy: 0.05, colors: ["#6f4cff", "#9d62ff", "#425fff"] },
  { x: 0.71, y: 0.37, sx: 0.08, sy: 0.05, colors: ["#ff8738", "#ffac58", "#834cff"] },
  { x: 0.31, y: 0.66, sx: 0.07, sy: 0.05, colors: ["#20c78e", "#68e1aa", "#438bff"] },
  { x: 0.73, y: 0.66, sx: 0.07, sy: 0.05, colors: ["#8054ff", "#4a8cff", "#ff8848"] },
];

function gaussian() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function createParticle(width, height, index) {
  const cloud = clouds[index % clouds.length];
  const x = width * cloud.x + gaussian() * width * cloud.sx;
  const y = height * cloud.y + gaussian() * height * cloud.sy;

  return {
    x,
    y,
    originX: x,
    originY: y,
    vx: 0,
    vy: 0,
    size: 0.55 + Math.random() * 0.85,
    alpha: 0.22 + Math.random() * 0.7,
    color: cloud.colors[Math.floor(Math.random() * cloud.colors.length)],
    phase: Math.random() * Math.PI * 2,
    targetX: gaussian() * 120,
    targetY: gaussian() * 36,
  };
}

export default function IntroCanvas() {
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState("night");
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let ratio = Math.min(window.devicePixelRatio || 1, 1.2);
    let particles = [];
    let animationFrame = 0;
    let previousTime = performance.now();
    let currentPhase = "night";
    let phaseStarted = performance.now();

    const pointer = { x: -9999, y: -9999, active: false };
    const count = window.innerWidth < 760 ? 420 : 780;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      ratio = Math.min(window.devicePixelRatio || 1, 1.2);

      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      particles = Array.from({ length: count }, (_, index) =>
        createParticle(width, height, index),
      );
    }

    function changePhase(next) {
      currentPhase = next;
      phaseStarted = performance.now();
      setPhase(next);
    }

    function movePointer(event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }

    function leavePointer() {
      pointer.active = false;
    }

    function draw(now) {
      const delta = Math.min((now - previousTime) / 16.67, 1.7);
      previousTime = now;

      context.globalCompositeOperation = "source-over";
      context.fillStyle = "#000";
      context.fillRect(0, 0, width, height);

      const progress =
        currentPhase === "gather"
          ? Math.min((now - phaseStarted) / 1400, 1)
          : currentPhase === "dawn"
            ? 1
            : 0;

      const eased = 1 - Math.pow(1 - progress, 3);
      context.globalCompositeOperation = "lighter";

      for (const particle of particles) {
        particle.phase += 0.003 * delta;

        if (currentPhase === "night") {
          particle.vx += (particle.originX - particle.x) * 0.0014 * delta;
          particle.vy += (particle.originY - particle.y) * 0.0014 * delta;
          particle.vx += Math.cos(particle.phase) * 0.0025 * delta;
          particle.vy += Math.sin(particle.phase * 0.9) * 0.0025 * delta;

          if (pointer.active) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distanceSquared = dx * dx + dy * dy;
            const radius = 120;

            if (distanceSquared > 0 && distanceSquared < radius * radius) {
              const distance = Math.sqrt(distanceSquared);
              const force = Math.pow(1 - distance / radius, 2) * 1.6;
              particle.vx += (dx / distance) * force * delta;
              particle.vy += (dy / distance) * force * delta;
            }
          }

          particle.vx *= 0.94;
          particle.vy *= 0.94;
          particle.x += particle.vx * delta;
          particle.y += particle.vy * delta;
        } else {
          particle.x +=
            (width * 0.5 + particle.targetX - particle.x) *
            (0.012 + eased * 0.075) *
            delta;
          particle.y +=
            (height * 1.05 + particle.targetY - particle.y) *
            (0.012 + eased * 0.075) *
            delta;
        }

        const fade = currentPhase === "night" ? 1 : Math.max(0, 1 - eased * 0.92);
        context.globalAlpha = particle.alpha * fade;
        context.fillStyle = particle.color;
        context.fillRect(particle.x, particle.y, particle.size, particle.size);
      }

      context.globalAlpha = 1;
      animationFrame = requestAnimationFrame(draw);
    }

    resize();
    animationFrame = requestAnimationFrame(draw);

    const gatherTimer = window.setTimeout(() => changePhase("gather"), 3200);
    const dawnTimer = window.setTimeout(() => changePhase("dawn"), 4300);
    const hideTimer = window.setTimeout(() => setHidden(true), 5600);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", movePointer, { passive: true });
    window.addEventListener("pointerleave", leavePointer);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.clearTimeout(gatherTimer);
      window.clearTimeout(dawnTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("pointerleave", leavePointer);
    };
  }, []);

  if (hidden) return null;

  return (
    <div className={`intro intro-${phase}`}>
      <canvas ref={canvasRef} />
      <div className="vignette" />
      <div className="daylight" />
    </div>
  );
}

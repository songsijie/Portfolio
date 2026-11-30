import { useEffect, useRef } from "react";

const FRAME_WIDTH = 192;
const FRAME_HEIGHT = 208;
const ACTIONS = {
  idle: { row: 0, frames: 6, fps: 5 },
  right: { row: 1, frames: 8, fps: 9 },
  left: { row: 2, frames: 8, fps: 9 },
  front: { row: 7, frames: 6, fps: 7 },
  wave: { row: 3, frames: 4, fps: 5 },
  jump: { row: 4, frames: 5, fps: 7 },
  wait: { row: 6, frames: 6, fps: 5 },
} as const;

type Action = keyof typeof ACTIONS;
type Point = { x: number; y: number };

export default function MikuPet() {
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const canvas = canvasRef.current;
    const hero = document.querySelector<HTMLElement>("#home .hero-grid");
    const petSpace = document.querySelector<HTMLElement>("#home .hero-pet-space");
    const band = document.querySelector<HTMLElement>("#home .glitch-band");
    if (!layer || !canvas || !hero || !band) return;

    const context = canvas.getContext("2d");
    if (!context) return;
    const sprite = new Image();
    sprite.src = "/pets/miku-spritesheet.webp";
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    let action: Action = "wave";
    let actionStarted = 0;
    let pauseUntil = performance.now() + 1800;
    let stop = false;
    let waypoint = 0;
    let position: Point = { x: 0, y: 0 };
    let destinations: Point[] = [];

    const layout = () => {
      const area = layer.getBoundingClientRect();
      const middle = hero.getBoundingClientRect();
      const letters = band.getBoundingClientRect();
      const mobile = area.width < 1100;
      const playArea = mobile && petSpace ? petSpace.getBoundingClientRect() : middle;
      const heroY = playArea.top - area.top + playArea.height / 2;
      const bandY = letters.top - area.top + letters.height / 2;
      destinations = mobile
        ? [
            { x: area.width / 2, y: heroY },
            { x: area.width / 2 + 60, y: heroY },
            { x: area.width / 2 - 60, y: heroY },
          ]
        : [
            { x: area.width * 0.43, y: heroY },
            { x: area.width * 0.4, y: heroY - 20 },
            { x: area.width * 0.43, y: bandY },
            { x: area.width * 0.67, y: bandY },
            { x: area.width * 0.33, y: bandY },
            { x: area.width * 0.43, y: bandY },
          ];
      if (!previous || mobile) position = { ...destinations[0] };
    };

    const setAction = (next: Action, now: number) => {
      if (action !== next) {
        action = next;
        actionStarted = now;
      }
    };

    const draw = (now: number) => {
      if (stop) return;
      const dt = Math.min((now - (previous || now)) / 1000, 0.05);
      previous = now;
      const resting = reducedMotion.matches || document.hidden;

      if (resting) {
        setAction(reducedMotion.matches ? "idle" : "wave", now);
      } else if (now >= pauseUntil) {
        const target = destinations[(waypoint + 1) % destinations.length];
        const dx = target.x - position.x;
        const dy = target.y - position.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 3) {
          waypoint = (waypoint + 1) % destinations.length;
          const pauseAction: Action = waypoint % 3 === 0 ? "jump" : waypoint % 2 === 0 ? "wave" : "wait";
          setAction(pauseAction, now);
          pauseUntil = now + (pauseAction === "jump" ? 850 : 1200);
        } else {
          const step = Math.min(distance, (waypoint === 2 ? 115 : 85) * dt);
          const moveX = (dx / distance) * step;
          const moveY = (dy / distance) * step;
          position.x += moveX;
          position.y += moveY;
          setAction(Math.abs(dy) > Math.abs(dx) * 1.5 ? "front" : dx < -4 ? "left" : "right", now);
          const area = layer.getBoundingClientRect();
          window.dispatchEvent(new CustomEvent("portfolio-pet-position", {
            detail: { x: area.left + position.x, y: area.top + position.y, dx: moveX, dy: moveY },
          }));
        }
      }

      const width = canvas.getBoundingClientRect().width;
      const height = width * FRAME_HEIGHT / FRAME_WIDTH;
      canvas.style.transform = `translate3d(${position.x - width / 2}px, ${position.y - height / 2}px, 0)`;

      if (sprite.complete && sprite.naturalWidth) {
        const state = ACTIONS[action];
        const frameIndex = Math.floor((now - actionStarted) * state.fps / 1000) % state.frames;
        context.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
        context.drawImage(sprite, frameIndex * FRAME_WIDTH, state.row * FRAME_HEIGHT,
          FRAME_WIDTH, FRAME_HEIGHT, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
      }
      frame = requestAnimationFrame(draw);
    };

    layout();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", layout);
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", layout);
    };
  }, []);

  return (
    <div ref={layerRef} className="miku-pet-layer">
      <canvas ref={canvasRef} width={FRAME_WIDTH} height={FRAME_HEIGHT} role="img" aria-label="初音未来在首页散步" />
    </div>
  );
}

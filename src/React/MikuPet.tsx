import { useEffect, useRef, useState } from "react";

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
  const [visible, setVisible] = useState(true);
  const layerRef = useRef<HTMLDivElement>(null);
  const petRef = useRef<HTMLDivElement>(null);
  const hitboxRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const toggle = (event: Event) => {
      setVisible((event as CustomEvent<{ visible: boolean }>).detail.visible);
    };
    window.addEventListener("portfolio-pet-visibility", toggle);
    return () => window.removeEventListener("portfolio-pet-visibility", toggle);
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    const pet = petRef.current;
    const hitbox = hitboxRef.current;
    const canvas = canvasRef.current;
    const hero = document.querySelector<HTMLElement>("#home .hero-grid");
    const petSpace = document.querySelector<HTMLElement>("#home .hero-pet-space");
    const band = document.querySelector<HTMLElement>("#home .glitch-band");
    if (!visible || !layer || !pet || !hitbox || !canvas || !hero || !band) return;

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
    let drag: { pointerId: number; startX: number; startY: number; origin: Point; moved: boolean } | null = null;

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
      else {
        const petWidth = pet.getBoundingClientRect().width;
        const petHeight = pet.getBoundingClientRect().height;
        position.x = Math.max(petWidth / 2, Math.min(area.width - petWidth / 2, position.x));
        position.y = Math.max(petHeight / 2, Math.min(area.height - petHeight / 2, position.y));
      }
    };

    const setAction = (next: Action, now: number) => {
      if (action !== next) {
        action = next;
        actionStarted = now;
      }
    };

    const sendPosition = (dx: number, dy: number) => {
      const area = layer.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("portfolio-pet-position", {
        detail: { x: area.left + position.x, y: area.top + position.y, dx, dy },
      }));
    };

    const reactToClick = () => {
      const now = performance.now();
      setAction("jump", now);
      pauseUntil = now + 1100;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      hitbox.setPointerCapture(event.pointerId);
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        origin: { ...position },
        moved: false,
      };
      hitbox.classList.add("is-dragging");
      pauseUntil = Infinity;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const deltaX = event.clientX - drag.startX;
      const deltaY = event.clientY - drag.startY;
      if (Math.hypot(deltaX, deltaY) > 5) drag.moved = true;
      if (!drag.moved) return;
      const area = layer.getBoundingClientRect();
      const petWidth = pet.getBoundingClientRect().width;
      const petHeight = pet.getBoundingClientRect().height;
      const old = { ...position };
      position.x = Math.max(petWidth / 2, Math.min(area.width - petWidth / 2, drag.origin.x + deltaX));
      position.y = Math.max(petHeight / 2, Math.min(area.height - petHeight / 2, drag.origin.y + deltaY));
      setAction(Math.abs(deltaY) > Math.abs(deltaX) * 1.5 ? "front" : deltaX < 0 ? "left" : "right", performance.now());
      sendPosition(position.x - old.x, position.y - old.y);
    };

    const finishPointer = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      hitbox.classList.remove("is-dragging");
      if (hitbox.hasPointerCapture(event.pointerId)) hitbox.releasePointerCapture(event.pointerId);
      if (moved) {
        let nearest = 0;
        destinations.forEach((destination, index) => {
          if (Math.hypot(destination.x - position.x, destination.y - position.y)
            < Math.hypot(destinations[nearest].x - position.x, destinations[nearest].y - position.y)) nearest = index;
        });
        waypoint = (nearest - 1 + destinations.length) % destinations.length;
        setAction("idle", performance.now());
        pauseUntil = performance.now() + 3500;
      } else {
        reactToClick();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      reactToClick();
    };

    const draw = (now: number) => {
      if (stop) return;
      const dt = Math.min((now - (previous || now)) / 1000, 0.05);
      previous = now;
      const resting = reducedMotion.matches || document.hidden;

      if (drag) {
        // Pointer movement controls the position until release.
      } else if (resting) {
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
          sendPosition(moveX, moveY);
        }
      }

      const width = pet.getBoundingClientRect().width;
      const height = pet.getBoundingClientRect().height;
      pet.style.transform = `translate3d(${position.x - width / 2}px, ${position.y - height / 2}px, 0)`;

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
    hitbox.addEventListener("pointerdown", onPointerDown);
    hitbox.addEventListener("pointermove", onPointerMove);
    hitbox.addEventListener("pointerup", finishPointer);
    hitbox.addEventListener("pointercancel", finishPointer);
    hitbox.addEventListener("keydown", onKeyDown);
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", layout);
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      hitbox.removeEventListener("pointerdown", onPointerDown);
      hitbox.removeEventListener("pointermove", onPointerMove);
      hitbox.removeEventListener("pointerup", finishPointer);
      hitbox.removeEventListener("pointercancel", finishPointer);
      hitbox.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", layout);
    };
  }, [visible]);

  return (
    <div ref={layerRef} className="miku-pet-layer">
      {visible && (
        <div ref={petRef} className="miku-pet">
          <button ref={hitboxRef} type="button" className="miku-pet-hitbox" aria-label="点击初音未来让她跳跃，或拖动她">
            <canvas ref={canvasRef} width={FRAME_WIDTH} height={FRAME_HEIGHT} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

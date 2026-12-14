import { useEffect, useRef, useState } from "react";
import "./miku-pet.css";

const FRAME_WIDTH = 192;
const FRAME_HEIGHT = 208;
const HOLD_MS = 5 * 60_000;
const PORTAL_OPEN_MS = 180;
const ENTRANCE_MS = 640;
const STORAGE_KEY = "portfolio-miku";
const ACTIONS = {
  idle: { row: 0, frames: 6, fps: 5 },
  right: { row: 1, frames: 8, fps: 9 },
  left: { row: 2, frames: 8, fps: 9 },
  wave: { row: 3, frames: 4, fps: 5 },
  jump: { row: 4, frames: 5, fps: 7 },
  sleepy: { row: 5, frames: 8, fps: 4 },
  smile: { row: 6, frames: 6, fps: 5 },
  front: { row: 7, frames: 6, fps: 7 },
  shy: { row: 8, frames: 6, fps: 5 },
} as const;

type Action = keyof typeof ACTIONS;
type Point = { x: number; y: number };
type Placement = Point & { until: number };
type PetSettings = { visible?: boolean; placement?: Placement };

const REST_ACTIONS = ["smile", "wave", "shy", "sleepy"] as const;
const CLICK_ACTIONS = ["jump", "smile", "shy", "wave"] as const;
const EXPRESSION_FRAMES: Partial<Record<Action, number>> = { smile: 3, shy: 1, sleepy: 4, jump: 1 };

function readSettings(): PetSettings {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

function saveSettings(settings: PetSettings) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // The pet still works when browser storage is unavailable.
  }
}

export default function MikuPet({ spriteUrl }: { spriteUrl: string }) {
  const [visible, setVisible] = useState(true);
  const settings = useRef<PetSettings>({});
  const layerRef = useRef<HTMLDivElement>(null);
  const petRef = useRef<HTMLDivElement>(null);
  const hitboxRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    settings.current = readSettings();
    setVisible(settings.current.visible !== false);
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    const pet = petRef.current;
    const hitbox = hitboxRef.current;
    const canvas = canvasRef.current;
    if (!visible || settings.current.visible === false || !layer || !pet || !hitbox || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const hero = document.querySelector<HTMLElement>("#home .hero-grid");
    const petSpace = document.querySelector<HTMLElement>("#home .hero-pet-space");
    const band = document.querySelector<HTMLElement>("#home .glitch-band");
    const petLane = document.querySelector<HTMLElement>("[data-pet-lane]");
    const sprite = new Image();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const openingAt = performance.now();
    let decoded = false;
    let assetFailed = false;
    let entersUntil = 0;
    let phase: "opening" | "entering" | "ready" = "opening";
    pet.dataset.phase = phase;
    hitbox.disabled = true;
    sprite.src = spriteUrl;
    sprite.decode().then(
      () => { decoded = true; },
      () => { assetFailed = true; },
    );
    let animationFrame = 0;
    let previous = 0;
    let action: Action = "wave";
    let actionStarted = performance.now();
    let pauseUntil = actionStarted + 1800;
    let nextRestAction = actionStarted + 4500;
    let restIndex = 0;
    let clickIndex = 0;
    let heldUntil = settings.current.placement?.until ?? 0;
    let waypoint = 0;
    let position: Point;
    let destinations: Point[] = [];
    let area: DOMRect;
    let width = 0;
    let height = 0;
    let drawnFrame = -1;
    let drag: { pointerId: number; startX: number; startY: number; origin: Point; moved: boolean } | null = null;

    const clampPosition = ({ x, y }: Point): Point => {
      const insetX = Math.min(area.width / 2, width / 2 + 8);
      const insetY = Math.min(area.height / 2, height / 2 + 8);
      return {
        x: Math.max(insetX, Math.min(area.width - insetX, x)),
        y: Math.max(insetY, Math.min(area.height - insetY, y)),
      };
    };

    const updateRoute = () => {
      const middle = hero?.getBoundingClientRect();
      const letters = band?.getBoundingClientRect();
      const mobile = area.width < 1100;
      const space = mobile ? petSpace?.getBoundingClientRect() : middle;
      const withinView = (rect: DOMRect | undefined) =>
        rect && rect.height > 0 && rect.top >= area.top && rect.bottom <= area.bottom;

      const edge = area.width - width / 2 - 20;
      let route = [
        { x: edge, y: area.height * 0.7 },
        { x: edge - Math.min(48, area.width * 0.12), y: area.height * 0.75 },
        { x: edge, y: area.height * 0.8 },
      ];

      const lane = petLane?.getBoundingClientRect();
      if (lane && lane.top >= 0 && lane.top + height < area.height) {
        route = [0.5, 0.55, 0.45].map(fraction => ({
          x: lane.left + lane.width * fraction,
          y: lane.top + height / 2,
        }));
      } else if (space && withinView(space)) {
        const y = space.top - area.top + space.height / 2;
        route = mobile
          ? [{ x: area.width / 2, y }, { x: area.width / 2 + 40, y }, { x: area.width / 2 - 40, y }]
          : [{ x: area.width * 0.43, y }, { x: area.width * 0.4, y: y - 20 }];
        if (!mobile && letters && withinView(letters)) {
          const bandY = letters.top - area.top + letters.height / 2;
          route.push({ x: area.width * 0.43, y: bandY }, { x: area.width * 0.67, y: bandY }, { x: area.width * 0.33, y: bandY });
        }
      }
      destinations = route.map(clampPosition);
      waypoint %= destinations.length;
    };

    const renderPosition = () => {
      pet.style.transform = `translate3d(${position.x - width / 2}px, ${position.y - height / 2}px, 0)`;
    };

    const layout = () => {
      area = layer.getBoundingClientRect();
      width = pet.offsetWidth;
      height = pet.offsetHeight;
      updateRoute();
      position = clampPosition(position ?? (heldUntil > Date.now() ? settings.current.placement! : destinations[0]));
      renderPosition();
    };

    const setAction = (next: Action, now: number) => {
      if (action === next) return;
      action = next;
      actionStarted = now;
    };

    const sendPosition = (dx: number, dy: number) => {
      if (!band || (dx === 0 && dy === 0)) return;
      window.dispatchEvent(new CustomEvent("portfolio-pet-position", {
        detail: { x: area.left + position.x, y: area.top + position.y, dx, dy },
      }));
    };

    const reactToClick = () => {
      const now = performance.now();
      const reaction = CLICK_ACTIONS[clickIndex++ % CLICK_ACTIONS.length];
      action = reaction;
      actionStarted = now;
      pauseUntil = now + (reaction === "jump" ? 720 : 1250);
      nextRestAction = now + 4500;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      hitbox.setPointerCapture(event.pointerId);
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        origin: { ...position },
        moved: false,
      };
      hitbox.classList.add("is-dragging");
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) <= 5) return;
      drag.moved = true;
      const old = position;
      position = clampPosition({ x: drag.origin.x + dx, y: drag.origin.y + dy });
      setAction("shy", performance.now());
      renderPosition();
      sendPosition(position.x - old.x, position.y - old.y);
    };

    const finishPointer = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const { moved } = drag;
      drag = null;
      hitbox.classList.remove("is-dragging");
      if (hitbox.hasPointerCapture(event.pointerId)) hitbox.releasePointerCapture(event.pointerId);
      if (!moved) {
        if (event.type === "pointerup") reactToClick();
        return;
      }
      heldUntil = Date.now() + HOLD_MS;
      settings.current.placement = { ...position, until: heldUntil };
      saveSettings(settings.current);
      const now = performance.now();
      setAction("smile", now);
      pauseUntil = now + 1250;
      nextRestAction = now + 4000;
    };

    const draw = (now: number) => {
      if (assetFailed) {
        pet.dataset.phase = "failed";
        return;
      }
      if (phase === "opening" && decoded && (motion.matches || now >= openingAt + PORTAL_OPEN_MS)) {
        phase = motion.matches ? "ready" : "entering";
        pet.dataset.phase = phase;
        action = motion.matches ? "idle" : "jump";
        actionStarted = now;
        entersUntil = now + (motion.matches ? 0 : ENTRANCE_MS);
        pauseUntil = entersUntil + 950;
        nextRestAction = entersUntil + 4000;
        hitbox.disabled = phase !== "ready";
      }
      if (phase === "entering" && (now >= entersUntil || motion.matches)) {
        phase = "ready";
        pet.dataset.phase = phase;
        setAction(motion.matches ? "idle" : "wave", now);
        hitbox.disabled = false;
      }
      const dt = Math.min((now - (previous || now)) / 1000, 0.05);
      previous = now;
      if (phase === "ready" && !drag && now >= pauseUntil) {
        if (heldUntil > Date.now() || motion.matches) {
          if (!motion.matches && now >= nextRestAction) {
            const next = REST_ACTIONS[restIndex++ % REST_ACTIONS.length];
            setAction(next, now);
            pauseUntil = now + ACTIONS[next].frames / ACTIONS[next].fps * 1000;
            nextRestAction = pauseUntil + 4500;
          } else {
            setAction("idle", now);
          }
        } else {
          const target = destinations[(waypoint + 1) % destinations.length];
          const dx = target.x - position.x;
          const dy = target.y - position.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 3) {
            waypoint = (waypoint + 1) % destinations.length;
            setAction(REST_ACTIONS[restIndex++ % REST_ACTIONS.length], now);
            pauseUntil = now + 2000;
          } else {
            const step = Math.min(distance, 82 * dt);
            const moveX = dx / distance * step;
            const moveY = dy / distance * step;
            position = { x: position.x + moveX, y: position.y + moveY };
            setAction(Math.abs(dy) > Math.abs(dx) * 1.5 ? "front" : dx < 0 ? "left" : "right", now);
            renderPosition();
            sendPosition(moveX, moveY);
          }
        }
      }

      if (decoded && phase !== "opening") {
        const state = ACTIONS[action];
        const index = motion.matches
          ? EXPRESSION_FRAMES[action] ?? 0
          : Math.floor((now - actionStarted) * state.fps / 1000) % state.frames;
        const spriteFrame = state.row * 8 + index;
        if (drawnFrame !== spriteFrame) {
          drawnFrame = spriteFrame;
          context.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
          context.drawImage(sprite, index * FRAME_WIDTH, state.row * FRAME_HEIGHT,
            FRAME_WIDTH, FRAME_HEIGHT, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
          pet.dataset.action = action;
          pet.dataset.ready = "true";
        }
      }
      animationFrame = requestAnimationFrame(draw);
    };

    const onClick = (event: MouseEvent) => {
      if (event.detail === 0) reactToClick();
    };

    layout();
    hitbox.addEventListener("pointerdown", onPointerDown);
    hitbox.addEventListener("pointermove", onPointerMove);
    hitbox.addEventListener("pointerup", finishPointer);
    hitbox.addEventListener("pointercancel", finishPointer);
    hitbox.addEventListener("lostpointercapture", finishPointer);
    hitbox.addEventListener("click", onClick);
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", updateRoute, { passive: true });
    animationFrame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrame);
      hitbox.removeEventListener("pointerdown", onPointerDown);
      hitbox.removeEventListener("pointermove", onPointerMove);
      hitbox.removeEventListener("pointerup", finishPointer);
      hitbox.removeEventListener("pointercancel", finishPointer);
      hitbox.removeEventListener("lostpointercapture", finishPointer);
      hitbox.removeEventListener("click", onClick);
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", updateRoute);
    };
  }, [spriteUrl, visible]);

  return (
    <div ref={layerRef} className="miku-pet-layer">
      {visible && (
        <div ref={petRef} className="miku-pet">
          <span className="miku-pet-portal" aria-hidden="true" />
          <button ref={hitboxRef} type="button" className="miku-pet-hitbox" aria-label="点击初音未来查看反应，或拖动她">
            <canvas ref={canvasRef} width={FRAME_WIDTH} height={FRAME_HEIGHT} aria-hidden="true" />
          </button>
        </div>
      )}
      <button
        type="button"
        className="miku-pet-toggle"
        onClick={() => {
          settings.current.visible = !visible;
          saveSettings(settings.current);
          setVisible(!visible);
        }}
      >
        {visible ? "关闭初音" : "唤回初音"}
      </button>
    </div>
  );
}

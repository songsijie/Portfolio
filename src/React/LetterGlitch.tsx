import { useRef, useEffect } from "react";

const LetterGlitch = ({
  glitchColors = ["#5e4491", "#A476FF", "#241a38"],
  glitchSpeed = 33,
  centerVignette = false,
  outerVignette = false,
  smooth = true,
}: {
  glitchColors: string[];
  glitchSpeed: number;
  centerVignette: boolean;
  outerVignette: boolean;
  smooth: boolean;
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const letters = useRef<
    {
      char: string;
      color: string;
      targetColor: string;
      colorProgress: number;
      flowX: number;
      flowY: number;
    }[]
  >([]);
  const grid = useRef({ columns: 0, rows: 0 });
  const context = useRef<CanvasRenderingContext2D | null>(null);
  const lastGlitchTime = useRef(Date.now());
  const arrival = useRef<{start: number | null; done: boolean}>({start: null, done: false});

  const fontSize = 16;
  const charWidth = 10;
  const charHeight = 20;

  const lettersAndSymbols = [
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z",
    "!",
    "@",
    "#",
    "$",
    "&",
    "*",
    "(",
    ")",
    "-",
    "_",
    "+",
    "=",
    "/",
    "[",
    "]",
    "{",
    "}",
    ";",
    ":",
    "<",
    ">",
    ",",
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
  ];

  const getRandomChar = () => {
    return lettersAndSymbols[
      Math.floor(Math.random() * lettersAndSymbols.length)
    ];
  };

  const getRandomColor = () => {
    return glitchColors[Math.floor(Math.random() * glitchColors.length)];
  };

  const hexToRgb = (hex: string) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, (m, r, g, b) => {
      return r + r + g + g + b + b;
    });

    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  const interpolateColor = (
    start: { r: number; g: number; b: number },
    end: { r: number; g: number; b: number },
    factor: number,
  ) => {
    const result = {
      r: Math.round(start.r + (end.r - start.r) * factor),
      g: Math.round(start.g + (end.g - start.g) * factor),
      b: Math.round(start.b + (end.b - start.b) * factor),
    };
    return `rgb(${result.r}, ${result.g}, ${result.b})`;
  };

  const calculateGrid = (width: number, height: number) => {
    const columns = Math.ceil(width / charWidth);
    const rows = Math.ceil(height / charHeight);
    return { columns, rows };
  };

  const initializeLetters = (columns: number, rows: number) => {
    grid.current = { columns, rows };
    const totalLetters = columns * rows;
    letters.current = Array.from({ length: totalLetters }, () => ({
      char: getRandomChar(),
      color: getRandomColor(),
      targetColor: getRandomColor(),
      colorProgress: 1,
      flowX: 0,
      flowY: 0,
    }));
  };

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = parent.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    if (context.current) {
      context.current.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const { columns, rows } = calculateGrid(rect.width, rect.height);
    initializeLetters(columns, rows);
    drawLetters();
  };

  const drawLetters = () => {
    if (!context.current || letters.current.length === 0) return;
    const ctx = context.current;
    const { width, height } = canvasRef.current!.getBoundingClientRect();
    ctx.clearRect(0, 0, width, height);
    if (!arrival.current.done && arrival.current.start === null) return;
    const elapsed = arrival.current.start === null ? 2000 : performance.now() - arrival.current.start;
    if (elapsed >= 1900) arrival.current.done = true;
    ctx.font = `${fontSize}px monospace`;
    ctx.textBaseline = "top";

    letters.current.forEach((letter, index) => {
      const x = (index % grid.current.columns) * charWidth;
      const y = Math.floor(index / grid.current.columns) * charHeight;
      ctx.fillStyle = letter.color;
      if (arrival.current.done) {
        ctx.fillText(letter.char, x + letter.flowX, y + letter.flowY);
        return;
      }
      // Stable per-cell seeds keep each flight path consistent across frames.
      const seed = Math.sin(index * 127.1 + 311.7) * 43758.5453;
      const random = seed - Math.floor(seed);
      const seedY = Math.sin(index * 269.5 + 183.3) * 43758.5453;
      const randomY = seedY - Math.floor(seedY);
      const delay = random * 550;
      const progress = arrival.current.done ? 1 : Math.max(0, Math.min(1, (elapsed - delay) / 1100));
      const remaining = Math.pow(1 - progress, 3);
      const dx = (random < .5 ? -1 : 1) * (width * .35 + randomY * 100);
      const dy = (randomY - .5) * (height + 100);
      ctx.globalAlpha = Math.min(1, progress * 3);
      ctx.save();
      ctx.translate(x + remaining * dx, y + remaining * dy);
      ctx.rotate(remaining * (random - .5) * .7);
      ctx.fillText(letter.char, 0, 0);
      ctx.restore();
      ctx.globalAlpha = 1;
    });
  };

  const updateLetters = () => {
    if (!letters.current || letters.current.length === 0) return; // Prevent accessing empty array

    const updateCount = Math.max(1, Math.floor(letters.current.length * 0.05));

    for (let i = 0; i < updateCount; i++) {
      const index = Math.floor(Math.random() * letters.current.length);
      if (!letters.current[index]) continue; // Skip if index is invalid

      letters.current[index].char = getRandomChar();
      letters.current[index].targetColor = getRandomColor();

      if (!smooth) {
        letters.current[index].color = letters.current[index].targetColor;
        letters.current[index].colorProgress = 1;
      } else {
        letters.current[index].colorProgress = 0;
      }
    }
  };

  const handleSmoothTransitions = () => {
    let needsRedraw = false;
    letters.current.forEach((letter) => {
      if (letter.colorProgress < 1) {
        letter.colorProgress += 0.05;
        if (letter.colorProgress > 1) letter.colorProgress = 1;

        const startRgb = hexToRgb(letter.color);
        const endRgb = hexToRgb(letter.targetColor);
        if (startRgb && endRgb) {
          letter.color = interpolateColor(
            startRgb,
            endRgb,
            letter.colorProgress,
          );
          needsRedraw = true;
        }
      }
    });

    if (needsRedraw) {
      drawLetters();
    }
  };

  const settleFlow = () => {
    let moving = false;
    letters.current.forEach(letter => {
      if (Math.abs(letter.flowX) < 0.1 && Math.abs(letter.flowY) < 0.1) {
        letter.flowX = 0;
        letter.flowY = 0;
        return;
      }
      letter.flowX *= 0.86;
      letter.flowY *= 0.86;
      moving = true;
    });
    return moving;
  };

  const animate = () => {
    const now = Date.now();
    if (!arrival.current.done) {
      drawLetters();
      animationRef.current = requestAnimationFrame(animate);
      return;
    }
    const flowing = settleFlow();
    if (now - lastGlitchTime.current >= glitchSpeed) {
      updateLetters();
      drawLetters();
      lastGlitchTime.current = now;
    } else if (flowing) {
      drawLetters();
    }

    if (smooth) {
      handleSmoothTransitions();
    }

    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    context.current = canvas.getContext("2d");
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        arrival.current = {start: performance.now(), done: false};
        observer.unobserve(canvas);
      }
    }, {threshold: .15});
    const skip = () => {
      observer.unobserve(canvas);
      arrival.current = {start: null, done: true};
      drawLetters();
    };
    const replay = () => {
      arrival.current = {start: null, done: motion.matches};
      if (!motion.matches && !document.querySelector('[data-swarm-arrivals]')) observer.observe(canvas);
    };
    const enter = () => {if(!motion.matches) arrival.current = {start: performance.now(), done: false};};
    canvas.addEventListener('portfolio-region-enter', enter);
    const preference = () => {if (motion.matches) skip();};
    const followPet = (event: Event) => {
      if (motion.matches || !arrival.current.done) return;
      const { x, y, dx, dy } = (event as CustomEvent<{x: number; y: number; dx: number; dy: number}>).detail;
      const rect = canvas.getBoundingClientRect();
      const localX = x - rect.left;
      const localY = y - rect.top;
      if (localX < -120 || localX > rect.width + 120 || localY < -120 || localY > rect.height + 120) return;
      const speed = Math.hypot(dx, dy);
      if (speed < 0.1) return;
      const directionX = dx / speed;
      const directionY = dy / speed;
      letters.current.forEach((letter, index) => {
        const cellX = (index % grid.current.columns) * charWidth;
        const cellY = Math.floor(index / grid.current.columns) * charHeight;
        const offsetX = cellX - localX;
        const offsetY = cellY - localY;
        const distance = Math.hypot(offsetX, offsetY);
        if (distance >= 115) return;
        const strength = (1 - distance / 115) ** 2;
        letter.flowX = Math.max(-16, Math.min(16, letter.flowX + (directionX * 7 - directionY * 4) * strength));
        letter.flowY = Math.max(-12, Math.min(12, letter.flowY + (directionY * 5 + directionX * 4) * strength));
      });
    };
    replay();
    resizeCanvas();
    animate();
    window.addEventListener('portfolio-motion-replay', replay);
    window.addEventListener('portfolio-motion-skip', skip);
    window.addEventListener('portfolio-pet-position', followPet);
    motion.addEventListener('change', preference);

    let resizeTimeout: NodeJS.Timeout;

    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        cancelAnimationFrame(animationRef.current as number);
        resizeCanvas();
        animate();
      }, 100);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      clearTimeout(resizeTimeout);
      observer.disconnect();
      canvas.removeEventListener('portfolio-region-enter', enter);
      window.removeEventListener('portfolio-motion-replay', replay);
      window.removeEventListener('portfolio-motion-skip', skip);
      window.removeEventListener('portfolio-pet-position', followPet);
      motion.removeEventListener('change', preference);
      cancelAnimationFrame(animationRef.current!);
      window.removeEventListener("resize", handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glitchSpeed, smooth]);

  return (
    <div className="relative w-full h-full bg-[#101010] overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
      {outerVignette && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-[radial-gradient(circle,_rgba(16,16,16,0)_60%,_rgba(16,16,16,1)_100%)]"></div>
      )}
      {centerVignette && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-[radial-gradient(circle,_rgba(0,0,0,0.8)_0%,_rgba(0,0,0,0)_60%)]"></div>
      )}
    </div>
  );
};

export default LetterGlitch;

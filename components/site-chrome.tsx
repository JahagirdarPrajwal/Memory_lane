"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { Music2, Volume2, VolumeX } from "lucide-react";
import cursorEmoji from "@/Middle Finger Emoji.png";

type ManifestSticker = {
  src: string;
  width: number;
  height: number;
};

type StickerManifest = {
  stars: ManifestSticker[];
  pebbles: ManifestSticker[];
};

type FloatingSticker = ManifestSticker & {
  id: string;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  dx: number;
  dy: number;
  rotation: number;
};

const sections = [
  { id: "hello", label: "Hello" },
  { id: "letters", label: "Letters" },
  { id: "archive", label: "Archive" },
  { id: "contribute", label: "Add photos" },
  { id: "sticker-vault", label: "Sticker vault" },
  { id: "guestbook", label: "Guestbook" },
];

const desktopStickerAnchors: ReadonlyArray<readonly [number, number]> = [
  [2, 3],
  [14, 5],
  [48, 4],
  [83, 7],
  [96, 4],
  [3, 30],
  [48, 34],
  [55, 49],
  [43, 58],
  [97, 42],
  [4, 73],
  [50, 78],
  [95, 77],
  [3, 95],
  [25, 94],
  [53, 95],
  [79, 93],
  [97, 95],
];

const compactStickerAnchors: ReadonlyArray<readonly [number, number]> = [
  [8, 8],
  [48, 9],
  [91, 10],
  [9, 43],
  [49, 39],
  [55, 61],
  [91, 50],
  [9, 90],
  [50, 91],
  [91, 89],
];

const musicEvent = "memoryroll:music-change";
const subscribeToMusic = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(musicEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(musicEvent, callback);
  };
};
const getMusicSnapshot = () => window.localStorage.getItem("memoryroll-music") === "on";
const getServerMusicSnapshot = () => false;

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function FloatingStickers() {
  const reduceMotion = useReducedMotion();
  const [manifest, setManifest] = useState<StickerManifest | null>(null);
  const [isCompact, setIsCompact] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    fetch("/stickers/manifest.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: StickerManifest | null) => setManifest(data))
      .catch(() => setManifest(null));

    const media = window.matchMedia("(max-width: 720px)");
    const syncCompact = () => setIsCompact(media.matches);
    const syncVisibility = () => setIsVisible(!document.hidden);
    syncCompact();
    media.addEventListener("change", syncCompact);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      media.removeEventListener("change", syncCompact);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  const stickers = useMemo<FloatingSticker[]>(() => {
    if (!manifest) return [];
    const source = [...manifest.stars, ...manifest.pebbles];
    if (!source.length) return [];
    const random = seededRandom(26072026);
    const anchors = isCompact ? compactStickerAnchors : desktopStickerAnchors;
    const count = isCompact ? 14 : 42;
    return Array.from({ length: count }, (_, index) => {
      const sticker = source[Math.floor(random() * source.length)];
      const anchor = anchors[index];
      return {
        ...sticker,
        id: `${sticker.src}-${index}`,
        left: anchor ? anchor[0] + (random() - 0.5) * 3 : 2 + random() * 92,
        top: anchor ? anchor[1] + (random() - 0.5) * 3 : 2 + random() * 92,
        size: (isCompact ? 15 : 20) + random() * (isCompact ? 23 : 42),
        duration: 10 + random() * 16,
        delay: -random() * 12,
        dx: isCompact ? -21 + random() * 42 : -45 + random() * 90,
        dy: isCompact ? -24 + random() * 48 : -55 + random() * 110,
        rotation: -80 + random() * 160,
      };
    });
  }, [isCompact, manifest]);

  if (!isVisible || !manifest) return null;

  return (
    <div className="floating-sticker-field" aria-hidden="true">
      {stickers.map((sticker, index) => (
        <motion.img
          key={sticker.id}
          src={sticker.src}
          alt=""
          className={
            (isCompact ? index < 2 : index % 6 === 0)
              ? "floating-sticker twinkle"
              : "floating-sticker"
          }
          style={{
            left: `${sticker.left}%`,
            top: `${sticker.top}%`,
            width: sticker.size,
            height: sticker.size,
          }}
          initial={{ opacity: 0, scale: 0.65 }}
          animate={
            reduceMotion
              ? { opacity: 0.58, scale: 1 }
              : {
                  opacity: [0.34, 0.78, 0.48, 0.34],
                  x: [0, sticker.dx, sticker.dx * -0.55, 0],
                  y: [0, sticker.dy, sticker.dy * 0.4, 0],
                  rotate: [0, sticker.rotation, sticker.rotation * -0.35, 0],
                  scale: [0.92, 1.08, 0.96, 0.92],
                }
          }
          transition={{
            duration: reduceMotion ? 0.3 : sticker.duration,
            delay: reduceMotion ? 0 : sticker.delay,
            repeat: reduceMotion ? 0 : Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const smoothX = useSpring(x, { stiffness: 650, damping: 38, mass: 0.35 });
  const smoothY = useSpring(y, { stiffness: 650, damping: 38, mass: 0.35 });
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer || reduceMotion) return;
    document.body.classList.add("cursor-ready");
    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    const over = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      setHovering(Boolean(target.closest("a, button, input, textarea, [data-cursor='play']")));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    return () => {
      document.body.classList.remove("cursor-ready");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
    };
  }, [reduceMotion, x, y]);

  if (reduceMotion) return null;
  return (
    <motion.img
      className="cursor-emoji"
      src={cursorEmoji.src}
      alt=""
      aria-hidden="true"
      style={{ x: smoothX, y: smoothY }}
      animate={{ scale: hovering ? 1.24 : 1, rotate: hovering ? -8 : 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
    />
  );
}

function MusicToggle() {
  const playing = useSyncExternalStore(
    subscribeToMusic,
    getMusicSnapshot,
    getServerMusicSnapshot,
  );
  const [message, setMessage] = useState(false);

  const toggle = () => {
    const next = !playing;
    window.localStorage.setItem("memoryroll-music", next ? "on" : "off");
    window.dispatchEvent(new Event(musicEvent));
    setMessage(true);
    window.setTimeout(() => setMessage(false), 2600);
  };

  return (
    <div className="music-control">
      <AnimatePresence>
        {message && (
          <motion.div
            className="music-toast"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <Music2 size={15} />
            Song slot ready — add your anthem later.
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        className={`music-button ${playing ? "is-playing" : ""}`}
        aria-label={playing ? "Turn demo music off" : "Turn demo music on"}
        aria-pressed={playing}
        onClick={toggle}
        whileTap={{ scale: 0.9 }}
      >
        {playing ? <Volume2 size={20} /> : <VolumeX size={20} />}
        <span className="music-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </motion.button>
    </div>
  );
}

function SectionNav() {
  const [active, setActive] = useState("hello");

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => Boolean(element));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -50%", threshold: [0.05, 0.25, 0.5] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="section-nav" aria-label="MemoryRoll sections">
      <a className="nav-monogram" href="#hello" aria-label="Back to the beginning">
        MR
      </a>
      <div className="nav-dots">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className={active === section.id ? "active" : ""}
            aria-label={`Go to ${section.label}`}
            aria-current={active === section.id ? "location" : undefined}
          >
            <span>{section.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

export function SiteChrome() {
  return (
    <>
      <FloatingStickers />
      <CustomCursor />
      <SectionNav />
      <MusicToggle />
    </>
  );
}

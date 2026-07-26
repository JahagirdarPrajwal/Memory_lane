"use client";

import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  FileText,
  FolderOpen,
  Globe2,
  Monitor,
  Trash2,
  Wifi,
  X,
} from "lucide-react";

type ManifestSticker = {
  src: string;
  width: number;
  height: number;
};

type StickerManifest = {
  whatsapp?: ManifestSticker[];
};

type Point = {
  x: number;
  y: number;
};

type StickerPlacement = ManifestSticker & {
  id: string;
  size: number;
  targetX: number;
  targetY: number;
  rotation: number;
};

type VaultPhase = "idle" | "rattling" | "open" | "recalling";

type AdaptiveNavigator = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

const desktopIcons = [
  { label: "Computer", Icon: Monitor },
  { label: "Recycle Bin", Icon: Trash2 },
  { label: "Internet", Icon: Globe2 },
  { label: "Documents", Icon: FileText },
];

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

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function getViewportSize() {
  return {
    width: window.visualViewport?.width ?? window.innerWidth,
    height: window.visualViewport?.height ?? window.innerHeight,
  };
}

function selectStickerSet(stickers: ManifestSticker[], reducedMotion: boolean) {
  const { width } = getViewportSize();
  if (width >= 720) return stickers;
  const adaptiveNavigator = navigator as AdaptiveNavigator;
  const constrained =
    reducedMotion ||
    adaptiveNavigator.connection?.saveData === true ||
    (adaptiveNavigator.deviceMemory !== undefined && adaptiveNavigator.deviceMemory <= 4);
  const limit = Math.min(stickers.length, constrained ? 20 : 36);
  if (limit === stickers.length) return stickers;

  return Array.from({ length: limit }, (_, index) => {
    const sourceIndex = Math.floor((index * stickers.length) / limit);
    return stickers[sourceIndex];
  });
}

function createPlacements(stickers: ManifestSticker[]): StickerPlacement[] {
  const random = seededRandom(25072026);
  const { width, height } = getViewportSize();
  const compact = width < 720;
  const clusters = compact
    ? [
        [0.24, 0.26],
        [0.5, 0.38],
        [0.76, 0.27],
        [0.3, 0.69],
        [0.7, 0.68],
      ]
    : [
        [0.2, 0.24],
        [0.34, 0.33],
        [0.5, 0.22],
        [0.68, 0.31],
        [0.82, 0.25],
        [0.24, 0.67],
        [0.43, 0.72],
        [0.61, 0.62],
        [0.79, 0.69],
      ];

  return stickers.map((sticker, index) => {
    const size = (compact ? 52 : 72) + random() * (compact ? 42 : 72);
    const usePile = index % 4 === 0 || index % 9 === 0;
    const cluster = clusters[index % clusters.length];
    const rawX = usePile
      ? cluster[0] * width + (random() - 0.5) * width * (compact ? 0.12 : 0.1)
      : width * (0.12 + random() * 0.76);
    const rawY = usePile
      ? cluster[1] * height + (random() - 0.5) * height * 0.12
      : height * (0.14 + random() * 0.72);
    const horizontalPadding = 14 + size / 2;
    const topSafeArea = (compact ? 78 : 72) + size / 2;
    const bottomSafeArea = (compact ? 68 : 58) + size / 2;

    return {
      ...sticker,
      id: `${sticker.src}-${index}`,
      size,
      targetX: Math.max(horizontalPadding, Math.min(width - horizontalPadding, rawX)),
      targetY: Math.max(topSafeArea, Math.min(height - bottomSafeArea, rawY)),
      rotation: -24 + random() * 48,
    };
  });
}

function DraggableSticker({
  placement,
  index,
  count,
  phase,
  burstOrigin,
  recallOrigin,
  constraintsRef,
  zCounterRef,
  reducedMotion,
  compact,
  interactive,
}: {
  placement: StickerPlacement;
  index: number;
  count: number;
  phase: "open" | "recalling";
  burstOrigin: Point;
  recallOrigin: Point;
  constraintsRef: RefObject<HTMLDivElement | null>;
  zCounterRef: RefObject<number>;
  reducedMotion: boolean;
  compact: boolean;
  interactive: boolean;
}) {
  const destination =
    phase === "open"
      ? {
          x: placement.targetX - burstOrigin.x,
          y: placement.targetY - burstOrigin.y,
          scale: 1,
          rotate: placement.rotation,
          opacity: 1,
        }
      : {
          x: recallOrigin.x - burstOrigin.x,
          y: recallOrigin.y - burstOrigin.y,
          scale: 0.08,
          rotate: 0,
          opacity: 0,
        };

  const bringForward = (event: ReactPointerEvent<HTMLImageElement>) => {
    zCounterRef.current += 1;
    event.currentTarget.style.zIndex = String(zCounterRef.current);
  };

  return (
    <motion.img
      className="vault-sticker"
      src={placement.src}
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
      data-cursor="play"
      style={{
        left: burstOrigin.x - placement.size / 2,
        top: burstOrigin.y - placement.size / 2,
        width: placement.size,
        height: placement.size,
        zIndex: 10 + index,
      }}
      initial={{ x: 0, y: 0, scale: 0.04, rotate: 0, opacity: 0 }}
      animate={destination}
      transition={
        phase === "open"
          ? {
              duration: reducedMotion ? 0.2 : 0.62,
              delay: reducedMotion ? 0 : Math.min(index * 0.0045, 0.45),
              ease: [0.16, 0.82, 0.26, 1],
            }
          : {
              duration: reducedMotion ? 0.16 : 0.48,
              delay: reducedMotion ? 0 : Math.min((count - index) * 0.0012, 0.12),
              ease: [0.4, 0, 0.6, 1],
            }
      }
      drag={phase === "open" && interactive}
      dragConstraints={constraintsRef}
      dragElastic={compact ? 0 : 0.04}
      dragMomentum={false}
      whileDrag={{ scale: 1.08, filter: "drop-shadow(0 18px 12px rgba(3, 9, 26, .3))" }}
      onPointerDown={bringForward}
    />
  );
}

function StickerChaosOverlay({
  placements,
  phase,
  burstOrigin,
  recallOrigin,
  onClose,
  reducedMotion,
  compact,
}: {
  placements: StickerPlacement[];
  phase: "open" | "recalling";
  burstOrigin: Point;
  recallOrigin: Point;
  onClose: () => void;
  reducedMotion: boolean;
  compact: boolean;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const zCounter = useRef(placements.length + 20);
  // Enable dragging only after the burst has flown out. Turning drag on at the
  // same time as the position animation lets Framer's drag hijack x/y and cancel
  // the burst (which is why it looked "straight" in the production build).
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (phase !== "open") return;
    const timer = window.setTimeout(() => setInteractive(true), reducedMotion ? 260 : 1150);
    return () => window.clearTimeout(timer);
  }, [phase, reducedMotion]);

  return (
    <div
      ref={overlayRef}
      className={`sticker-chaos-overlay is-${phase} ${compact ? "is-compact" : ""}`}
    >
      {placements.map((placement, index) => (
        <DraggableSticker
          key={placement.id}
          placement={placement}
          index={index}
          count={placements.length}
          phase={phase}
          burstOrigin={burstOrigin}
          recallOrigin={recallOrigin}
          constraintsRef={overlayRef}
          zCounterRef={zCounter}
          reducedMotion={reducedMotion}
          compact={compact}
          interactive={interactive}
        />
      ))}
      <motion.button
        type="button"
        className="sticker-chaos-close"
        onClick={onClose}
        aria-label="Put every sticker back in the folder"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: phase === "open" ? 1 : 0, scale: phase === "open" ? 1 : 0.7 }}
        whileHover={{ scale: 1.08, rotate: -4 }}
        whileTap={{ scale: 0.92 }}
        autoFocus={phase === "open"}
      >
        <X size={28} strokeWidth={2.6} />
      </motion.button>
      <motion.div
        className="sticker-chaos-hint"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: phase === "open" ? 1 : 0, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        grab them · move them · make the mess worse
      </motion.div>
    </div>
  );
}

export function StickerVault() {
  const reducedMotion = Boolean(useReducedMotion());
  const desktopRef = useRef<HTMLDivElement>(null);
  const folderRef = useRef<HTMLButtonElement>(null);
  const manifestPromiseRef = useRef<Promise<ManifestSticker[]> | null>(null);
  const preloadPromiseRef = useRef<Promise<void> | null>(null);
  const preloadKeyRef = useRef("");
  const openAttemptRef = useRef(0);
  const closeTimerRef = useRef<number | null>(null);
  const openViewportRef = useRef<{ width: number; height: number } | null>(null);
  const [stickers, setStickers] = useState<ManifestSticker[]>([]);
  const [placements, setPlacements] = useState<StickerPlacement[]>([]);
  const [phase, setPhase] = useState<VaultPhase>("idle");
  const [burstOrigin, setBurstOrigin] = useState<Point>({ x: 0, y: 0 });
  const [recallOrigin, setRecallOrigin] = useState<Point>({ x: 0, y: 0 });
  const [compactMode, setCompactMode] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadManifest = useCallback(() => {
    if (!manifestPromiseRef.current) {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      const request = fetch("/stickers/manifest.json", { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error("Sticker manifest could not be loaded.");
          return response.json() as Promise<StickerManifest>;
        })
        .then((manifest) => manifest.whatsapp ?? [])
        .finally(() => window.clearTimeout(timeout));
      manifestPromiseRef.current = request;
      void request.catch(() => {
        if (manifestPromiseRef.current === request) manifestPromiseRef.current = null;
      });
    }
    return manifestPromiseRef.current;
  }, []);

  const preloadStickers = useCallback((items: ManifestSticker[]) => {
    const key = `${items.length}:${items[0]?.src ?? ""}:${items.at(-1)?.src ?? ""}`;
    if (!preloadPromiseRef.current || preloadKeyRef.current !== key) {
      preloadKeyRef.current = key;
      const loadOne = (item: ManifestSticker) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          let settled = false;
          const timeout = window.setTimeout(() => done(), 2400);
          const done = () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timeout);
            resolve();
          };
          image.onload = done;
          image.onerror = done;
          image.src = item.src;
          if (image.decode) void image.decode().then(done).catch(done);
        });
      const request = (async () => {
        for (let start = 0; start < items.length; start += 8) {
          await Promise.all(items.slice(start, start + 8).map(loadOne));
        }
      })();
      preloadPromiseRef.current = request;
      void request.catch(() => {
        if (preloadPromiseRef.current === request) preloadPromiseRef.current = null;
      });
    }
    return preloadPromiseRef.current;
  }, []);

  useEffect(() => {
    let active = true;
    void loadManifest()
      .then((items) => {
        if (active) setStickers(items);
      })
      .catch(() => {
        if (active) setLoadError("The sticker index is hiding. Try the folder again.");
      });
    return () => {
      active = false;
    };
  }, [loadManifest]);

  useEffect(() => {
    const node = desktopRef.current;
    if (!node) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        void loadManifest()
          .then((items) => preloadStickers(selectStickerSet(items, prefersReducedMotion)))
          .catch(() => undefined);
        observer.disconnect();
      },
      { rootMargin: "550px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadManifest, preloadStickers]);

  const isChaosActive = phase === "open" || phase === "recalling";
  useEffect(() => {
    if (isChaosActive) document.body.classList.add("sticker-chaos-open");
    else document.body.classList.remove("sticker-chaos-open");
    return () => document.body.classList.remove("sticker-chaos-open");
  }, [isChaosActive]);

  const closeVault = useCallback(() => {
    if (phase === "rattling") {
      openAttemptRef.current += 1;
      setPhase("idle");
      folderRef.current?.focus();
      return;
    }
    if (phase !== "open") return;
    openAttemptRef.current += 1;
    const folder = folderRef.current?.getBoundingClientRect();
    if (folder) {
      setRecallOrigin({ x: folder.left + folder.width / 2, y: folder.top + folder.height / 2 });
    }
    setPhase("recalling");
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(
      () => {
        setPhase("idle");
        folderRef.current?.focus();
      },
      reducedMotion ? 220 : 720,
    );
  }, [phase, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeVault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeVault]);

  useEffect(() => {
    if (phase !== "open") return;
    // Only recall when the viewport genuinely changes (rotation / real resize),
    // not for scrollbar removal or a mobile URL bar that shifts by a few pixels.
    const baseline = openViewportRef.current ?? getViewportSize();
    const onOrientationChange = () => closeVault();
    const onResize = () => {
      const next = getViewportSize();
      if (
        Math.abs(next.width - baseline.width) > 120 ||
        Math.abs(next.height - baseline.height) > 220
      ) {
        closeVault();
      }
    };
    window.addEventListener("orientationchange", onOrientationChange);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("orientationchange", onOrientationChange);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, [closeVault, phase]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  const openVault = async () => {
    if (phase !== "idle") return;
    const folder = folderRef.current?.getBoundingClientRect();
    if (!folder) return;
    const attempt = openAttemptRef.current + 1;
    openAttemptRef.current = attempt;
    const origin = { x: folder.left + folder.width / 2, y: folder.top + folder.height / 2 };
    setLoadError("");
    setBurstOrigin(origin);
    setRecallOrigin(origin);
    setPhase("rattling");

    try {
      const items = stickers.length ? stickers : await loadManifest();
      if (!items.length) throw new Error("No stickers were found.");
      setStickers(items);
      const selectedItems = selectStickerSet(items, reducedMotion);
      void preloadStickers(selectedItems).catch(() => undefined);
      await wait(reducedMotion ? 120 : 680);
      if (attempt !== openAttemptRef.current) return;
      const liveFolder = folderRef.current?.getBoundingClientRect();
      if (!liveFolder) throw new Error("The folder moved.");
      const liveOrigin = {
        x: liveFolder.left + liveFolder.width / 2,
        y: liveFolder.top + liveFolder.height / 2,
      };
      setBurstOrigin(liveOrigin);
      setRecallOrigin(liveOrigin);
      openViewportRef.current = getViewportSize();
      setCompactMode(getViewportSize().width < 720);
      setPlacements(createPlacements(selectedItems));
      setPhase("open");
    } catch {
      if (attempt !== openAttemptRef.current) return;
      setLoadError("The sticker index is hiding. Try the folder again.");
      setPhase("idle");
    }
  };

  const overlay =
    (phase === "open" || phase === "recalling") && typeof document !== "undefined"
      ? createPortal(
          <StickerChaosOverlay
            placements={placements}
            phase={phase}
            burstOrigin={burstOrigin}
            recallOrigin={recallOrigin}
            onClose={closeVault}
            reducedMotion={reducedMotion}
            compact={compactMode}
          />,
          document.body,
        )
      : null;

  return (
    <>
      <div ref={desktopRef} className="win7 sticker-desktop-shell">
        <div className="window active glass sticker-desktop-window">
          <div className="title-bar">
            <div className="title-bar-text">Sticker Vault — Windows Explorer</div>
            <div className="title-bar-controls">
              <button type="button" aria-label="Minimize" disabled />
              <button type="button" aria-label="Maximize" disabled />
              <button type="button" aria-label="Close" disabled />
            </div>
          </div>
          <div className="window-body sticker-window-body">
            <div className="sticker-desktop">
              <div className="desktop-icons" aria-hidden="true">
                {desktopIcons.map(({ label, Icon }) => (
                  <div className="desktop-icon" key={label}>
                    <span>
                      <Icon size={34} strokeWidth={1.5} />
                    </span>
                    <small>{label}</small>
                  </div>
                ))}
              </div>

              <div className="sticker-vault-folder-positioner">
                <motion.button
                  ref={folderRef}
                  type="button"
                  className={`sticker-vault-folder is-${phase}`}
                  onClick={openVault}
                  data-cursor="play"
                  aria-label={`Open Highly Classified Reactions containing ${stickers.length || 105} stickers`}
                  animate={
                    phase === "rattling" && !reducedMotion
                      ? {
                          x: [0, -5, 6, -7, 6, -4, 3, 0],
                          rotate: [0, -3, 4, -5, 4, -2, 2, 0],
                          scale: [1, 1.04, 1.08, 1.04, 1.1, 1.05, 1],
                        }
                      : { x: 0, rotate: 0, scale: 1 }
                  }
                  transition={
                    phase === "rattling"
                      ? { duration: 0.52, repeat: Infinity, ease: "easeInOut" }
                      : { duration: 0.2 }
                  }
                  whileHover={phase === "idle" ? { y: -5, scale: 1.03 } : undefined}
                  whileTap={phase === "idle" ? { scale: 0.96 } : undefined}
                >
                  <span className="vault-folder-icon">
                    <FolderOpen size={72} strokeWidth={1.05} fill="currentColor" />
                    <i>{stickers.length || 105}</i>
                  </span>
                  <strong>Highly Classified Reactions</strong>
                  <small>{phase === "rattling" ? "containment failing..." : "double-click-ish to open"}</small>
                </motion.button>
              </div>

              <div className="desktop-note" aria-hidden="true">
                <b>CAUTION</b>
                <span>folder appears emotionally unstable</span>
              </div>

              <div className="windows-taskbar" aria-hidden="true">
                <div className="start-orb">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="taskbar-pins">
                  <FolderOpen size={24} fill="currentColor" />
                  <Globe2 size={22} />
                </div>
                <div className="taskbar-tray">
                  <Wifi size={15} />
                  <span>4:04 PM<br />25/07/26</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="desktop-instruction">
          Open the suspiciously full folder. Drag whatever escapes.
        </p>
        {loadError && <p className="vault-load-error">{loadError}</p>}
      </div>
      {overlay}
    </>
  );
}

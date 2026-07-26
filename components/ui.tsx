"use client";

import Image from "next/image";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { KeyRound, Sparkles, X } from "lucide-react";
import type { Letter, Person } from "@/data/types";

export function PaperCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`paper-card ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
  align = "left",
  light = false,
}: {
  eyebrow: string;
  title: ReactNode;
  copy: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <header className={`section-heading ${align === "center" ? "is-centered" : ""} ${light ? "is-light" : ""}`}>
      <span className="eyebrow">
        <Sparkles size={14} aria-hidden="true" />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      <p>{copy}</p>
    </header>
  );
}

export function Typewriter({
  greeting,
  paragraphs,
  closing,
  signature,
}: {
  greeting: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}) {
  const reduceMotion = useReducedMotion();
  const fullText = `${greeting}\n\n${paragraphs.join("\n\n")}\n\n${closing}\n${signature}`;
  const [visibleCharacters, setVisibleCharacters] = useState(reduceMotion ? fullText.length : 0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setVisibleCharacters((current) => {
        if (current >= fullText.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + 2;
      });
    }, 18);
    return () => window.clearInterval(timer);
  }, [fullText.length, reduceMotion]);

  return (
    <div className="typed-letter" aria-label={fullText}>
      {fullText.slice(0, visibleCharacters)}
      {visibleCharacters < fullText.length && <span className="type-caret" aria-hidden="true" />}
    </div>
  );
}

export function Confetti({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 26 }, (_, index) => (
        <i
          key={index}
          style={
            {
              "--confetti-x": `${-190 + ((index * 47) % 380)}px`,
              "--confetti-y": `${130 + ((index * 29) % 210)}px`,
              "--confetti-delay": `${(index % 7) * 35}ms`,
              "--confetti-rotate": `${120 + index * 41}deg`,
              "--confetti-color": [
                "#ffd53d",
                "#ff6b55",
                "#72d4dd",
                "#f6eee0",
                "#ff78ac",
                "#8bd16f",
              ][index % 6],
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function PasswordModal({
  person,
  letter,
  onClose,
}: {
  person: Person;
  letter: Letter;
  onClose: () => void;
}) {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    inputRef.current?.focus();
    document.body.classList.add("modal-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("modal-open");
    };
  }, [onClose]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.trim().toLocaleLowerCase() === letter.password.toLocaleLowerCase()) {
      setUnlocked(true);
      setError("");
      return;
    }
    setError("Nope. Your secret-agent training needs work.");
    setShake((current) => current + 1);
  };

  return (
    <motion.div
      className="modal-backdrop"
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <motion.div
        className={`letter-modal ${unlocked ? "is-unlocked" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={unlocked ? "unlocked-letter-title" : "letter-modal-title"}
        initial={{ y: 34, opacity: 0, rotate: -1.5, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
        exit={{ y: 24, opacity: 0, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close letter">
          <X size={22} />
        </button>
        <Confetti active={unlocked} />
        <AnimatePresence mode="wait">
          {!unlocked ? (
            <motion.div
              className="password-panel"
              key={`locked-${shake}`}
              initial={shake ? { x: -12 } : { opacity: 0 }}
              animate={shake ? { x: [-12, 12, -9, 9, 0] } : { opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: shake ? 0.38 : 0.2 }}
            >
              <div className="lock-portrait" style={{ "--person-accent": person.accent } as CSSProperties}>
                <Image src={person.cutout} alt="" fill sizes="150px" />
                <span>
                  <KeyRound size={19} />
                </span>
              </div>
              <span className="modal-kicker">Top secret-ish</span>
              <h3 id="letter-modal-title">Are you really {person.name}?</h3>
              <p>Enter the password you were given. Or try the very secure demo password: your first name.</p>
              <form onSubmit={submit}>
                <label htmlFor={`password-${person.id}`}>Your secret word</label>
                <div className="password-row">
                  <input
                    ref={inputRef}
                    id={`password-${person.id}`}
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="off"
                    placeholder="psst... type it here"
                  />
                  <button type="submit">Unlock</button>
                </div>
                <span className="password-error" role="alert">
                  {error}
                </span>
              </form>
            </motion.div>
          ) : (
            <motion.div
              className="unlocked-letter"
              key="unlocked"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <h3 id="unlocked-letter-title" className="sr-only">
                A private letter for {person.name}
              </h3>
              <div className="letter-paper">
                <span className="letter-stamp">for {person.name}, only</span>
                <Typewriter
                  greeting={letter.greeting}
                  paragraphs={letter.paragraphs}
                  closing={letter.closing}
                  signature={letter.signature}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

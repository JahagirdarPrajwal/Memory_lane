"use client";

import Image from "next/image";
import type { CSSProperties, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  Carrot,
  ChevronRight,
  Cloud,
  CloudUpload,
  Crown,
  Drama,
  ExternalLink,
  Flame,
  FolderHeart,
  HardDrive,
  Heart,
  ImageIcon,
  Images,
  KeyRound,
  LockKeyhole,
  Medal,
  MoreHorizontal,
  MousePointer2,
  Send,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { people } from "@/data/people";
import { letters } from "@/data/letters";
import { archiveFolders, contributionDrop } from "@/data/archive";
import { awards } from "@/data/awards";
import type { Award, Person } from "@/data/types";
import { PaperCard, PasswordModal, SectionHeading } from "@/components/ui";
import { StickerVault } from "@/components/sticker-vault";
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import finaleFrame from "@/frame image.jpeg";

type GuestNote = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  demo?: boolean;
};

const demoNotes: GuestNote[] = [];

const letterPeople = people.filter((person) => person.id !== "avni");

const GUESTBOOK_KEY = "memoryroll-guestbook";

function formatNoteDate(value: unknown): string {
  const date =
    value instanceof Timestamp ? value.toDate() : value instanceof Date ? value : null;
  if (!date) return "just now";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function readLocalNotes(): GuestNote[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(GUESTBOOK_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function HeroFace({ person, index }: { person: Person; index: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      className={`hero-face hero-face-${index + 1}`}
      style={
        {
          "--face-accent": person.accent,
          "--face-tilt": `${person.tilt}deg`,
        } as CSSProperties
      }
      initial={reduceMotion ? false : { opacity: 0, y: 55, rotate: person.tilt * 1.8 }}
      animate={{ opacity: 1, y: 0, rotate: person.tilt }}
      transition={{ delay: 0.26 + index * 0.1, type: "spring", stiffness: 125, damping: 13 }}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -15,
              rotate: [person.tilt, person.tilt - 6, person.tilt + 5, person.tilt],
              scale: 1.06,
              transition: { duration: 0.5 },
            }
      }
      whileTap={{ scale: 0.94 }}
      onClick={() =>
        document
          .getElementById("letters")
          ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" })
      }
      aria-label={`${person.name}: ${person.catchphrase}. Go to their letter.`}
    >
      <span className="face-bubble">{person.catchphrase}</span>
      <span className="face-image">
        <Image
          src={person.cutout}
          alt={`${person.name} paper face cutout`}
          width={300}
          height={300}
          priority
        />
      </span>
      <span className="face-name">{person.name}</span>
    </motion.button>
  );
}

function Landing() {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <section className="hero-section" id="hello">
      <div className="hero-paper-sun" aria-hidden="true" />
      <div className="hero-copy">
        <motion.span
          className="hero-kicker"
          initial={reduceMotion ? false : { opacity: 0, rotate: -5, scale: 0.85 }}
          animate={{ opacity: 1, rotate: reduceMotion ? 0 : -2, scale: 1 }}
          transition={reduceMotion ? { duration: 0 } : { delay: 0.15, type: "spring" }}
        >
          an unnecessarily official collection
        </motion.span>
        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { delay: 0.05, duration: 0.7 }}
        >
          Four years.
          <br />
          Six <span>idiots.</span> One story.
        </motion.h1>
        <motion.p
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduceMotion ? { duration: 0 } : { delay: 0.45 }}
        >
          A tiny internet scrapbook for the people who turned ordinary days into the good old days.
        </motion.p>
      </div>

      <div className="face-lineup" aria-label="The six people in this story">
        {people.map((person, index) => (
          <HeroFace key={person.id} person={person} index={index} />
        ))}
      </div>

      <div className="hero-footnote" aria-hidden="true">
        <span>est. sometime between the first deadline and the first bad group photo</span>
      </div>

      <motion.a
        className="scroll-ticket"
        href="#letters"
        initial={reduceMotion ? false : { opacity: 0, y: -8 }}
        animate={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, 7, 0] }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { opacity: { delay: 1 }, y: { repeat: Infinity, duration: 1.8 } }
        }
      >
        <MousePointer2 size={17} />
        scroll for classified material
        <ArrowDown size={16} />
      </motion.a>
    </section>
  );
}

function LettersSection({
  onSelect,
}: {
  onSelect: (person: Person) => void;
}) {
  return (
    <section className="letters-section" id="letters">
      <div className="torn-divider torn-divider-top" aria-hidden="true" />
      <div className="section-container">
        <SectionHeading
          eyebrow="classified feelings department"
          title={
            <>
              Five faces. Five letters.
              <br />
              <em>Eyes on your own.</em>
            </>
          }
          copy="Pick your face, prove that you are you, and open the note meant only for you. The security is emotionally strong and technically casual."
          light
        />

        <div className="letter-face-grid">
          {letterPeople.map((person, index) => (
            <Reveal className="letter-card-slot" key={person.id} delay={index * 0.06}>
              <motion.button
                type="button"
                className="letter-face-card"
                style={{ "--person-accent": person.accent } as CSSProperties}
                onClick={() => onSelect(person)}
                whileHover={{ y: -9, rotate: index % 2 ? 2 : -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <span className="letter-tape" aria-hidden="true" />
                <span className="letter-cutout">
                  <Image src={person.cutout} alt="" fill sizes="(max-width: 700px) 42vw, 180px" />
                </span>
                <span className="letter-card-meta">
                  <span>
                    <LockKeyhole size={15} />
                    sealed
                  </span>
                  <strong>{person.name}</strong>
                  <small>tap to investigate</small>
                </span>
                <KeyRound className="card-key" size={22} aria-hidden="true" />
              </motion.button>
            </Reveal>
          ))}
        </div>
        <div className="letters-warning">
          <Sparkles size={17} />
          Warning: contents may include sincerity, embarrassing memories, and feelings.
        </div>
      </div>
      <div className="torn-divider torn-divider-bottom" aria-hidden="true" />
    </section>
  );
}

function ArchiveSection() {
  const [notice, setNotice] = useState<string | null>(null);

  const openFolder = (folderId: string, title: string, driveUrl?: string) => {
    if (driveUrl) {
      window.open(driveUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setNotice(`${title} is labelled and waiting for its Google Drive link.`);
    window.setTimeout(() => setNotice(null), 3200);
  };

  return (
    <section className="archive-section paper-section" id="archive">
      <div className="section-container">
        <SectionHeading
          eyebrow="memory archive · read only-ish"
          title={
            <>
              Every era deserves
              <br />
              a suspiciously organized <em>folder.</em>
            </>
          }
          copy="The final folders will preview photos straight from Google Drive. For now, the filing system is dressed up and patiently waiting for the evidence."
        />

        <Reveal className="archive-window">
          <div className="window-titlebar">
            <div className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className="window-path">
              <HardDrive size={15} />
              D:\FRIENDSHIP\DO_NOT_DELETE
            </div>
            <MoreHorizontal size={20} />
          </div>
          <div className="window-toolbar">
            <div>
              <button type="button" aria-label="Back" disabled>
                ‹
              </button>
              <button type="button" aria-label="Forward" disabled>
                ›
              </button>
            </div>
            <span>
              <Cloud size={15} />
              Drive sync will go here
            </span>
          </div>
          <div className="folder-grid">
            {archiveFolders.map((folder, index) => (
              <motion.button
                type="button"
                className={`folder-card folder-${folder.color}`}
                key={folder.id}
                onClick={() => openFolder(folder.id, folder.title, folder.driveUrl)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -7, rotate: index % 2 ? 1.5 : -1.5 }}
                whileTap={{ scale: 0.96 }}
              >
                <span className="folder-shape">
                  <FolderHeart size={54} strokeWidth={1.45} />
                  <i>{String(index + 1).padStart(2, "0")}</i>
                </span>
                <strong>{folder.title}</strong>
                <small>{folder.date}</small>
                <p>{folder.caption}</p>
                <span className="folder-count">
                  <ImageIcon size={13} />
                  {folder.fileCount}
                </span>
              </motion.button>
            ))}
          </div>
          <div className="window-status">
            <span>{archiveFolders.length} folders</span>
            <span>20–30 GB of lore will remain safely on Drive</span>
          </div>
        </Reveal>

        <div className="drive-blueprint">
          <span>later:</span>
          Google Drive
          <ChevronRight size={14} />
          server-side listing
          <ChevronRight size={14} />
          tiny previews here
          <ChevronRight size={14} />
          full photo opens in Drive
        </div>
      </div>
      <AnimatePresence>
        {notice && (
          <motion.div
            className="archive-toast"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
          >
            <FolderHeart size={18} />
            {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ContributionsSection() {
  const reduceMotion = Boolean(useReducedMotion());
  const [notice, setNotice] = useState(false);

  const openContributionFolder = () => {
    if (contributionDrop.driveUrl) {
      window.open(contributionDrop.driveUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setNotice(true);
    window.setTimeout(() => setNotice(false), 3200);
  };

  return (
    <section className="contribute-section" id="contribute">
      <div className="contribute-marquee" aria-hidden="true">
        FOUND A LOST MEMORY? · FEED THE ROLL · FOUND A LOST MEMORY? · FEED THE ROLL ·
      </div>
      <div className="section-container contribute-layout">
        <Reveal className="contribute-copy">
          <span className="contribute-kicker">
            <Images size={15} />
            community camera roll
          </span>
          <h2>
            Your phone is hiding
            <br />
            <em>evidence.</em> Hand it over.
          </h2>
          <p>
            Found a forgotten selfie, a blurry masterpiece, or a screenshot that belongs
            in the history books? Open our shared drop folder and add it to the pile.
          </p>
          <div className="contribute-steps" aria-label="How to contribute photos">
            <span>
              <b>01</b> open the hatch
            </span>
            <span>
              <b>02</b> sign into Drive
            </span>
            <span>
              <b>03</b> release the chaos
            </span>
          </div>
        </Reveal>

        <Reveal className="upload-hatch" delay={0.12}>
          <span className="upload-tape upload-tape-left" aria-hidden="true" />
          <span className="upload-tape upload-tape-right" aria-hidden="true" />
          <div className="upload-doodles" aria-hidden="true">
            <span>JPG</span>
            <span>HEIC</span>
            <span>PNG</span>
          </div>
          <motion.div
            className="upload-cloud"
            animate={
              reduceMotion
                ? { y: 0, rotate: 0 }
                : { y: [0, -8, 0], rotate: [-1, 1, -1] }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <CloudUpload size={62} strokeWidth={1.35} />
            <i>+</i>
          </motion.div>
          <strong>THE PHOTO DROP</strong>
          <p>No file is uploaded to this website. We simply teleport you to Google Drive.</p>
          {contributionDrop.driveUrl ? (
            <motion.a
              href={contributionDrop.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -4, rotate: -1 }}
              whileTap={{ scale: 0.96 }}
            >
              <ExternalLink size={18} />
              Open the shared Drive
            </motion.a>
          ) : (
            <motion.button
              type="button"
              onClick={openContributionFolder}
              whileHover={{ y: -4, rotate: -1 }}
              whileTap={{ scale: 0.96 }}
            >
              <ExternalLink size={18} />
              Connect the Drive folder
            </motion.button>
          )}
          <small>
            Destination: <b>{contributionDrop.folderName}</b>
          </small>
        </Reveal>
      </div>
      <div className="contribute-safety">
        <ShieldBadge />
        Use a separate contribution folder so nobody can accidentally reorganize the main archive.
      </div>
      <AnimatePresence>
        {notice && (
          <motion.div
            className="contribute-toast"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
          >
            <CloudUpload size={19} />
            {contributionDrop.helperText}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ShieldBadge() {
  return (
    <span className="shield-badge" aria-hidden="true">
      safe-ish
    </span>
  );
}

function AwardIcon({ award }: { award: Award }) {
  const props = { size: 25, strokeWidth: 1.8 };
  switch (award.icon) {
    case "drama":
      return <Drama {...props} />;
    case "crown":
      return <Crown {...props} />;
    case "medal":
      return <Medal {...props} />;
    case "flame":
      return <Flame {...props} />;
    case "carrot":
      return <Carrot {...props} />;
    case "shuffle":
      return <Shuffle {...props} />;
    default:
      return <Sparkles {...props} />;
  }
}

function StickerVaultSection() {
  const peopleById = useMemo(
    () => new Map(people.map((person) => [person.id, person])),
    [],
  );

  return (
    <section className="vault-section paper-section" id="sticker-vault">
      <div className="section-container">
        <SectionHeading
          eyebrow="desktop archaeology"
          title={
            <>
              The Unhinged
              <br />
              <em>Sticker Vault.</em>
            </>
          }
          copy="One innocent folder. 105 reasons not to open it. Enter the old desktop, release the reactions, and rearrange the evidence yourself."
          align="center"
        />

        <StickerVault />

        <div className="awards-header">
          <span>the committee was biased</span>
          <h3>Extremely Official Yearbook Awards</h3>
          <p>No appeals. No recounts. The group chat has spoken.</p>
        </div>
        <div className="awards-grid">
          {awards.map((award, index) => {
            const person = peopleById.get(award.personId);
            if (!person) return null;
            return (
              <Reveal key={award.personId} delay={(index % 3) * 0.07}>
                <PaperCard className="award-card">
                  <span className="award-number">#{index + 1}</span>
                  <div className="award-face" style={{ "--person-accent": person.accent } as CSSProperties}>
                    <Image src={person.cutout} alt="" fill sizes="100px" />
                  </div>
                  <div className="award-icon">
                    <AwardIcon award={award} />
                  </div>
                  <small>awarded to {person.name}</small>
                  <h4>{award.title}</h4>
                  <p>{award.blurb}</p>
                </PaperCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function GuestbookSection() {
  const cloudEnabled = getDb() !== null;
  const [notes, setNotes] = useState<GuestNote[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      const timer = window.setTimeout(() => setNotes(readLocalNotes()), 0);
      return () => window.clearTimeout(timer);
    }
    const wall = query(collection(db, "guestbook"), orderBy("createdAt", "desc"), limit(100));
    const unsubscribe = onSnapshot(
      wall,
      (snapshot) => {
        setNotes(
          snapshot.docs.map((entry) => {
            const data = entry.data();
            return {
              id: entry.id,
              name: String(data.name ?? "Someone"),
              message: String(data.message ?? ""),
              createdAt: formatNoteDate(data.createdAt),
            } satisfies GuestNote;
          }),
        );
      },
      () => setNotes(readLocalNotes()),
    );
    return () => unsubscribe();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const cleanName = name.trim().slice(0, 28);
    const cleanMessage = message.trim().slice(0, 220);
    if (!cleanName || !cleanMessage) {
      setError("A name and a tiny message, please. The wall dislikes mysterious silence.");
      return;
    }
    setError("");
    setSending(true);
    const db = getDb();
    try {
      if (db) {
        await addDoc(collection(db, "guestbook"), {
          name: cleanName,
          message: cleanMessage,
          createdAt: serverTimestamp(),
        });
      } else {
        const note: GuestNote = {
          id: `${Date.now()}-${cleanName}`,
          name: cleanName,
          message: cleanMessage,
          createdAt: formatNoteDate(new Date()),
        };
        const next = [note, ...readLocalNotes()].slice(0, 100);
        window.localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(next));
        setNotes(next);
      }
      setName("");
      setMessage("");
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Could not reach the wall right now. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  const visibleNotes = [...notes, ...demoNotes];

  return (
    <section className="guestbook-section" id="guestbook">
      <div className="section-container">
        <SectionHeading
          eyebrow="leave a little piece of you"
          title={
            <>
              Sign the wall before
              <br />
              the credits <em>roll.</em>
            </>
          }
          copy="Add a note for the group. It lands on the shared wall in real time, so everyone who visits gets to see it."
          light
        />
        <div className="guestbook-layout">
          <Reveal className="guestbook-form-wrap">
            <form className="guestbook-form" onSubmit={submit}>
              <span className="form-tape" aria-hidden="true" />
              <span className="form-kicker">dear chaos committee,</span>
              <label htmlFor="guest-name">signed by</label>
              <input
                id="guest-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={28}
                placeholder="your name / suspicious alias"
              />
              <div className="message-label">
                <label htmlFor="guest-message">your tiny note</label>
                <span>{message.length}/220</span>
              </div>
              <textarea
                id="guest-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={220}
                rows={5}
                placeholder="say something sweet, weird, or historically important..."
              />
              <span className="guest-error" role="alert">
                {error}
              </span>
              <motion.button type="submit" whileTap={{ scale: 0.96 }} disabled={sending}>
                {saved ? (
                  <>
                    <Heart size={17} fill="currentColor" /> stuck to the wall
                  </>
                ) : sending ? (
                  <>
                    <Send size={17} /> pinning...
                  </>
                ) : (
                  <>
                    <Send size={17} /> leave this note
                  </>
                )}
              </motion.button>
              <small>
                {cloudEnabled
                  ? "Shared wall — everyone who visits can see your note."
                  : "Saved on this device only."}
              </small>
            </form>
          </Reveal>

          <div className="note-wall" aria-live="polite">
            {visibleNotes.length === 0 && (
              <p className="note-wall-empty">
                No notes yet. Be the first to scribble something on the wall.
              </p>
            )}
            {visibleNotes.map((note, index) => (
              <motion.article
                className={`guest-note note-color-${(index % 5) + 1}`}
                key={note.id}
                initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
                whileInView={{
                  opacity: 1,
                  scale: 1,
                  rotate: [-2.4, 1.8, -1, 2.2, -1.7][index % 5],
                }}
                viewport={{ once: true }}
                transition={{ type: "spring", delay: Math.min(index * 0.06, 0.35) }}
                whileHover={{ rotate: 0, scale: 1.04, zIndex: 4 }}
              >
                <i aria-hidden="true" />
                {note.demo && <span className="demo-note">demo note</span>}
                <p>{note.message}</p>
                <footer>
                  <strong>— {note.name}</strong>
                  <time>{note.createdAt}</time>
                </footer>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
      <footer className="site-finale">
        <h2 className="finale-heading">End of page. Definitely not the end of the story.</h2>
        <Image
          className="finale-frame"
          src={finaleFrame}
          alt="The six friends together inside an ornate gold picture frame"
          sizes="(max-width: 720px) calc(100vw - 30px), 1180px"
        />
      </footer>
    </section>
  );
}

export function MemoryRoll() {
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const closeLetter = useCallback(() => setSelectedPerson(null), []);
  const selectedLetter = selectedPerson
    ? letters.find((letter) => letter.personId === selectedPerson.id)
    : undefined;

  return (
    <main className="memory-roll">
      <Landing />
      <LettersSection onSelect={setSelectedPerson} />
      <ArchiveSection />
      <ContributionsSection />
      <StickerVaultSection />
      <GuestbookSection />
      <AnimatePresence>
        {selectedPerson && selectedLetter && (
          <PasswordModal
            key={selectedPerson.id}
            person={selectedPerson}
            letter={selectedLetter}
            onClose={closeLetter}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

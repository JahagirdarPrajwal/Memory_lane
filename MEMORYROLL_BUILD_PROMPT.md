# MemoryRoll — Cursor Build Prompt

> Paste this whole file into Cursor when you're ready to build. It describes the full
> vision, style, features, tech, and build order. Do not start coding until told; first
> confirm the plan, ask any clarifying questions, and propose a file structure.

---

## 0. TL;DR of what we're building

A **surprise farewell website** for a group of **6 friends** whose 4-year college course
just ended. It's not a boring photo-dump link — it's a **digital yearbook + scrapbook +
interactive memory album + personalized goodbye gift**. It should feel **emotional,
nostalgic, playful, quirky, and handmade**, and be something the group will love
revisiting years later.

The 6 friends are: **Anukalpa, Avinash, Avni, Ayat, Krutarth, Mohith.**

The site is built by one of the group ("the author") as a gift for the other members.

---

## 1. Emotional intent & tone

- Warm, heartfelt, and a little goofy — inside-joke energy, not corporate.
- Handmade / scrapbook / paper-craft feeling: torn paper, stickers, polaroids, doodles.
- Nostalgic but cheerful. Should make people smile and maybe tear up a bit.
- Every interaction should feel like a small delight (micro-animations, sounds, surprises).

---

## 2. Visual design language

### Color palette
- **Primary background: royal cobalt blue** — approximately `#0B3FC4` (match `reference/blu.jpeg` exactly; sample the real hex from that file).
- **Secondary surfaces: warm beige / cream / off-white** (e.g. `#F5EFE1`, `#FBF7EF`, `#FFFFFF`).
- The whole site is a **mix-and-match of cobalt blue and beige/white** — some sections blue-dominant (landing, letters), some beige/paper-dominant (archive, hall of fame), for rhythm and contrast.
- Accent colors come from the **glittery stars** (pink, green, yellow, orange, red, blue) — use sparingly for highlights, buttons, hovers.

### Textures & motifs
- **Paper-cut / torn-paper edges** are the signature motif (the face cutouts already have cream torn-paper borders — echo that border style on cards, letters, folders).
- Subtle paper grain texture on beige surfaces.
- Soft drop shadows so elements feel like stickers/cutouts physically placed on a surface.

### Typography (suggest, don't hard-require)
- Headings: a friendly rounded or slightly playful display font.
- Body: clean, readable sans-serif.
- **Letters section**: a genuine **handwriting font** (e.g. a natural handwritten Google Font) so the letters feel handwritten.

### Motion principles
- Smooth, springy, physics-y motion (use **Framer Motion**).
- Scroll-triggered reveals between sections.
- Nothing should feel stiff or instant — ease everything.
- Respect `prefers-reduced-motion` (provide a calmer fallback).

---

## 3. GLOBAL elements (present across the site)

### 3a. Floating stars & pebbles (IMPORTANT — this is a signature feature)
- Take the **glittery stars** (`reference/stars1–5`) and the **pebbles/gems**
  (`reference/pebble1–4`: translucent aqua glass beads + golden gemstones) and have
  individual sticker elements **randomly roam / drift / float around the page**,
  especially all over the **landing (cutouts) section**, but subtly present site-wide.
- Behavior:
  - Each element drifts slowly in a randomized, gently looping/wandering path (think
    lazy floating, slight rotation, subtle bobbing — like they're suspended in water/air).
  - Randomized sizes, speeds, rotation, start positions, and drift directions so it never
    looks uniform or repetitive.
  - They float **behind/around** the face cutouts and content, never blocking readability.
  - Add a light **glitter/twinkle** shimmer on the stars.
  - Optional playful touch: on hover or mouse-near, a star gives a little spin or sparkle burst.
- Performance: use transforms only (GPU-friendly), cap the count on mobile, and pause
  when the tab is hidden. Reduce/disable heavy motion under `prefers-reduced-motion`.
- These must be **transparent PNGs** — see Asset Prep (Section 8), the source files have white/black backgrounds that must be removed.

### 3b. Background music toggle
- A small, unobtrusive **music toggle** (corner button) that plays a nostalgic track or a
  looping playlist. Default OFF (never autoplay with sound). Remember the user's choice.
- Optionally allow a Spotify embed as an alternative.

### 3c. Custom cursor
- A custom cursor with a small trailing element (a mini polaroid or a star) that follows
  the mouse. Must degrade gracefully to the normal cursor on touch devices, and not hurt
  usability on interactive elements.

---

## 4. SECTIONS (top-to-bottom scroll experience)

### Section 1 — Landing / Cutouts page
- Full-height **cobalt blue** background (match `reference/blu.jpeg`).
- The **6 face cutouts** placed across the screen (reference the arrangement in
  `reference/WhatsApp Image 2026-07-24 at 1.24.19 AM.jpeg`, which shows all six on blue).
- **Floating stars & pebbles** roaming all over this section (see 3a).
- Face cutouts should **wiggle / bounce / tilt on hover**, and optionally play a tiny sound
  or show the person's catchphrase/nickname on hover.
- A warm headline/tagline, e.g. something like *"4 years. 6 idiots. 1 story."* (author can
  edit the exact copy) with a gentle typed-in or fade-in animation.
- A subtle scroll cue prompting them to scroll down.

### Section 2 — Personal Letters (password-gated)
- A section showing everyone's face again (or the same faces). **Clicking your own face**
  opens a **password prompt**.
- Each of the 6 people has their **own unique password** (shared privately by the author).
- On correct password, unlock that person's **private page/modal** containing:
  - A **heartfelt letter written specifically for them**, revealed with a
    **typewriter / handwriting animation** (writes itself line by line), in a handwriting font.
  - A **favorite photo** of them / of them-and-the-author, shown as a **polaroid that flips**
    to reveal the photo.
  - A small **confetti burst** on successful unlock.
- Privacy level: **casual protection only.** Client-side password gating is acceptable —
  it does NOT need to be cryptographically secure or hide letters from someone reading
  source code. Keep it simple. (Store the letter content + passwords in an editable config;
  a light obfuscation like base64 is fine but not required.)
- Wrong password → gentle shake + friendly error, no lockout.

### Section 3 — Memory Archive (folders → Google Drive)
- Styled like a charming **retro desktop OS / file explorer** (Windows XP / Mac Finder vibe)
  on a **beige/paper** surface — folder icons, file names, that nostalgic UI feel.
- Each **folder = a specific event / trip / fest / memorable day** from the 4 years.
- Two acceptable behaviors per folder (author decides per folder):
  - **Simple:** clicking a folder opens/redirects to that event's **Google Drive folder link**.
  - **Rich (preferred where possible):** show **image previews served directly from Google
    Drive** (using the Drive API + direct CDN image URLs — see Section 6), and clicking a
    photo opens it in a lightbox or opens the Drive file. **No images stored in the repo.**
- Each folder can have a cover thumbnail, a title, a date, and a one-line caption.

### Section 4 — Hall of Fame
- Beige/paper "trophy wall" / museum vibe. Showcases the **most iconic, hilarious,
  unforgettable, wholesome** moments. Content types to support:
  - Funny photos & legendary moments
  - Inside jokes, memorable quotes ("things people are known for saying")
  - Memes, group-chat greatest-hits screenshots
  - Milestone memories
- Present as a **chronological timeline with timestamps** so people can scroll the journey
  beginning → end and relive highlights.
- Include a **Superlatives / Yearbook Awards** block: fun awards per person
  (e.g. "Most likely to be late", "Certified yapper", "Group therapist", etc.), assigned per member.
- All photos here served from Google Drive (no repo storage).

### Section 5 — Guestbook / Message Wall
- After reading their letter, visitors can **leave a note for the group** that others can see.
- This is the one **write** feature → needs a small backend/DB (see Section 6).
- Show notes as sticky-note / paper cards on a beige wall, newest first. Include name + message.
- Add basic spam/empty protection and a max length. Keep it lightweight.

### Section 6 (bonus, optional) — "How well do you know the group?" quiz
- A short, silly multiple-choice quiz about the group with a funny score/verdict at the end.
- Content-driven from a config file. Ship only if time allows.

### Nice-to-have easter eggs (optional)
- Hidden section unlocked by a secret click sequence / Konami code.
- Personalized greeting by name across the site once someone unlocks their letter.
- "Then vs Now" first-year-vs-final-year photo slider.
- Group stats block (trips taken, photos, chai consumed — real or joke numbers).

---

## 5. Tech stack

- **Next.js (App Router) + React + TypeScript**
- **Tailwind CSS** for styling
- **Framer Motion** for animations (floating stickers, scroll reveals, letter typewriter, flips)
- Deployed on **Vercel**
- **Google Drive API v3** for the archive/hall-of-fame image pipeline (server-side)
- A lightweight DB for the guestbook — **pick a free option** (e.g. Supabase, Vercel KV /
  Upstash Redis, or similar). Recommend one and explain the tradeoff before building.
- Only **code** goes to GitHub; **no photos/videos** committed to the repo.

---

## 6. Google Drive media pipeline (no repo storage)

We want photos to live on **Google Drive** and be displayed on the site **without storing
them in the repo or on Vercel**. The proven approach:

1. Put photos in Drive folders set to **"Anyone with the link → Viewer."**
2. Use the **Google Drive API v3 `files.list`** with a query like
   `'<FOLDER_ID>' in parents and mimeType contains 'image/'` to list files
   (fields: `id, name, thumbnailLink, mimeType`).
3. Render images via **direct Google-served URLs** built from the file ID:
   - Preferred: `https://lh3.googleusercontent.com/d/<FILE_ID>` (reliable, sizeable, no login
     needed when sharing is public).
   - Thumbnails: `https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w1000`.
   - Avoid relying on the old `uc?export=view&id=` form (flaky, download-quota issues).
4. "Open in Drive" link: `https://drive.google.com/file/d/<FILE_ID>/view`.
5. **All Drive API calls happen server-side** (Next.js route handlers / server components).
   The API key or **service account** credentials must **never** be exposed to the client.
   Prefer a **service account** with the folders shared to its email (cleaner than a raw key).

Reference implementations to borrow patterns from (do NOT copy wholesale, our design is custom):
- `@sholajapheth/drive-photos` (React/Next gallery component + secure route handlers)
- `mbahArip/next-gdrive-index` (per-folder password, previews, folder browsing)
- `GivenBY/Foldr` / `lsdir` (service-account based Drive index)

Config: folder IDs, event titles, dates, and captions live in an **editable config file** so
the author can add events without touching component code.

---

## 7. Data / config model (author-editable, no hardcoding in components)

Create clear, well-typed config/data files the author can edit easily:

- **People** (`people`): id, name, nickname/catchphrase, cutout image path, accent color.
- **Passwords + Letters** (`letters`): per person → password, letter text (multi-paragraph),
  favorite photo reference (Drive file ID or path).
- **Archive folders** (`archive`): per event → title, date, caption, Drive folder ID/link,
  optional cover.
- **Hall of Fame** (`hallOfFame`): timeline entries → date/timestamp, type (photo/quote/meme/
  screenshot/milestone), Drive file ID or text, caption.
- **Awards** (`awards`): per person → award title + blurb.
- **Quiz** (`quiz`, optional): questions, options, correct answers, funny verdicts.

Keep all personal content (letters, passwords, names) in these files so the whole thing is
easy to customize and review in one place.

---

## 8. Assets — inventory & prep (DO THIS FIRST)

Existing files in the workspace:

- `cutouts/` — `anukalpa.jpeg`, `avinash.jpeg`, `avni.jpeg`, `ayat.jpeg`, `krutarth.jpeg`,
  `mohit.jpeg` → paper-cut faces with cream torn-paper borders, **currently on BLACK bg (JPEG)**.
- `reference/blu.jpeg` — the target cobalt blue background/color.
- `reference/stars1–5.jpeg` — glittery multicolor stars on **white bg**.
- `reference/pebble1–4.jpeg` — aqua glass beads / golden gems on **white bg**.
- `reference/WhatsApp Image 2026-07-24 at 1.24.19 AM.jpeg` — mockup of all 6 faces on blue.

**Required prep before use:**
1. **Remove backgrounds → transparent PNGs** for:
   - All 6 face cutouts (strip the black background, keep the cream paper border).
   - The stars and pebbles/gems (strip white background) — ideally **cut them into individual
     star / pebble sticker PNGs** so each can float independently.
2. **Optimize** all display images (resize + compress) since they're rendered on the site.
3. Organize into a clean `public/` asset structure (e.g. `public/cutouts/`, `public/stickers/stars/`,
   `public/stickers/pebbles/`, `public/textures/`).
4. Confirm the exact **blue hex** by sampling `reference/blu.jpeg`.

---

## 9. Non-functional requirements

- **Responsive**: must look great on mobile (this is how friends will first open it). Rethink
  floating-sticker density and cutout layout for small screens.
- **Performance**: lazy-load images, use Drive CDN sizes, cap animations on mobile, pause
  offscreen/hidden-tab animation loops.
- **Accessibility**: keyboard-navigable, alt text, `prefers-reduced-motion` support, sufficient
  contrast (careful with text over cobalt blue).
- **Cost**: stays ~free — code on Vercel free tier, media on Drive, free-tier DB for guestbook.

---

## 10. Suggested build order (phases)

1. **Setup & assets**: Next.js + Tailwind + Framer Motion scaffold; background removal +
   asset optimization; config files + types.
2. **Landing**: cobalt background, cutout layout, hover wiggle, floating stars/pebbles engine,
   custom cursor, music toggle.
3. **Letters**: password gating + letter typewriter reveal + polaroid flip + confetti.
4. **Archive**: retro folder UI + Google Drive API route + previews/lightbox.
5. **Hall of Fame**: timeline + superlatives/awards + Drive-served media.
6. **Guestbook**: DB choice + write/read + sticky-note wall.
7. **Bonus**: quiz, easter eggs, then-vs-now, stats.
8. **Polish**: responsive pass, performance, accessibility, deploy to Vercel.

---

## 11. Before you start coding — please do this

- Restate the plan in your own words and flag anything ambiguous.
- Propose the concrete **file/folder structure** and the **DB choice** for the guestbook.
- Confirm the **background-removal approach** for the assets (tool/library or manual).
- Ask for any missing content (actual letter texts, passwords, event folder IDs, awards,
  catchphrases) OR scaffold with clearly-marked **placeholders** the author fills in later.
- Then wait for a "go" before implementing each phase.

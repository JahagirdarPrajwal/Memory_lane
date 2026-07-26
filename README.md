# MemoryRoll

A playful digital yearbook and farewell scrapbook for six friends: paper-cut faces,
floating stars and gems, password-gated letters, a retro memory archive, an interactive
Windows 7-style Sticker Vault, and a local demo guestbook.

## Run it

```bash
npm install
npm run prep:assets
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The casual letter passwords are each person’s lowercase first name.

## Where to customize

- People, colors, and catchphrases: `data/people.ts`
- Passwords and finished personal letters: `data/letters.ts`
- Archive folders, future Drive links, and the contribution folder URL: `data/archive.ts`
- Sticker Vault desktop and burst interaction: `components/sticker-vault.tsx`
- Yearbook awards: `data/awards.ts`
- Main page sections: `components/memory-roll.tsx`
- Shared interactions and controls: `components/site-chrome.tsx`
- Visual system: `app/globals.css`

## Assets

Original images stay in `cutouts/`, `reference/`, and `WhatsApp stickers/`. The
`prep:assets` script removes solid backgrounds, crops the six faces, extracts individual
stars/gems, and creates optimized transparent WebPs for all 105 WhatsApp stickers.
The final framed group image is bundled from `frame image.jpeg`.

## Demo placeholders

- The music button remembers its state but intentionally has no track yet.
- The Photo Drop opens `contributionDrop.driveUrl`; use a separate Drive folder shared
  with Editor access rather than exposing the main archive to accidental changes.
- Google Drive’s normal upload page respects each visitor’s saved list/grid preference;
  the URL cannot safely force grid mode while retaining uploads.
- Guestbook notes use `localStorage`; replace this with a shared database before launch.

## Checks

```bash
npm run lint
npm run build
```

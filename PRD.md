# Luna's Birthday Site — PRD

## Original problem statement
> Create a cute birthday website for my long distance girlfriend.

User (Ibrahim) added these specifics:
- For girlfriend **Luna** (turning 17 on **July 25, 2026**)
- Together since **Feb 14, 2026**
- Long distance: Ibrahim in **Damascus, MD 20872** ↔ Luna in **Apple Valley, CA 92307**
- Cute aesthetic: vibes of Milk & Mocha, Chiikawa/Usagi, Rilakkuma/Korilakkuma; favorite flower = **lilies**; favorite color = **sage green** + black + white
- Fonts: **Helvetica Bold** as the base, a **cute readable** font for subtext (Caveat / Patrick Hand)
- Sections wanted: animated hero birthday wish, editable letter (with cute stickers/balloons), coupon section (e.g., free DoorDash), gifts section (image upload), photo strips, **17 reasons I love you**, word search w/ personal words, countdown, days-together, distance map, looping music (Retroville — Pierre Bourne, plus more)

## Architecture
- **Frontend**: React 19 + Tailwind + Shadcn (`sonner` for toasts), `framer-motion` ready (used CSS animations), Leaflet via CDN for the map, Google Fonts (Caveat, Patrick Hand, Fredoka)
- **Backend**: FastAPI + MongoDB (motor), single content document + files collection (base64)
- **Auth**: single shared passcode (`EDIT_PASSCODE`, default `ibrahimluna`) — no user accounts
- **Files**: stored as base64 in Mongo, served via `GET /api/files/{id}` (10MB limit)

## Endpoints
- `GET /api/content` → seeded content
- `PUT /api/content` (header `x-passcode`) → patch content
- `POST /api/auth` `{passcode}` → verify
- `POST /api/upload` `{filename, content_type, data_base64}` (header `x-passcode`) → returns `{file_id}`
- `GET /api/files/{file_id}` → raw bytes

## Sections / Components
1. **Hero** (`Hero.jsx`) — "HAPPY BIRTHDAY Luna" + floating lilies, balloons, chibi bears, sparkles, shimmer name, drifting ticker
2. **Countdown** (`Countdown.jsx`) — days/hours/minutes/seconds to next 07-25 + days-together since 02-14
3. **Letter** (`Letter.jsx`) — paper card with tape, side stickers (lilies/balloons/hearts), editable title + text
4. **Coupons** (`Coupons.jsx`) — dashed coupon cards (title/desc/emoji), editable list
5. **Gifts** (`Gifts.jsx`) — image-upload cards w/ title/description
6. **PhotoStrips** (`PhotoStrips.jsx`) — black photobooth strips, 4 slots each, captions
7. **Reasons** (`Reasons.jsx`) — 17 numbered reasons, fully editable
8. **WordSearch** (`WordSearch.jsx`) — 12x12 grid, 8-direction placement, click-first/click-last selection, shuffle button
9. **DistanceMap** (`DistanceMap.jsx`) — Leaflet map w/ heart marker for Ibrahim, lily marker for Luna, dashed line, Haversine miles
10. **MusicPlayer** (`MusicPlayer.jsx`) — fixed bottom-left, prev/play/next, supports uploaded files OR direct URLs, loops
11. **EditBar** (`EditBar.jsx`) — passcode-protected edit mode FAB (bottom-24 right-5)

## What's implemented (Dec 2025)
- All 11 components above, edit mode, file uploads, persistence in MongoDB
- Default seed: 17 reasons, 4 coupons, 3 gift placeholders, 2 photo strips, 12 word-search words, 1 music track placeholder
- Backend tests: 11/11 passing (pytest, in `/app/backend/tests/test_birthday_api.py`)
- Frontend e2e: edit flow + persistence verified

## Known limitations / Action items
- **Music**: Ibrahim must upload his own audio file (mp3/m4a/ogg) — copyrighted tracks like "Retroville" can't be embedded directly. The player supports both file upload AND direct URLs.
- **Photo uploads** are base64 in Mongo. Fine for personal use; if many photos, swap to S3/GCS.
- **Backups**: single-doc model — consider periodic export.

## Backlog (P1/P2)
- P1: Drag-to-select on word search instead of click-first/click-last
- P1: A "share read-only link" mode that hides edit affordances entirely
- P2: A reveal-on-July-25 mode (sections locked until birthday)
- P2: Confetti burst on first load on her birthday
- P2: Animated lily that opens to reveal each reason

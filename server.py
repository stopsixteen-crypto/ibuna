from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, UploadFile, File, Form
from fastapi.responses import Response, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
from bson import ObjectId
import os
import base64
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Any
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
fs_bucket = AsyncIOMotorGridFSBucket(db, bucket_name="uploads")

EDIT_PASSCODE = os.environ.get('EDIT_PASSCODE', 'ibrahimluna')

app = FastAPI()
api_router = APIRouter(prefix="/api")

CONTENT_ID = "luna_birthday_content_v1"


# ---------- Models ----------
class Coupon(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str = ""
    description: str = ""
    emoji: str = "💌"


class Gift(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str = ""
    description: str = ""
    image_id: Optional[str] = None  # references uploaded file
    wrapped: bool = False  # if True, the card is covered by a sage gift wrap until clicked


class PhotoStrip(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    caption: str = ""
    image_ids: List[str] = []  # 3-4 image_ids per strip


class MusicTrack(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = ""
    file_id: Optional[str] = None
    url: Optional[str] = None  # alternative: direct url


class Content(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = CONTENT_ID
    hero_message: str = "Happy Birthday Luna 🌿"
    hero_subtitle: str = "Even with miles between us, today the whole world belongs to you."
    birthday_date: str = "2026-07-25"  # next birthday (turning 17)
    together_since: str = "2026-02-14"
    her_name: str = "Luna"
    his_name: str = "Ibrahim"
    her_address: str = "14322 Cronese Rd, Apple Valley, CA 92307"
    his_address: str = "10142 Kings Grove Way, Damascus, MD 20872"
    her_coords: List[float] = [34.5278, -117.1875]
    his_coords: List[float] = [39.2886, -77.2031]
    letter_title: str = "A letter for my Luna 💌"
    letter_text: str = (
        "My dearest Luna,\n\n"
        "This is the spot where Ibrahim will write you the sweetest letter — "
        "but for now imagine every word he'd say if the miles weren't in the way.\n\n"
        "Click the little edit button to fill this in. 🌿"
    )
    coupons: List[Coupon] = [
        Coupon(title="Free DoorDash Delivery", description="Redeemable for one cozy dinner, on me.", emoji="🥡"),
        Coupon(title="A 2-hour FaceTime date", description="Cameras on, snacks ready, no distractions.", emoji="📱"),
        Coupon(title="One pick-the-movie pass", description="No vetoes, even if it's a romcom rewatch.", emoji="🎬"),
        Coupon(title="An unlimited compliment hour", description="One full hour of me hyping you up.", emoji="💗"),
    ]
    gifts: List[Gift] = [
        Gift(title="Your gift #1", description="Upload a picture and tell her what it is."),
        Gift(title="Your gift #2", description="Upload a picture and tell her what it is."),
        Gift(title="Your gift #3", description="A little surprise — she has to unwrap it.", wrapped=True),
    ]
    photo_strips: List[PhotoStrip] = [
        PhotoStrip(caption="us, lately"),
        PhotoStrip(caption="silly hours"),
    ]
    reasons: List[str] = [
        "the way you laugh at your own jokes before you finish them",
        "how your eyes get tiny when you smile too hard",
        "your random 3am voice notes",
        "the way you say my name",
        "you make sage green look like a personality trait",
        "your taste in music is unreasonably good",
        "the little snort when something is actually funny",
        "how you say good morning even when you're sleepy",
        "you let me ramble forever and still listen",
        "your handwriting on every little note",
        "the way you care about your people",
        "how soft you are even when you pretend to be tough",
        "your obsession with lilies (i get it now)",
        "you make any boring day a memory",
        "you texted me first that one time",
        "you somehow always smell like home",
        "you're you. and that's already the whole reason.",
    ]
    word_search_words: List[str] = [
        "LUNA", "IBRAHIM", "LILY", "SAGE", "MILK", "MOCHA",
        "USAGI", "BEAR", "MOON", "FOREVER", "MINE", "HOME",
    ]
    music_tracks: List[MusicTrack] = [
        MusicTrack(name="Retroville — Pierre Bourne (add file)", file_id=None),
    ]
    # Every visible label/eyebrow/title on the site. Keys are referenced by EditableText.
    texts: dict = Field(default_factory=lambda: {
        # Nav
        "nav.brand": "lunas 17th birthday bash",
        "nav.tagline": "from ibrahim, with love",
        "nav.letter": "letter",
        "nav.countdown": "countdown",
        "nav.coupons": "coupons",
        "nav.gifts": "gifts",
        "nav.photos": "photos",
        "nav.reasons": "17 reasons",
        "nav.wordsearch": "word search",
        "nav.map": "the miles",
        # Hero
        "hero.eyebrow": "for my favorite person in any time zone —",
        "hero.title": "HAPPY BIRTHDAY",
        "hero.subtitle": "Even with miles between us, today the whole world belongs to you.",
        "hero.cta_letter": "open your letter →",
        "hero.cta_countdown": "see our countdown",
        "hero.signature": "— from Ibrahim, with all the miles in between",
        "hero.ticker": "✿ happy birthday luna ✿ ibrahim loves luna ✿ seventeen ✿ sage szn ✿",
        # Countdown
        "countdown.eyebrow": "tick tock my love",
        "countdown.title_prefix": "until you turn",
        "countdown.age_word": "seventeen",
        "countdown.done": "today is the day 🎂",
        "countdown.days_label": "days",
        "countdown.hours_label": "hours",
        "countdown.minutes_label": "minutes",
        "countdown.seconds_label": "seconds",
        "countdown.together_eyebrow": "and for the record,",
        "countdown.together_prefix": "we've been us for",
        "countdown.together_suffix": "days",
        "countdown.together_caption": "since 02 / 14 / 2026 — every single one of them counts.",
        # Letter
        "letter.eyebrow": "a little something I wrote",
        "letter.title": "A letter for my Luna 💌",
        "letter.signature": "— yours, always",
        # Coupons
        "coupons.eyebrow": "redeem responsibly 🎟️",
        "coupons.title": "your coupon book",
        "coupons.badge": "one-time use",
        # Gifts
        "gifts.eyebrow": "unwrap with love 🎁",
        "gifts.title": "your gifts this year",
        "gifts.placeholder": "a surprise lives here 🎁",
        # Photos
        "photos.eyebrow": "photobooth feels 📸",
        "photos.title": "our little moments",
        # Reasons
        "reasons.eyebrow": "a list i had to keep short",
        "reasons.title_number": "17",
        "reasons.title_suffix": "reasons i love you",
        # Word search
        "wordsearch.eyebrow": "a little brain teaser",
        "wordsearch.title": "our word search",
        "wordsearch.instructions": "click the first letter, then the last letter of a word. up / down / sideways / diagonal — all fair game.",
        "wordsearch.label": "words to find",
        "wordsearch.found_prefix": "found",
        # Map
        "map.eyebrow": "just a few inches apart on a map",
        "map.unit": "miles, zero excuses",
        "map.his_label": "ibrahim is here",
        "map.her_label": "luna is here",
        "map.his_emoji": "🤍",
        "map.her_emoji": "🌿",
        # Footer
        "footer.title": "happy birthday, my luna",
        "footer.subtitle": "— ibrahim, forever yours, sage szn 🌿",
        # Music
        "music.eyebrow": "now playing",
        "music.placeholder": "no track yet",
        # Document / browser tab
        "meta.page_title": "dear love butt luna",
    })
    fonts: dict = Field(default_factory=lambda: {
        "display": "Helvetica Neue",   # used by .font-helv (big titles / nav)
        "body": "Helvetica Neue",       # body default
        "cute": "Caveat",                # cute hand font used for eyebrows / accents
        "hand": "Patrick Hand",          # secondary handwriting (letter, body labels)
    })
    # Per-sticker overrides. Key = slot id (e.g. "hero.lily.tl"); value = {mode, file_id, size}
    # mode: "default" | "custom" | "hidden"
    stickers: dict = Field(default_factory=dict)
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ContentUpdate(BaseModel):
    model_config = ConfigDict(extra="allow")


class AuthRequest(BaseModel):
    passcode: str


class UploadRequest(BaseModel):
    filename: str
    content_type: str
    data_base64: str  # raw base64 (no data: prefix)


# ---------- Helpers ----------
async def get_or_create_content() -> dict:
    doc = await db.content.find_one({"id": CONTENT_ID}, {"_id": 0})
    if not doc:
        default = Content().model_dump()
        await db.content.insert_one(default)
        default.pop("_id", None)
        return default
    # Backfill any missing keys from defaults (e.g., new fields added later)
    defaults = Content().model_dump()
    changed = False
    for k, v in defaults.items():
        if k not in doc:
            doc[k] = v
            changed = True
    # Merge dict-typed defaults (texts, fonts) so newly added keys appear without overwriting user edits
    for dict_key in ("texts", "fonts"):
        if isinstance(defaults.get(dict_key), dict) and isinstance(doc.get(dict_key), dict):
            for k, v in defaults[dict_key].items():
                if k not in doc[dict_key]:
                    doc[dict_key][k] = v
                    changed = True
    if changed:
        await db.content.update_one({"id": CONTENT_ID}, {"$set": doc})
    return doc


def require_passcode(passcode: Optional[str]):
    if not passcode or passcode != EDIT_PASSCODE:
        raise HTTPException(status_code=401, detail="Wrong passcode")


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "luna's birthday api"}


@api_router.post("/auth")
async def auth(req: AuthRequest):
    if req.passcode != EDIT_PASSCODE:
        raise HTTPException(status_code=401, detail="Wrong passcode")
    return {"ok": True}


@api_router.get("/content")
async def get_content():
    return await get_or_create_content()


@api_router.put("/content")
async def update_content(payload: dict, x_passcode: Optional[str] = Header(default=None)):
    require_passcode(x_passcode)
    # Allow updating any field, but preserve id
    payload.pop("id", None)
    payload.pop("_id", None)
    payload["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.content.update_one(
        {"id": CONTENT_ID},
        {"$set": payload},
        upsert=True,
    )
    return await get_or_create_content()


@api_router.post("/upload")
async def upload_file(req: UploadRequest, x_passcode: Optional[str] = Header(default=None)):
    require_passcode(x_passcode)
    try:
        raw = base64.b64decode(req.data_base64)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64")
    if len(raw) > 50 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large (max 50MB)")
    grid_id = await fs_bucket.upload_from_stream(
        req.filename or "upload",
        raw,
        metadata={"content_type": req.content_type or "application/octet-stream"},
    )
    return {"file_id": str(grid_id)}


@api_router.post("/upload-multipart")
async def upload_multipart(
    file: UploadFile = File(...),
    x_passcode: Optional[str] = Header(default=None),
):
    """Streamed multipart upload — efficient for large files (audio)."""
    require_passcode(x_passcode)
    grid_id = await fs_bucket.upload_from_stream(
        file.filename or "upload",
        await file.read(),
        metadata={"content_type": file.content_type or "application/octet-stream"},
    )
    return {"file_id": str(grid_id)}


@api_router.get("/files/{file_id}")
async def get_file(file_id: str):
    # First try GridFS
    try:
        oid = ObjectId(file_id)
    except Exception:
        oid = None

    if oid is not None:
        try:
            grid_out = await fs_bucket.open_download_stream(oid)
            ctype = (grid_out.metadata or {}).get("content_type", "application/octet-stream")

            async def streamer():
                while True:
                    chunk = await grid_out.readchunk()
                    if not chunk:
                        break
                    yield chunk

            return StreamingResponse(streamer(), media_type=ctype, headers={
                "Cache-Control": "public, max-age=3600",
                "Accept-Ranges": "bytes",
            })
        except Exception:
            pass

    # Fallback to legacy base64 files collection
    doc = await db.files.find_one({"id": file_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    data = base64.b64decode(doc["data_base64"])
    return Response(content=data, media_type=doc.get("content_type", "application/octet-stream"))


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

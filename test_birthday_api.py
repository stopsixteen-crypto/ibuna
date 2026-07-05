"""Backend API tests for Luna's birthday site.
Covers: GET /content defaults, POST /auth, PUT /content auth + persistence,
POST /upload + auth + size limit, GET /files/{id}."""
import os
import base64
import requests
import pytest

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://distance-hearts-18.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"
PASSCODE = "ibrahimluna"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# --------- /api/content (defaults) ---------
class TestContentDefaults:
    def test_get_content_returns_defaults(self, session):
        r = session.get(f"{API}/content", timeout=20)
        assert r.status_code == 200
        data = r.json()
        # required fields
        for f in [
            "her_name", "his_name", "reasons", "coupons", "gifts", "photo_strips",
            "word_search_words", "music_tracks", "her_coords", "his_coords",
            "birthday_date", "together_since",
        ]:
            assert f in data, f"missing field: {f}"
        assert data["her_name"] == "Luna"
        assert data["his_name"] == "Ibrahim"
        assert len(data["reasons"]) == 17
        assert len(data["coupons"]) >= 4
        assert len(data["gifts"]) >= 3
        assert len(data["photo_strips"]) >= 2
        assert isinstance(data["her_coords"], list) and len(data["her_coords"]) == 2
        assert isinstance(data["his_coords"], list) and len(data["his_coords"]) == 2
        # check word search words include required
        ws = [w.upper() for w in data["word_search_words"]]
        for w in ["LUNA", "IBRAHIM", "LILY", "SAGE", "MILK", "MOCHA"]:
            assert w in ws
        assert data["birthday_date"] == "2026-07-25"
        assert data["together_since"] == "2026-02-14"


# --------- /api/auth ---------
class TestAuth:
    def test_auth_correct_passcode(self, session):
        r = session.post(f"{API}/auth", json={"passcode": PASSCODE}, timeout=10)
        assert r.status_code == 200
        assert r.json().get("ok") is True

    def test_auth_wrong_passcode(self, session):
        r = session.post(f"{API}/auth", json={"passcode": "wrongpass"}, timeout=10)
        assert r.status_code == 401


# --------- PUT /api/content ---------
class TestContentUpdate:
    def test_put_without_passcode(self, session):
        r = requests.put(f"{API}/content", json={"letter_text": "x"}, timeout=10)
        assert r.status_code == 401

    def test_put_wrong_passcode(self):
        r = requests.put(
            f"{API}/content",
            json={"letter_text": "x"},
            headers={"x-passcode": "nope", "Content-Type": "application/json"},
            timeout=10,
        )
        assert r.status_code == 401

    def test_put_letter_text_persists(self):
        new_text = "TEST_letter content for Luna 🌿"
        r = requests.put(
            f"{API}/content",
            json={"letter_text": new_text},
            headers={"x-passcode": PASSCODE, "Content-Type": "application/json"},
            timeout=15,
        )
        assert r.status_code == 200
        assert r.json()["letter_text"] == new_text
        # verify with GET
        g = requests.get(f"{API}/content", timeout=10)
        assert g.status_code == 200
        assert g.json()["letter_text"] == new_text

    def test_put_reasons_persists(self):
        new_reasons = [f"TEST_reason_{i}" for i in range(17)]
        r = requests.put(
            f"{API}/content",
            json={"reasons": new_reasons},
            headers={"x-passcode": PASSCODE, "Content-Type": "application/json"},
            timeout=15,
        )
        assert r.status_code == 200
        assert r.json()["reasons"] == new_reasons
        g = requests.get(f"{API}/content", timeout=10).json()
        assert g["reasons"] == new_reasons

    def test_restore_defaults(self):
        # restore reasons / letter so frontend tests have sane content
        defaults_letter = (
            "My dearest Luna,\n\nThis is the spot where Ibrahim will write you the sweetest letter — "
            "but for now imagine every word he'd say if the miles weren't in the way.\n\nClick the little edit button to fill this in. 🌿"
        )
        defaults_reasons = [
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
        r = requests.put(
            f"{API}/content",
            json={"letter_text": defaults_letter, "reasons": defaults_reasons},
            headers={"x-passcode": PASSCODE, "Content-Type": "application/json"},
            timeout=15,
        )
        assert r.status_code == 200


# --------- /api/upload + /api/files/{id} ---------
# 1x1 transparent PNG
TINY_PNG_B64 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
)


class TestUpload:
    def test_upload_without_passcode(self):
        r = requests.post(
            f"{API}/upload",
            json={"filename": "t.png", "content_type": "image/png", "data_base64": TINY_PNG_B64},
            timeout=10,
        )
        assert r.status_code == 401

    def test_upload_and_fetch_file(self):
        r = requests.post(
            f"{API}/upload",
            json={"filename": "t.png", "content_type": "image/png", "data_base64": TINY_PNG_B64},
            headers={"x-passcode": PASSCODE, "Content-Type": "application/json"},
            timeout=15,
        )
        assert r.status_code == 200
        fid = r.json().get("file_id")
        assert fid

        f = requests.get(f"{API}/files/{fid}", timeout=10)
        assert f.status_code == 200
        assert f.headers.get("content-type", "").startswith("image/png")
        assert f.content == base64.b64decode(TINY_PNG_B64)

    def test_upload_too_large(self):
        # ~11MB of zero bytes
        big = base64.b64encode(b"\x00" * (11 * 1024 * 1024)).decode()
        r = requests.post(
            f"{API}/upload",
            json={"filename": "big.bin", "content_type": "application/octet-stream", "data_base64": big},
            headers={"x-passcode": PASSCODE, "Content-Type": "application/json"},
            timeout=30,
        )
        assert r.status_code == 413

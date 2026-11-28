import json
import logging
import os
import threading
from pathlib import Path
from typing import Any, Dict, List

from dotenv import load_dotenv

from models import LoreChunk, PlayerState

load_dotenv()

logger = logging.getLogger("spoilersafeguard.storage")

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
LOCAL_KB_PATH = DATA_DIR / "lore_kb.json"
LOCAL_PLAYER_STATE_PATH = DATA_DIR / "player_state.json"


class StorageManager:
    """Manages KB and player state with GCP (GCS/Firestore) and graceful local JSON fallbacks."""

    def __init__(self) -> None:
        self.project_id = os.getenv("GOOGLE_CLOUD_PROJECT", "").strip()
        self.gcs_bucket_name = os.getenv("GCS_BUCKET_NAME", "").strip()
        self.gcs_object_name = os.getenv("GCS_OBJECT_NAME", "lore_kb.json").strip() or "lore_kb.json"
        self.firestore_collection = os.getenv("FIRESTORE_COLLECTION", "players").strip() or "players"
        self._local_lock = threading.RLock()

        self.gcs_client = None
        self.firestore_client = None
        self.kb_backend = "local_json"
        self.player_backend = "local_json"

        self._init_gcp_clients()

    @staticmethod
    def _detect_cloud_or_adc() -> bool:
        """Detect Cloud Run runtime (K_SERVICE) or Application Default Credentials quickly."""
        if os.getenv("K_SERVICE") or os.getenv("GOOGLE_APPLICATION_CREDENTIALS"):
            return True
        try:
            import google.auth

            prev_no_gce = os.environ.get("NO_GCE_CHECK")
            # Avoid multi-second GCE metadata timeout when running locally outside Cloud Run/GCE
            if not os.getenv("GCE_METADATA_HOST"):
                os.environ["NO_GCE_CHECK"] = "True"
            try:
                credentials, _ = google.auth.default()
                return credentials is not None
            finally:
                if prev_no_gce is None:
                    os.environ.pop("NO_GCE_CHECK", None)
                else:
                    os.environ["NO_GCE_CHECK"] = prev_no_gce
        except Exception:
            return False

    def _init_gcp_clients(self) -> None:
        has_adc = self._detect_cloud_or_adc()
        if not has_adc:
            logger.info("No Cloud Run or ADC credentials detected; using instant local JSON storage.")
            return

        if self.gcs_bucket_name:
            try:
                from google.cloud import storage

                self.gcs_client = storage.Client(project=self.project_id or None)
                bucket = self.gcs_client.bucket(self.gcs_bucket_name)
                if bucket.exists():
                    self.kb_backend = "gcs"
                else:
                    logger.warning("GCS bucket %s not reachable; using local JSON KB.", self.gcs_bucket_name)
                    self.gcs_client = None
            except Exception as exc:
                logger.warning("GCS unavailable (%s); falling back to local JSON KB.", exc)
                self.gcs_client = None

        if self.project_id or os.getenv("K_SERVICE"):
            try:
                from google.cloud import firestore

                self.firestore_client = firestore.Client(project=self.project_id or None)
                self.player_backend = "firestore"
            except Exception as exc:
                logger.warning("Firestore unavailable (%s); falling back to local JSON player state.", exc)
                self.firestore_client = None

    def load_lore_kb(self) -> List[LoreChunk]:
        """Load verified lore chunks from GCS if available, else local data/lore_kb.json."""
        if self.gcs_client and self.gcs_bucket_name:
            try:
                bucket = self.gcs_client.bucket(self.gcs_bucket_name)
                blob = bucket.blob(self.gcs_object_name)
                if blob.exists():
                    raw = blob.download_as_text(encoding="utf-8")
                    data = json.loads(raw)
                    self.kb_backend = "gcs"
                    return [LoreChunk(**item) for item in data]
            except Exception as exc:
                logger.warning("Failed reading KB from GCS (%s); falling back to local JSON.", exc)
                self.kb_backend = "local_json"

        with open(LOCAL_KB_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        self.kb_backend = "local_json"
        return [LoreChunk(**item) for item in data]

    def _read_local_players(self) -> Dict[str, Any]:
        with self._local_lock:
            if not LOCAL_PLAYER_STATE_PATH.exists():
                return {}
            try:
                with open(LOCAL_PLAYER_STATE_PATH, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                return {}

    def _write_local_players(self, store: Dict[str, Any]) -> None:
        with self._local_lock:
            DATA_DIR.mkdir(parents=True, exist_ok=True)
            with open(LOCAL_PLAYER_STATE_PATH, "w", encoding="utf-8") as f:
                json.dump(store, f, indent=2)

    def get_player_state(self, player_id: str = "default_adventurer") -> PlayerState:
        """Load player state from Firestore or local JSON fallback."""
        if self.firestore_client:
            try:
                doc = self.firestore_client.collection(self.firestore_collection).document(player_id).get()
                if doc.exists:
                    self.player_backend = "firestore"
                    return PlayerState(**doc.to_dict())
            except Exception as exc:
                logger.warning("Firestore read failed (%s); falling back to local JSON.", exc)
                self.player_backend = "local_json"

        with self._local_lock:
            store = self._read_local_players()
            if player_id in store:
                return PlayerState(**store[player_id])

            default_state = PlayerState(player_id=player_id)
            self.save_player_state(default_state)
            return default_state

    def save_player_state(self, state: PlayerState) -> PlayerState:
        """Persist player state to Firestore (if active) and local JSON."""
        payload = state.model_dump()
        if self.firestore_client:
            try:
                self.firestore_client.collection(self.firestore_collection).document(state.player_id).set(payload)
                self.player_backend = "firestore"
            except Exception as exc:
                logger.warning("Firestore write failed (%s); saved to local JSON.", exc)
                self.player_backend = "local_json"

        with self._local_lock:
            store = self._read_local_players()
            store[state.player_id] = payload
            self._write_local_players(store)
        return state

    def get_status(self) -> Dict[str, Any]:
        return {
            "kb_backend": self.kb_backend,
            "player_backend": self.player_backend,
            "gcs_configured": bool(self.gcs_bucket_name),
            "firestore_collection": self.firestore_collection,
            "project_id": self.project_id or None,
            "fallback_active": self.kb_backend == "local_json" or self.player_backend == "local_json",
        }

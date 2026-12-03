from __future__ import annotations

import os
import hashlib
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from imarsinyal.config import SOURCE_DEFAULTS, source_enabled
from imarsinyal.models import SourceRecord
from imarsinyal.pipeline import extract_record, run_pipeline
from imarsinyal.extraction import upload_evidence_previews
from imarsinyal.repository import FirestoreRepository, SQLiteRepository
from imarsinyal.sources.municipal import fetch_municipal_aski_records


def record(kind="UIP", key="fixture"):
    return SourceRecord(source_id=f"aski:{kind}:{key}", source_kind="aski",
                        source_type=kind, title="Çankaya örnek plan", event_date="2026-12-01",
                        district="Çankaya", snapshot_hash=hashlib.sha256(f"{kind}-{key}".encode()).hexdigest())


class MigrationPipelineTests(unittest.TestCase):
    @patch.dict(os.environ, {}, clear=True)
    def test_only_requested_sources_are_enabled(self):
        self.assertEqual({key for key in SOURCE_DEFAULTS if source_enabled(key)},
                         {"abb", "mamak", "cankaya"})

    @patch.dict(os.environ, {}, clear=True)
    def test_disabled_scrapers_never_run_and_failure_is_isolated(self):
        with patch("imarsinyal.sources.municipal.fetch_polatli_records") as polatli, \
             patch("imarsinyal.sources.municipal.fetch_kecioren_records") as kecioren, \
             patch("imarsinyal.sources.municipal.fetch_cankaya_records", side_effect=RuntimeError("fixture failure")), \
             patch("imarsinyal.sources.municipal.fetch_mamak_records", return_value=([record("MAMAK_ASKI")], [])) as mamak:
            records, errors = fetch_municipal_aski_records()
        polatli.assert_not_called()
        kecioren.assert_not_called()
        mamak.assert_called_once()
        self.assertEqual(len(records), 1)
        self.assertEqual(len(errors), 1)

    @patch.dict(os.environ, {}, clear=True)
    @patch("requests.sessions.Session.request", side_effect=AssertionError("Fixture test attempted network"))
    def test_offline_pipeline_is_idempotent_and_preserves_disabled_history(self, network):
        with tempfile.TemporaryDirectory() as folder, \
             patch("imarsinyal.pipeline.fetch_aski_records", return_value=([record()], [])), \
             patch("imarsinyal.pipeline.fetch_municipal_aski_records", return_value=([record("MAMAK_ASKI"), record("CANKAYA_ASKI")], [])), \
             patch("imarsinyal.pipeline.fetch_council_records", return_value=([], [])):
            repo = SQLiteRepository(Path(folder) / "fixture.db")
            repo.save_source_records([record("POLATLI_ASKI"), record("KECIOREN_ASKI")])
            first = run_pipeline(repository=repo)
            second = run_pipeline(repository=repo)
            self.assertEqual(first["status"], "success")
            self.assertEqual(first["saved_events"], 3)
            self.assertEqual(second["changed_snapshots"], 0)
            self.assertEqual(second["saved_events"], 0)
            self.assertEqual(len(repo.list_events()), 3)
            self.assertEqual(repo.connection.execute(
                "SELECT COUNT(*) FROM source_snapshots WHERE active = 1").fetchone()[0], 5)
            network.assert_not_called()

    @patch.dict(os.environ, {}, clear=True)
    def test_abb_exception_does_not_stop_municipal_pipeline(self):
        with tempfile.TemporaryDirectory() as folder, \
             patch("imarsinyal.pipeline.fetch_aski_records", side_effect=RuntimeError("fixture outage")), \
             patch("imarsinyal.pipeline.fetch_municipal_aski_records", return_value=([record("MAMAK_ASKI")], [])), \
             patch("imarsinyal.pipeline.fetch_council_records", return_value=([], [])):
            repo = SQLiteRepository(Path(folder) / "fixture.db")
            result = run_pipeline(repository=repo)
            self.assertEqual(result["status"], "partial")
            self.assertEqual(result["saved_events"], 1)

    @patch.dict(os.environ, {"GEMINI_API_KEY": "fixture-key-only", "EVIDENCE_BUCKET": "fixture-bucket"}, clear=True)
    def test_optional_paid_services_stay_off_even_when_legacy_credentials_exist(self):
        with patch("imarsinyal.pipeline.extract_pdf_record") as gemini, \
             patch("imarsinyal.extraction.storage.Client") as storage:
            extract_record(record(), Path("/unused-fixture"))
            self.assertEqual(upload_evidence_previews(record=record(), rendered=[]), {})
            gemini.assert_not_called()
            storage.assert_not_called()

    @patch.dict(os.environ, {"SOURCE_POLATLI_ENABLED": "true"}, clear=True)
    def test_disabled_source_can_be_reenabled_without_code_changes(self):
        with patch("imarsinyal.sources.municipal.fetch_polatli_records", return_value=([], [])) as polatli, \
             patch("imarsinyal.sources.municipal.fetch_kecioren_records") as kecioren, \
             patch("imarsinyal.sources.municipal.fetch_cankaya_records", return_value=([], [])), \
             patch("imarsinyal.sources.municipal.fetch_mamak_records", return_value=([], [])):
            fetch_municipal_aski_records()
            polatli.assert_called_once()
            kecioren.assert_not_called()

    def test_firestore_removal_is_scoped_to_enabled_source_types(self):
        from unittest.mock import MagicMock
        repo = object.__new__(FirestoreRepository)
        repo.db = MagicMock()
        snapshots = []
        for source_type in ("UIP", "POLATLI_ASKI", "KECIOREN_ASKI"):
            snap = MagicMock()
            snap.to_dict.return_value = {"active": True, "source_type": source_type, "external_id": source_type}
            snapshots.append(snap)
        repo.db.collection.return_value.where.return_value.stream.return_value = snapshots
        self.assertEqual(repo.mark_unseen_aski(set(), {"UIP"}), 1)
        snapshots[0].reference.set.assert_called_once()
        snapshots[1].reference.set.assert_not_called()
        snapshots[2].reference.set.assert_not_called()

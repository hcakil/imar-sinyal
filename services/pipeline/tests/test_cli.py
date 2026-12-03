import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

from imarsinyal.cli import main


class CliResultTests(unittest.TestCase):
    def test_result_file_stays_valid_when_dependency_prints_warning(self):
        result = {"status": "partial", "source_records": 212}

        def noisy_pipeline(**kwargs):
            print("warning: dependency wrote to stdout")
            return result

        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "result.json"
            with patch("sys.argv", ["imarsinyal", "nightly", "--result-file", str(path)]), \
                 patch("imarsinyal.cli.load_dotenv"), \
                 patch("imarsinyal.cli.create_repository"), \
                 patch("imarsinyal.cli.run_pipeline", side_effect=noisy_pipeline), \
                 redirect_stdout(io.StringIO()) as stdout:
                main()
            self.assertIn("warning:", stdout.getvalue())
            self.assertEqual(json.loads(path.read_text(encoding="utf-8")), result)

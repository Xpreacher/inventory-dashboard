import json
import tempfile
import unittest
from pathlib import Path

from server import load_inventory


class InventoryTests(unittest.TestCase):
    def test_example(self):
        path = Path(__file__).resolve().parents[1] / "examples" / "inventory.json"
        self.assertEqual(len(load_inventory(path)), 4)

    def test_validation(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "inventory.json"
            for data in ({}, [None], [{"name": "", "type": "Hardware"}], [{"name": "X", "type": "Unknown"}]):
                with self.subTest(data=data):
                    path.write_text(json.dumps(data), encoding="utf-8")
                    with self.assertRaises(ValueError):
                        load_inventory(path)

    def test_trim_and_defaults(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "inventory.json"
            path.write_text('[{"name":" Laptop ","type":"Hardware"}]', encoding="utf-8")
            self.assertEqual(load_inventory(path), [{"name": "Laptop", "type": "Hardware", "version": "", "notes": ""}])

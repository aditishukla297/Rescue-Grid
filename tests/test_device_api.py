import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
import server


class DeviceApiTests(unittest.TestCase):
    def setUp(self):
        server.latest_location = None
        server.recent_events = []
        self.sample = json.loads((ROOT / "data/sample-device-event.json").read_text())

    def test_health(self):
        self.assertEqual(server.health(), {"status": "ok"})

    def test_sample_event(self):
        result = server.receive_event(server.DeviceEvent(**self.sample))
        self.assertTrue(result["success"])
        self.assertEqual(server.get_latest()["latitude"], self.sample["latitude"])
        self.assertEqual(len(server.get_events()["events"]), 1)

    def test_invalid_fix_clears_coordinates(self):
        self.sample["gps_valid"] = False
        server.receive_event(server.DeviceEvent(**self.sample))
        self.assertIsNone(server.get_latest()["latitude"])
        self.assertIsNone(server.get_latest()["longitude"])

    def test_event_history_is_bounded(self):
        for _ in range(35):
            server.receive_event(server.DeviceEvent(**self.sample))
        self.assertEqual(len(server.get_events()["events"]), 30)


if __name__ == "__main__":
    unittest.main()

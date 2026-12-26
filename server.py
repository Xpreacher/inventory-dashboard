"""Serve the inventory dashboard and a user-supplied inventory file."""

import argparse
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def load_inventory(path: Path) -> list[dict[str, str]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        raise ValueError("Inventory must be a JSON array")
    result = []
    for index, item in enumerate(data, 1):
        if not isinstance(item, dict):
            raise ValueError(f"Item {index} must be an object")
        fields = {key: item.get(key, "") for key in ("name", "type", "version", "notes")}
        if not all(isinstance(value, str) for value in fields.values()):
            raise ValueError(f"Item {index} fields must be strings")
        fields = {key: value.strip() for key, value in fields.items()}
        if not fields["name"] or fields["type"] not in ("Hardware", "Software", "Other"):
            raise ValueError(f"Item {index} needs a name and a valid type")
        result.append(fields)
    return result


class DashboardHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, inventory, **kwargs):
        self.inventory = inventory
        super().__init__(*args, directory=str(ROOT / "web"), **kwargs)

    def do_GET(self):
        if self.path == "/api/inventory":
            body = json.dumps(self.inventory).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=ROOT / "examples" / "inventory.json")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    try:
        inventory = load_inventory(args.data)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    handler = partial(DashboardHandler, inventory=inventory)
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Open http://127.0.0.1:{server.server_port}")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()

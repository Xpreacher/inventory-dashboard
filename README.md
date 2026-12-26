# Inventory Desk

A local dashboard for organizing hardware and software records you provide. Add and edit items in the browser, import JSON, search and filter records, and export CSV. The included inventory is fictional sample data.

## Run locally

Requires Python 3.10 or newer. From this directory:

```text
python server.py
```

Open `http://127.0.0.1:8000` in your browser. Stop the server with Ctrl+C. To start with your own file or choose a different port:

```text
python server.py --data my-inventory.json --port 8080
```

Browser edits are saved in local browser storage. They do not modify the original JSON file. Use Export CSV to keep a copy of the current records. Reload server data replaces browser records with the file loaded at startup.

## JSON format

```json
[
  {"name": "Laptop", "type": "Hardware", "version": "", "notes": "Desk 1"},
  {"name": "Python", "type": "Software", "version": "3.12", "notes": ""}
]
```

Each record requires a nonempty name and a type of Hardware, Software, or Other. Version and notes are optional strings.

## How it works

- Python (`server.py`) reads the supplied JSON file and serves the dashboard and inventory endpoint on the local machine.
- HTML (`web/index.html`) describes the page and form controls.
- CSS (`web/style.css`) controls the responsive layout and appearance.
- JavaScript (`web/app.js`) handles editing, filtering, importing, browser storage, and CSV export.

The dashboard operates on supplied records. It does not discover devices or inspect systems automatically.

## Tests

Run Python tests from the project directory:

```text
python -m unittest discover -s tests -p "test_*.py"
```

With Node.js 18 or newer installed, run the JavaScript tests:

```text
node --test tests/test_app.cjs
```

## Contributing

Issues and pull requests are welcome. Include a small example and expected behavior when reporting a bug. Run both test suites before submitting changes.

## License

MIT. See `LICENSE`.

## Credits

Project concept and direction by Xpreacher. Initial implementation developed with assistance from OpenAI Codex.

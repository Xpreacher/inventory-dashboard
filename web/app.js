"use strict";

const TYPES = ["Hardware", "Software", "Other"];
const STORAGE_KEY = "inventory-desk-v1";

function normalizeItems(data) {
  if (!Array.isArray(data)) throw new Error("Inventory must be a JSON array.");
  return data.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`Item ${index + 1} must be an object.`);
    }
    const fields = {};
    for (const key of ["name", "type", "version", "notes"]) {
      const value = item[key] ?? "";
      if (typeof value !== "string") throw new Error(`Item ${index + 1}: ${key} must be text.`);
      fields[key] = value.trim();
    }
    if (!fields.name || !TYPES.includes(fields.type)) {
      throw new Error(`Item ${index + 1} needs a name and a valid type.`);
    }
    return fields;
  });
}

function filterItems(items, query, type) {
  const term = query.trim().toLowerCase();
  return items.map((item, index) => ({item, index})).filter(({item}) =>
    (!type || item.type === type) && Object.values(item).some(value => value.toLowerCase().includes(term))
  );
}

function toCsv(items) {
  const escape = value => '"' + value.replaceAll('"', '""') + '"';
  return [["Name", "Type", "Version", "Notes"], ...items.map(item =>
    [item.name, item.type, item.version, item.notes])].map(row => row.map(escape).join(",")).join("\r\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {normalizeItems, filterItems, toCsv};
}

if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  let items = [];
  let editing = null;
  const form = $("item-form");
  const dialog = $("editor");
  const status = message => { $("status").textContent = message; };

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      status("Saved in this browser.");
    } catch {
      status("Browser storage is unavailable. Export a copy before closing.");
    }
    render();
  }

  function render() {
    $("total").textContent = items.length;
    $("hardware").textContent = items.filter(item => item.type === "Hardware").length;
    $("software").textContent = items.filter(item => item.type === "Software").length;
    const matches = filterItems(items, $("search").value, $("filter").value);
    $("rows").replaceChildren();
    $("empty").hidden = matches.length > 0;
    for (const {item, index} of matches) {
      const row = document.createElement("tr");
      for (const key of ["name", "type", "version", "notes"]) {
        const cell = document.createElement("td");
        cell.textContent = item[key] || "—";
        row.append(cell);
      }
      const actions = document.createElement("td");
      const edit = document.createElement("button");
      edit.textContent = "Edit";
      edit.className = "secondary row-action";
      edit.addEventListener("click", () => openEditor(index));
      const remove = document.createElement("button");
      remove.textContent = "Remove";
      remove.className = "secondary row-action";
      remove.addEventListener("click", () => {
        if (confirm(`Remove ${item.name} from this inventory?`)) {
          items.splice(index, 1);
          save();
        }
      });
      actions.append(edit, remove);
      row.append(actions);
      $("rows").append(row);
    }
  }

  function openEditor(index = null) {
    editing = index;
    form.reset();
    $("editor-title").textContent = index === null ? "Add item" : "Edit item";
    if (index !== null) {
      for (const key of ["name", "type", "version", "notes"]) form.elements[key].value = items[index][key];
    }
    dialog.showModal();
  }

  async function loadServer() {
    const response = await fetch("/api/inventory");
    if (!response.ok) throw new Error("Could not load server inventory.");
    return normalizeItems(await response.json());
  }

  $("add").addEventListener("click", () => openEditor());
  $("cancel").addEventListener("click", () => dialog.close());
  $("search").addEventListener("input", render);
  $("filter").addEventListener("change", render);
  form.addEventListener("submit", event => {
    event.preventDefault();
    try {
      const item = normalizeItems([Object.fromEntries(new FormData(form))])[0];
      if (editing === null) items.push(item);
      else items[editing] = item;
      dialog.close();
      save();
    } catch (error) { alert(error.message); }
  });
  $("import").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const imported = normalizeItems(JSON.parse(await file.text()));
      if (confirm("Replace the current inventory with the imported records?")) {
        items = imported;
        save();
      }
    } catch (error) { status(`Import failed: ${error.message}`); }
    finally { event.target.value = ""; }
  });
  $("export").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([toCsv(items)], {type: "text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
    status("CSV export prepared.");
  });
  $("reset").addEventListener("click", async () => {
    if (!confirm("Replace browser records with the server inventory?")) return;
    try { items = await loadServer(); save(); }
    catch (error) { status(error.message); }
  });

  (async () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      items = saved === null ? await loadServer() : normalizeItems(JSON.parse(saved));
    } catch (error) { status(`Unable to load inventory: ${error.message}`); }
    render();
  })();
}

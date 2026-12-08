import { readFileSync, writeFileSync, existsSync } from "node:fs";

export const DEFAULT_FILE = "notes.json";

export class NoteStore {
  constructor(file = DEFAULT_FILE) {
    this.file = file;
    this.notes = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
  }

  add(text) {
    const note = { id: this.notes.length + 1, text, at: new Date().toISOString() };
    this.notes.push(note);
    this.save();
    return note;
  }

  save() {
    writeFileSync(this.file, JSON.stringify(this.notes, null, 2));
  }
}

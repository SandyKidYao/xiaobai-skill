#!/usr/bin/env node
import { NoteStore, findNotes } from "./notes/index.js";
import { formatList, formatNote } from "./format.js";

const [cmd, ...rest] = process.argv.slice(2);
const store = new NoteStore(process.env.NOTES_FILE);

if (cmd === "add") console.log(formatNote(store.add(rest.join(" "))));
else if (cmd === "find") console.log(formatList(findNotes(store.notes, rest.join(" "))));
else if (cmd === "list") console.log(formatList(store.notes));
else console.log("用法: notes add <文字> | find <关键词> | list");

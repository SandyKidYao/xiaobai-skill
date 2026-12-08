export function formatNote(note) {
  return `#${note.id}  ${note.text}`;
}

export function formatList(notes) {
  return notes.length ? notes.map(formatNote).join("\n") : "(没有记事)";
}

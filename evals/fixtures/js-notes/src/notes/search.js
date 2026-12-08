export function findNotes(notes, query) {
  const q = query.toLowerCase();
  return notes.filter((n) => n.text.toLowerCase().includes(q));
}

"""Generate a table of contents for a Markdown file."""
import re
import sys

HEADING = re.compile(r"^(#{1,6})\s+(.+?)\s*#*$")


def slug(text):
    text = re.sub(r"[^\w\- ]", "", text.strip().lower())
    return text.replace(" ", "-")


def toc(lines, max_depth=3):
    out, in_code = [], False
    for line in lines:
        if line.startswith("```"):
            in_code = not in_code
            continue
        m = HEADING.match(line)
        if in_code or not m:
            continue
        depth = len(m.group(1))
        if depth > max_depth:
            continue
        title = m.group(2)
        out.append(f"{'  ' * (depth - 1)}- [{title}](#{slug(title)})")
    return out


def main():
    args = sys.argv[1:]
    depth = 3
    if "--depth" in args:
        i = args.index("--depth")
        depth = int(args[i + 1])
        del args[i:i + 2]
    with open(args[0], encoding="utf-8") as f:
        print("\n".join(toc(f.read().splitlines(), depth)))


if __name__ == "__main__":
    main()

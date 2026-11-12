from md_toc import toc


def test_basic():
    assert toc(["# A", "## B"]) == ["- [A](#a)", "  - [B](#b)"]


def test_skips_code_blocks():
    assert toc(["```", "# not a heading", "```", "# Real"]) == ["- [Real](#real)"]


def test_depth():
    assert toc(["# A", "## B", "### C"], max_depth=2) == ["- [A](#a)", "  - [B](#b)"]

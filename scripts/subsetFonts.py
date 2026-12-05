#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.63.0", "brotli"]
# ///
"""Regenerate the default theme's self-hosted Inter webfont subsets.

Adapted from VitePress (https://github.com/vuejs/vitepress/blob/b0452c5d8f2aa272325a7d9afa3578ef4ff0ac31/scripts/subsetFonts.py),
Copyright (c) 2019-present, Yuxi (Evan) You, released under the MIT License.

Reads the subset definitions from scripts/fontSubsets.json, downloads the
pinned Inter release (cached in node_modules/.cache/inter), verifies that every
non-PUA codepoint of the full font is covered by some subset, writes the woff2
files into themes/theme-default/src/client/fonts, and regenerates the
@font-face declarations in themes/theme-default/src/client/styles/fonts.css.

The `--font-family` custom properties that reference these faces are not
generated: they live in themes/theme-default/src/client/styles/vars.css and
differ from the VitePress ones (`--vp-font-family-base`).

Usage:
    ./scripts/subsetFonts.py  # `uv` installs the dependencies from the header
    pnpm lint                 # required: normalizes the generated CSS

Without uv, install the dependencies (`python -m pip install fonttools==4.63.0
brotli`) and run `python3 scripts/subsetFonts.py` instead.

fonttools is pinned for reproducible output: the committed subsets were produced
with 4.63.0. 4.69 changed the default `name` table ID set from IDs 0-6 to every
ID, so the name IDs used below are listed explicitly instead of extending the
default; with that list the committed files are reproduced byte-for-byte.
"""

import io
import json
import sys
import urllib.request
import zipfile
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

INTER_VERSION = "4.1"

ROOT = Path(__file__).resolve().parent.parent
SUBSETS_JSON = ROOT / "scripts" / "fontSubsets.json"
FONTS_DIR = ROOT / "themes" / "theme-default" / "src" / "client" / "fonts"
FONTS_CSS = ROOT / "themes" / "theme-default" / "src" / "client" / "styles" / "fonts.css"
CACHE_DIR = ROOT / "node_modules" / ".cache" / "inter"

STYLES = {
    "italic": ("InterVariable-Italic.ttf", "italic"),
    "roman": ("InterVariable.ttf", "normal"),
}

# Inter maps its internal alternate glyphs into the Private Use Area. These
# are intentionally not shipped: they are not real text, and declaring PUA
# unicode-ranges would let Inter shadow icon fonts that live there.
PUA = range(0xE000, 0xF8FF + 1)

# The webfont marker block is kept verbatim so that a VitePress-style
# `useWebFonts` mode can still swap the self-hosted faces for the Google Fonts
# stylesheet by keeping only the content between the markers. Only the base
# font stack of the upstream block is dropped: it defines the VitePress
# `--vp-font-family-base` variable, while this repository keeps the equivalent
# `--font-family` variables in themes/theme-default/src/client/styles/vars.css.
WEBFONT_IMPORT = """\
/* webfont-marker-begin */
@import url('https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');

/* webfont-marker-end */
"""

# macOS 26 / iOS 26 ship two copies of PingFang: the full one is an on-demand
# asset that CoreText flags as user-installed, which Safari keeps away from
# web content, so pages get the reduced one, from which some 1,400 glyphs -
# U+FF5C ｜, ①, ★, ※, kana, ... - moved to a hidden ".CJK Symbols Fallback"
# font. Only CoreText's language-aware system fallback knows about that font,
# and WebKit performs this fallback relative to the first face of the first
# family in the stack (FontCascadeFonts::findBestFallbackFont), i.e. relative
# to Inter, whose fallback chain reaches Hiragino, Helvetica and Lucida Grande
# first. The faces below make the system font that base instead: U+10FFFF is
# a noncharacter, so they never draw anything themselves and do not affect
# the primary font used for metrics (the face covering U+0020), and other
# engines never load them. WebKit orders the faces of a family last-declared-
# first, so these must remain the last 'Inter Core' rules. The result matches
# native apps: SF for the symbols it has, the CJK symbols font for the rest,
# both at the requested weight.
CJK_FALLBACK_ANCHOR = """\
@font-face {
  font-family: 'Inter Core';
  font-style: normal;
  font-weight: 100 900;
  src: local(-apple-system);
  unicode-range: U+10FFFF;
}

@font-face {
  font-family: 'Inter Core';
  font-style: italic;
  font-weight: 100 900;
  src: local(-apple-system);
  unicode-range: U+10FFFF;
}
"""


def parse_ranges(value: str) -> set[int]:
    cps: set[int] = set()
    for part in value.split(","):
        lo, _, hi = part.strip().removeprefix("U+").partition("-")
        cps.update(range(int(lo, 16), int(hi or lo, 16) + 1))
    return cps


def format_ranges(cps: set[int]) -> str:
    ranges: list[tuple[int, int]] = []
    start = prev = -2
    for cp in sorted(cps):
        if cp != prev + 1:
            if start >= 0:
                ranges.append((start, prev))
            start = cp
        prev = cp
    ranges.append((start, prev))
    return ", ".join(
        f"U+{lo:04X}" if lo == hi else f"U+{lo:04X}-{hi:04X}" for lo, hi in ranges
    )


def download_release() -> Path:
    release_dir = CACHE_DIR / f"Inter-{INTER_VERSION}"
    zip_path = CACHE_DIR / f"Inter-{INTER_VERSION}.zip"
    if not zip_path.exists():
        url = f"https://github.com/rsms/inter/releases/download/v{INTER_VERSION}/Inter-{INTER_VERSION}.zip"
        print(f"downloading {url}")
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(url) as res:
            zip_path.write_bytes(res.read())
    with zipfile.ZipFile(zip_path) as zf:
        for file, _ in STYLES.values():
            if not (release_dir / file).exists():
                zf.extract(file, release_dir)
    return release_dir


def check_coverage(release: Path, subsets: dict[str, str]) -> None:
    covered = set().union(*(parse_ranges(v) for v in subsets.values()))
    ok = True
    for file, _ in STYLES.values():
        cmap = set(TTFont(release / file).getBestCmap())
        missing = sorted(cp for cp in cmap - covered if cp not in PUA)
        if missing:
            ok = False
            print(f"{file}: {len(missing)} codepoints not covered by any subset:")
            print("  " + ", ".join(f"U+{cp:04X}" for cp in missing))
    if not ok:
        sys.exit("add the missing codepoints to a subset in scripts/fontSubsets.json")


# U+FE0E VARIATION SELECTOR-15 requests the text presentation of a character
# that also has an emoji form; markdown-it's footnote back-reference is one
# ("↩︎" is U+21A9 U+FE0E). WebKit shapes such a sequence only with a font that
# has a glyph for every code point in it, and Inter maps nothing to U+FE0E, so
# Safari passes over Inter and draws the arrow with -apple-system instead - on
# iOS a visibly thinner, smaller glyph (vuejs/vitepress#5428). Mapping the
# selector to Inter's empty, zero-advance ZERO WIDTH SPACE glyph in every face
# keeps the sequence in Inter without adding a glyph, so the variable-font
# tables stay untouched. U+FE0F, the emoji selector, is left unmapped on
# purpose: "↩️" should keep falling through to the emoji font.
ZERO_WIDTH_SPACE = 0x200B
TEXT_PRESENTATION_SELECTOR = 0xFE0E


def map_text_presentation_selector(font: TTFont) -> None:
    zwsp = font.getBestCmap()[ZERO_WIDTH_SPACE]
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap[TEXT_PRESENTATION_SELECTOR] = zwsp


def build_subsets(release: Path, subsets: dict[str, str]) -> None:
    for style, (file, _) in STYLES.items():
        for name, value in subsets.items():
            options = subset.Options()
            options.flavor = "woff2"
            options.layout_features = [*options.layout_features, "pnum", "tnum"]
            # keep the OFL license notice (13) and url (14) name records that
            # upstream embeds: the subsets are Modified Versions, and OFL §2
            # requires the license to travel with every copy - including the
            # ones Vite copies into users' publicly served site builds.
            # Listed explicitly instead of extending the default: newer fonttools
            # versions keep every name record by default, which would bloat the
            # subsets whenever the pin is lifted.
            options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
            font = subset.load_font(release / file, options)
            subsetter = subset.Subsetter(options)
            subsetter.populate(unicodes=parse_ranges(value) | {ZERO_WIDTH_SPACE})
            subsetter.subset(font)
            map_text_presentation_selector(font)
            buf = io.BytesIO()
            subset.save_font(font, buf, options)
            out = FONTS_DIR / f"inter-{style}-{name}.woff2"
            changed = not out.exists() or out.read_bytes() != buf.getvalue()
            if changed:
                out.write_bytes(buf.getvalue())
            print(
                f"{out.name:36} {font['maxp'].numGlyphs:4} glyphs "
                f"{buf.tell() / 1024:6.1f} KB{'' if changed else '  (unchanged)'}"
            )


def face(family: str, css_style: str, file: str, ranges: str) -> str:
    return (
        "@font-face {\n"
        f"  font-family: {family};\n"
        f"  font-style: {css_style};\n"
        "  font-weight: 100 900;\n"
        "  font-display: swap;\n"
        f"  src: url('../fonts/{file}') format('woff2');\n"
        f"  unicode-range: {ranges};\n"
        "}\n"
    )


# The `cjkExclusions` key of the json lists characters that have both a
# Western (proportional) and an East Asian (em-square) form with no
# encoding-level distinction - mostly East Asian Ambiguous punctuation and
# symbols (UAX #11). The generated 'Inter Core' faces reuse the same font files
# but leave these out of their unicode-ranges so that CJK fonts render them
# in CJK documents. References:
# https://www.unicode.org/L2/L2014/14006-sv-western-vs-cjk.pdf
# https://www.unicode.org/L2/L2018/18013-svs-proposal.pdf
# https://www.unicode.org/L2/L2018/18073-svs-proposal.pdf
# https://www.unicode.org/L2/L2023/23212r-quotes-svs-proposal.pdf
# https://github.com/w3c/clreq/blob/gh-pages/local.css
# & U+2015 (used like U+2014 in Japanese), U+203B (Japanese reference mark),
# U+007E (zh's request; both forms are fine in ja because it is unused there)
def write_css(subsets: dict[str, str], cjk_exclusions: set[int]) -> None:
    inter = []
    cjk = []
    for style, (_, css_style) in STYLES.items():
        for name, value in subsets.items():
            file = f"inter-{style}-{name}.woff2"
            inter.append(face("Inter", css_style, file, value.replace(",", ", ")))
            cjk_cps = parse_ranges(value) - cjk_exclusions
            if cjk_cps:
                cjk.append(
                    face("'Inter Core'", css_style, file, format_ranges(cjk_cps))
                )

    FONTS_CSS.write_text(
        f"{WEBFONT_IMPORT}\n"
        "/* Generated by scripts/subsetFonts.py from scripts/fontSubsets.json */\n\n"
        + "\n".join(inter)
        + "\n"
        + "\n".join(cjk)
        + f"\n{CJK_FALLBACK_ANCHOR}"
    )


def main() -> None:
    raw: dict[str, str] = json.loads(SUBSETS_JSON.read_text())
    # keys starting with "_" are metadata only, not subset definitions
    subsets = {key: value for key, value in raw.items() if not key.startswith("_")}
    cjk_exclusions = parse_ranges(subsets.pop("cjkExclusions"))
    release = download_release()
    check_coverage(release, subsets)
    build_subsets(release, subsets)
    write_css(subsets, cjk_exclusions)
    print(f"\nwrote {len(subsets) * len(STYLES)} subsets and {FONTS_CSS.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

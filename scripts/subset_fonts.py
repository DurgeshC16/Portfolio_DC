"""Build the small font faces used by the archive from its original local WOFF2s.
Run with Python, fonttools[woff] and Brotli. The static website needs none of them.
Keep the Unicode range in dist/css/tokens.css in sync when changing this set.
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

FONT_DIR = Path(__file__).resolve().parents[1] / "dist" / "assets" / "fonts"
COMMON = set(range(0x20, 0x7F)) | {
    0x00A0, 0x00A7, 0x00AD, 0x00B0, 0x00B7, 0x00C9, 0x00D7, 0x00E9, 0x00F7,
    0x0300, 0x2013, 0x2014, 0x2019, 0x201C, 0x201D, 0x2026, 0x2212,
}


def main():
    for original in sorted(FONT_DIR.glob("*-latin.woff2")):
        target = original.with_name(original.name.replace("-latin.", "-common."))
        options = subset.Options()
        options.layout_features = ["*"]
        options.name_IDs = ["*"]
        with TTFont(original, recalcTimestamp=False) as font:
            glyphs = subset.Subsetter(options=options)
            glyphs.populate(unicodes=COMMON)
            glyphs.subset(font)
            font.save(target)
        print(f"{target.name}: {original.stat().st_size:,} -> {target.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()

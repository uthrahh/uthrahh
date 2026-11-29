"""Font loading, measuring, and per-SVG subsetting (embedded as base64 WOFF).

The fonts are the portfolio's own: Archivo and JetBrains Mono (both SIL Open
Font License), kept as static weights in ./fonts so this runs on any machine.
"""
import base64
import io
import os
from functools import lru_cache

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

FONT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")
FILES = {
    # css family name: file in ./fonts
    "Sans": "Archivo-Regular.woff",
    "SansMed": "Archivo-SemiBold.woff",
    "SansBold": "Archivo-Black.woff",
    "Mono": "JetBrainsMono-Regular.woff",
    "MonoBold": "JetBrainsMono-Bold.woff",
}


def open_font(family):
    return TTFont(os.path.join(FONT_DIR, FILES[family]))


@lru_cache(maxsize=None)
def _metrics(family):
    f = open_font(family)
    return f.getBestCmap(), f["hmtx"].metrics, f["head"].unitsPerEm


def width(text, family, size):
    cmap, hmtx, upem = _metrics(family)
    total = 0
    for ch in text:
        g = cmap.get(ord(ch))
        total += hmtx[g][0] if g else upem * 0.5
    return total * size / upem


def wrap(text, family, size, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if width(trial, family, size) <= max_w:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def subset_woff(family, chars):
    """A WOFF of `family` holding only `chars`, as bytes."""
    font = open_font(family)  # fresh copy: subsetting mutates
    opts = Options()
    opts.flavor = "woff"
    opts.layout_features = ["kern"]
    opts.name_IDs = []
    opts.notdef_outline = False
    opts.hinting = False
    sub = Subsetter(opts)
    sub.populate(unicodes=[ord(c) for c in set(chars) | {" "}])
    sub.subset(font)
    font.flavor = "woff"
    buf = io.BytesIO()
    font.save(buf)
    return buf.getvalue()


def font_face_css(usage):
    """usage: {family: set_of_chars} -> @font-face CSS with subset WOFF data URIs."""
    css = []
    for family, chars in sorted(usage.items()):
        b64 = base64.b64encode(subset_woff(family, chars)).decode()
        css.append(f"@font-face{{font-family:'{family}';src:url(data:font/woff;base64,{b64}) format('woff');}}")
    return "".join(css)


def stats_bundle():
    """Font data for build_stats.py (stats-fonts.json): ASCII subsets plus advance widths."""
    chars = "".join(chr(c) for c in range(32, 127)) + "·"
    out = {}
    for family in FILES:
        cmap, hmtx, upem = _metrics(family)
        adv = {c: hmtx[cmap[ord(c)]][0] for c in chars if ord(c) in cmap}
        out[family] = {"b64": base64.b64encode(subset_woff(family, chars)).decode(), "upem": upem, "adv": adv}
    return out

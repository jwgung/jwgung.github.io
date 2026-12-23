"""게임에 쓰는 글자만 뽑아 글꼴을 만든다. 사용: python3 tools/fonts.py <node_modules/@fontsource>
원본: @fontsource/jua, @fontsource/ibm-plex-sans-kr. 필요: pip install fonttools brotli"""
import pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont
root = pathlib.Path(__file__).resolve().parent.parent; src = pathlib.Path(sys.argv[1])
text = "".join((root / f).read_text(encoding="utf-8") for f in ("index.html", "game.js"))
ko = {ord(c) for c in text if ord(c) > 0x10FF}
la = set(range(0x20, 0x7F)) | {ord(c) for c in text if 0x7F < ord(c) <= 0x2FFF}
for out, pkg, weight, family in [("title", "jua", 400, "RH Title"), ("text", "ibm-plex-sans-kr", 400, "RH Text"), ("bold", "ibm-plex-sans-kr", 600, "RH Text")]:
    for part, chars in (("latin", la), ("korean", ko)):
        f = TTFont(src / pkg / "files" / f"{pkg}-{part}-{weight}-normal.woff2")
        o = subset.Options(); o.flavor = "woff2"; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]; o.notdef_outline = True
        s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f)
        for n in f["name"].names:  # OFL: 수정한 글꼴은 원래 이름을 쓰지 않는다
            if n.nameID in (1, 4): n.string = family
            if n.nameID == 6: n.string = family.replace(" ", "")
        name = f"{out}-{'ko' if part == 'korean' else 'latin'}.woff2"; f.flavor = "woff2"; f.save(root / "fonts" / name)
        print(name, (root / "fonts" / name).stat().st_size, "없는 글자:", "".join(map(chr, sorted(chars - set(f.getBestCmap())))))

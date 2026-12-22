"""글꼴 부분 집합과 서비스 워커 버전을 만든다.
사용: python3 tools/build.py [원본 글꼴 폴더]
원본: npm 패키지 @fontsource/do-hyeon, @fontsource/ibm-plex-sans-kr 의 files 폴더가 있는 node_modules/@fontsource
글꼴 폴더를 주지 않으면 sw.js의 VERSION만 갱신한다. 필요: pip install fonttools brotli"""
import hashlib, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")
if len(sys.argv) > 1:
    from fontTools import subset
    from fontTools.ttLib import TTFont
    src = pathlib.Path(sys.argv[1])
    ko = {ord(c) for c in html if ord(c) > 0x10FF}
    la = set(range(0x20, 0x7F)) | {ord(c) for c in html if 0x7F < ord(c) <= 0x2FFF}
    for out, pkg, weight, family in [("title", "do-hyeon", 400, "PC Title"), ("text", "ibm-plex-sans-kr", 400, "PC Text"), ("bold", "ibm-plex-sans-kr", 600, "PC Text")]:
        for part, chars in (("latin", la), ("korean", ko)):
            f = TTFont(src / pkg / "files" / f"{pkg}-{part}-{weight}-normal.woff2")
            o = subset.Options(); o.flavor = "woff2"; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]; o.notdef_outline = True
            s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f)
            for n in f["name"].names:  # OFL: 수정한 글꼴은 원래 이름을 쓰지 않는다
                if n.nameID in (1, 4): n.string = family
                if n.nameID == 6: n.string = family.replace(" ", "")
            name = f"{out}-{'ko' if part == 'korean' else 'latin'}.woff2"
            f.flavor = "woff2"; f.save(root / "fonts" / name)
            miss = chars - set(f.getBestCmap())
            print(name, (root / "fonts" / name).stat().st_size, "없는 글자:", "".join(map(chr, sorted(miss))))
sw = (root / "sw.js").read_text(encoding="utf-8")
files = ["index.html"] + [f for f in re.findall(r'"([\w./-]+\.\w+)"', sw[sw.index("FILES"):sw.index("];")])]
h = hashlib.sha256(re.sub(r'VERSION = "[^"]*"', "", sw).encode())
for f in files: h.update((root / f).read_bytes())
(root / "sw.js").write_text(re.sub(r'VERSION = "[^"]*"', f'VERSION = "{h.hexdigest()[:10]}"', sw, count=1), encoding="utf-8")
print("version", h.hexdigest()[:10])

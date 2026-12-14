"""Build the standalone reader and both release archives from explicit file sets."""
import json
from pathlib import Path
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "read-by-chapter"
READER = ROOT / "examples" / "index.html"
DIST = ROOT / "dist"
sys.path.insert(0, str(SKILL / "scripts"))
from lookup import AMBIGUOUS, MISS, load_books, visible


def render():
    books = load_books()
    payload = {
        title: [visible(book, i) for i in range(1, len(book["chapters"]) + 1)]
        for title, book in books.items()
    }
    data = json.dumps([payload, MISS, AMBIGUOUS], ensure_ascii=False, separators=(",", ":"))
    template = (ROOT / "tools" / "reader.html.in").read_text(encoding="utf-8")
    return template.replace("__READER_DATA__", data.replace("<", r"\u003c"))


def archive(name, paths, relative_to, prefix=""):
    with ZipFile(DIST / name, "w") as output:
        for path in sorted(paths):
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"不支持的归档文件 {path}")
            item = ZipInfo(prefix + path.relative_to(relative_to).as_posix(), (2026, 1, 1, 0, 0, 0))
            item.external_attr = 0o100644 << 16
            output.writestr(item, path.read_bytes(), compress_type=ZIP_DEFLATED)


def offline():
    """Create a self-contained reader without storing private file paths in shared notes."""
    from base64 import b64encode
    docs = ROOT / 'docs'
    def asset(path, mime):
        return 'data:' + mime + ';base64,' + b64encode((docs/path).read_bytes()).decode('ascii')
    page = (docs/'index.html').read_text('utf-8')
    css = (docs/'style.css').read_text('utf-8').replace('art/scroll.png',asset('art/scroll.png','image/png'))
    javascript = (docs/'app.js').read_text('utf-8')
    website = 'https://lijundan.github.io/four-classics-skill/'
    javascript = javascript.replace('href="download/', 'href="' + website + 'download/')
    payload = {key:json.loads((docs/'data'/(key+'.json')).read_text('utf-8'))
               for key in ('catalog','honglou','shuihu','sanguo','xiyou')}
    packed = json.dumps(payload, ensure_ascii=False, separators=(',',':')).replace('<',r'\u003c')
    page = page.replace('art/seal.svg',asset('art/seal.svg','image/svg+xml'))
    page = page.replace('<link rel="stylesheet" href="style.css" />','<style>'+css+'</style>')
    page = page.replace('<script src="app.js" defer></script>', '')
    page = page.replace('</body>','<script>window.offlineBooks='+packed+';</script><script>'+javascript+'</script></body>')
    output = DIST / '纸上山河.html'
    output.write_text(page,encoding='utf-8')
    archive('reader.zip',[output],DIST)
    if DIST == ROOT / 'dist':
        (docs/'download/reader.zip').write_bytes((DIST/'reader.zip').read_bytes())


def build():
    if (ROOT / "LICENSE").read_bytes() != (SKILL / "LICENSE").read_bytes():
        raise ValueError("技能包与仓库许可不一致")
    DIST.mkdir(exist_ok=True)
    READER.write_bytes(render().encode("utf-8"))
    files = [SKILL / p for p in ("SKILL.md", "LICENSE", "agents/openai.yaml",
             "scripts/lookup.py", "references/passage.md", "references/sources.md")]
    files.extend((SKILL / "assets/books").glob("*.json"))
    archive("read-by-chapter.zip", files, SKILL.parent)
    project = [ROOT / p for p in ("README.md", "CONTRIBUTING.md", "LICENSE", ".gitignore",
               ".github/workflows/check.yml", "tools/build.py", "tools/reader.html.in")]
    methods = [f for f in (ROOT / "skills").glob("classics-*/*") if f.name in {"SKILL.md", "LICENSE"}]
    assert len(methods) == 54
    archive("classics-skills.zip", [ROOT / "docs/methods.md"] + methods + files, ROOT)
    if DIST == ROOT / "dist":
        (ROOT / "docs/download").mkdir(exist_ok=True)
        (ROOT / "docs/download/classics-skills.zip").write_bytes((DIST / "classics-skills.zip").read_bytes())
    offline()
    project.extend(methods)
    project.extend((ROOT / "tools").glob("*.py"))
    project.extend((ROOT / "tools/editions").glob("*.txt"))
    project.extend((ROOT / "tools/editions").glob("*.json"))
    project.extend(p for p in (ROOT / "docs").rglob("*") if p.suffix in
                   {".md", ".png", ".html", ".js", ".css", ".svg", ".json", ".zip"} or p.name == ".nojekyll")
    project = [f for f in set(project) if f.name != "reader.zip"]
    project.extend((ROOT / "tests").glob("test_*.py"))
    archive("four-classics-skill.zip", project + files + [READER], ROOT, "four-classics-skill/")
    print("已生成示例页、技能包、离线阅读器和项目源码包")


if __name__ == "__main__":
    build()

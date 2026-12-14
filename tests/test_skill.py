"""Offline regression tests. These test deterministic behavior, not an LLM."""
import copy
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/read-by-chapter"
sys.path.insert(0, str(SKILL / "scripts"))
sys.path.insert(0, str(ROOT / "tools"))
from lookup import AMBIGUOUS, MISS, load_books, lookup, visible
import build

BOOKS = load_books()


def query(title, chapter, word):
    return lookup(BOOKS[title], chapter, word)


class Chapters(unittest.TestCase):
    def test_edition_and_record_shape(self):
        counts = {"红楼梦": (16, 24), "水浒传": (8, 10), "三国演义": (8, 10), "西游记": (6, 8)}
        self.assertEqual(set(BOOKS), set(counts))
        for title, book in BOOKS.items():
            self.assertEqual(len(book["chapters"]), 4)
            records = 0
            for i, chapter in enumerate(book["chapters"], 1):
                self.assertEqual(chapter["number"], i)
                self.assertEqual(chapter["url"], f"https://zh.wikisource.org/wiki/{book['edition']}/第{i:03}回")
                ids = set()
                for row in chapter["records"]:
                    records += 1
                    self.assertNotIn(row["person"], ids)
                    ids.add(row["person"])
                    for key in ("name", "anchor", "scene", "person", "text"):
                        self.assertTrue(row[key].strip())
                    self.assertIsInstance(row["aliases"], list)
                    self.assertTrue(all(word.strip() for word in row["aliases"]))
            self.assertEqual((len(visible(book, 4)), records), counts[title])

    def test_all_terms_and_evidence(self):
        for book in BOOKS.values():
            for n in range(1, 5):
                for card in visible(book, n):
                    for term in card["terms"]:
                        self.assertEqual(lookup(book, n, term).splitlines()[0], card["title"])
                    for fact in card["facts"]:
                        self.assertLessEqual(fact["chapter"], n)
                        self.assertIn("#:~:text=", fact["url"])

    def test_unrevealed_names_not_in_early_cards(self):
        for title, n, words in [
            ("红楼梦", 2, ("熙凤", "鳳辣子", "琏嫂子")),
            ("水浒传", 3, ("智深", "魯智深")),
            ("西游记", 3, ("大圣", "弼馬溫")),
            ("三国演义", 2, ("吕布", "奉先")),
        ]:
            data = json.dumps(visible(BOOKS[title], n), ensure_ascii=False)
            for word in words:
                self.assertNotIn(word, data)

    def test_roll_back(self):
        for title, new, key, before, after in [
            ("红楼梦", 3, "贾琏的妻子", "贾琏的妻子", "王熙凤"),
            ("水浒传", 4, "鲁提辖", "鲁达", "鲁智深"),
        ]:
            result = [query(title, n, key).splitlines()[0] for n in (new-1, new, new-1)]
            self.assertEqual(result, [before, after, before])

    def test_missing_and_future_are_indistinguishable(self):
        for title, n, word in [("红楼梦", 2, "凤辣子"), ("西游记", 3, "齐天大圣"),
                                ("三国演义", 2, "奉先"), ("水浒传", 3, "鲁智深")]:
            self.assertEqual(query(title, n, word), MISS)
            self.assertEqual(query(title, n, word), query(title, n, "无人叫这个名字"))

    def test_aliases(self):
        for title, n, words in [
            ("红楼梦", 1, ["贾化", "贾雨村"]),
            ("红楼梦", 3, ["琏嫂子", "王熙凤", "鳳辣子"]),
            ("水浒传", 4, ["鲁达", "魯智深"]),
            ("西游记", 4, ["美猴王", "弼马温", "齊天大聖"]),
            ("三国演义", 3, ["吕布", "奉先"]),
        ]:
            result = {query(title, n, w) for w in words}
            self.assertEqual(len(result), 1)
            self.assertNotIn(MISS, result)

    def test_attribution(self):
        self.assertNotIn("门子", query("红楼梦", 3, "英莲"))
        self.assertIn("据门子", query("红楼梦", 4, "英莲"))

    def test_book_isolation(self):
        for title in BOOKS:
            if title != "红楼梦":
                self.assertEqual(query(title, 4, "王熙凤"), MISS)

    def test_ambiguous_term(self):
        book = copy.deepcopy(BOOKS["红楼梦"])
        for row in book["chapters"][0]["records"][:2]:
            row["aliases"].append("同名")
        self.assertEqual(lookup(book, 1, "同名"), AMBIGUOUS)
        self.assertEqual(query("红楼梦", 3, "嫂子"), MISS)

    def test_chapter_boundaries(self):
        for n in (0, -1, 5, 1.5, True, "2"):
            with self.assertRaises(ValueError):
                visible(BOOKS["红楼梦"], n)

    def test_corrupt_chapter_order(self):
        book = copy.deepcopy(BOOKS["西游记"])
        book["chapters"][1]["number"] = 4
        with self.assertRaises(ValueError):
            visible(book, 2)


class Distribution(unittest.TestCase):
    def test_metadata(self):
        doc = (SKILL / "SKILL.md").read_text(encoding="utf-8")
        front = doc.split("---", 2)[1]
        self.assertIn("name: " + SKILL.name + "\n", front)
        self.assertRegex(front, r"(?m)^description: .+")
        self.assertIn("$" + SKILL.name, (SKILL / "agents/openai.yaml").read_text(encoding="utf-8"))
        for name in re.findall(r"\]\(([^)]+)\)", doc):
            self.assertTrue((SKILL / name).is_file())

    def test_demo(self):
        self.assertEqual(build.READER.read_bytes(), build.render().encode("utf-8"))

    def test_install_in_isolation(self):
        with tempfile.TemporaryDirectory() as tmp:
            saved = build.DIST
            try:
                build.DIST = Path(tmp) / "dist"
                build.build()
            finally:
                build.DIST = saved
            with ZipFile(Path(tmp) / "dist/read-by-chapter.zip") as package:
                self.assertTrue(all(p.startswith("read-by-chapter/") for p in package.namelist()))
                self.assertIsNone(package.testzip())
                package.extractall(Path(tmp) / ".agents/skills")
            folder = Path(tmp) / ".agents/skills/read-by-chapter"
            self.assertTrue((folder / "SKILL.md").is_file())
            for args, expected in [
                (["2", "贾琏的妻子"], "贾琏的妻子"),
                (["--book", "水浒传", "4", "鲁提辖"], "鲁智深"),
                (["--book", "三国演义", "3", "奉先"], "吕布"),
                (["--book", "西游记", "1", "石猴"], "孙悟空"),
            ]:
                lines = subprocess.check_output([sys.executable, folder / "scripts/lookup.py", *args],
                                                cwd=tmp, text=True).splitlines()
                self.assertEqual(lines[0], expected)
            with ZipFile(Path(tmp) / "dist/four-classics-skill.zip") as source:
                self.assertIsNone(source.testzip())
                self.assertIn("four-classics-skill/examples/index.html", source.namelist())
                self.assertFalse(any("/.git/" in name or "__pycache__" in name for name in source.namelist()))


if __name__ == "__main__":
    unittest.main()

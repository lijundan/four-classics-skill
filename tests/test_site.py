import json
from pathlib import Path
import re
import subprocess
import sys
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "docs/data"


class SiteTests(unittest.TestCase):
    def test_catalog(self):
        before = (DATA / "catalog.json").read_bytes()
        subprocess.run([sys.executable, ROOT / "tools/index_books.py"], check=True)
        self.assertEqual(before, (DATA / "catalog.json").read_bytes())
        stats = [b["stats"] for b in json.loads(before).values()]
        self.assertEqual([sum(b[x] for b in stats) for x in
                          "han units events entities mentions pairs notes".split()],
                         [2227604,411,822,633,77444,13895,25])

    def test_boundaries(self):
        books = json.loads((DATA / "catalog.json").read_text(encoding="utf8"))
        for key, end in zip(("honglou","shuihu","sanguo","xiyou"),(120,70,120,100)):
            chapters = json.loads((DATA / (key + ".json")).read_text(encoding="utf8"))["chapters"]
            self.assertEqual([c["no"] for c in chapters],list(range(int(key!="shuihu"),end+1)))
            for c in chapters:
                self.assertTrue(c["p"])
                self.assertEqual(len(c["p"]),len(c["paras"]))
                unit = books[key]["units"][str(c["no"])]
                self.assertEqual(c["title"].split(),unit["events"])
                for note in unit["notes"]:
                    self.assertIn(note["quote"], c["p"][note["at"]])
                    self.assertEqual(3,len(note["edge"]))

    def test_skills(self):
        with ZipFile(ROOT / "docs/download/classics-skills.zip") as z:
            self.assertIsNone(z.testzip())
            skills = [path for path in z.namelist() if path.endswith("/SKILL.md")]
            self.assertEqual(len(skills),28)
            for path in skills:
                text = z.read(path).decode()
                self.assertEqual(text,(ROOT / path).read_text(encoding="utf8"))
                self.assertEqual(re.search(r"^name: (.+)$",text,re.M)[1],Path(path).parent.name)
                self.assertIn("description:",text)
                self.assertIn(str(Path(path).parent / "LICENSE"),z.namelist())

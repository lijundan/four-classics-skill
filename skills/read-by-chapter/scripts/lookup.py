"""Read a single edition at a chapter boundary, without network or model calls."""
import argparse
import json
from pathlib import Path
from urllib.parse import quote

BOOKS = Path(__file__).resolve().parents[1] / "assets" / "books"
MISS = "已读范围内的样本资料不足，暂时无法确认。"
AMBIGUOUS = "称呼有歧义，请提供已读段落。"


def load_books():
    books = {}
    for path in sorted(BOOKS.glob("*.json")):
        book = json.loads(path.read_text(encoding="utf-8"))
        if book["id"] != path.stem or book["title"] in books:
            raise ValueError(f"书名或编号重复、不一致：{path.name}")
        books[book["title"]] = book
    return books


def visible(book, through):
    chapters = book["chapters"]
    if type(through) is not int or not 1 <= through <= len(chapters):
        raise ValueError(f"《{book['title']}》样本仅支持第 1 至 {len(chapters)} 回。")
    cards = {}
    for number, chapter in enumerate(chapters[:through], 1):
        if chapter["number"] != number:
            raise ValueError("回目缺失或顺序错误，请检查底本。")
        for record in chapter["records"]:
            card = cards.setdefault(record["person"], {"terms": [], "facts": []})
            card["title"] = record["name"]
            for word in [record["name"], *record["aliases"]]:
                if word not in card["terms"]:
                    card["terms"].append(word)
            card["facts"].append({
                "chapter": number,
                "text": record["text"],
                "scene": record["scene"],
                "anchor": record["anchor"],
                "url": chapter["url"] + "#:~:text=" + quote(record["anchor"]),
            })
    return list(cards.values())


def lookup(book, through, term):
    hits = [card for card in visible(book, through) if term.strip() in card["terms"]]
    if not hits:
        return MISS
    if len(hits) > 1:
        return AMBIGUOUS
    card = hits[0]
    lines = [card["title"]]
    for fact in reversed(card["facts"]):
        lines.extend([f"第{fact['chapter']}回 · {fact['scene']}｜{fact['text']}",
                      f"原文定位词「{fact['anchor']}」 {fact['url']}"])
    return "\n".join(lines)


def main():
    books = load_books()
    parser = argparse.ArgumentParser(description="按读完的回目查询人物。省略书名时沿用旧版《红楼梦》。")
    parser.add_argument("--book", choices=list(books), default="红楼梦")
    parser.add_argument("--list", action="store_true", help="列出收录范围")
    parser.add_argument("chapter", nargs="?", type=int, help="已完整读完的回数")
    parser.add_argument("term", nargs="?", help="人名或完整称呼")
    args = parser.parse_args()
    if args.list:
        for title, book in books.items():
            print(f"{title} · 第 1 至 {len(book['chapters'])} 回选例")
        return
    if args.chapter is None or not (args.term or "").strip():
        parser.error("请给出已读回数和称呼。")
    try:
        print(lookup(books[args.book], args.chapter, args.term))
    except ValueError as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()

"use strict";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("#modal");
const repo = "https://github.com/lijundan/four-classics-skill";
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmt = (n) => n.toLocaleString("en-US"),
  num = (n) => (+n ? "第" + n + "回" : "楔子");
const keys = ["honglou", "shuihu", "sanguo", "xiyou"],
  ord = "壹贰叁肆";
let catalog,
  key,
  book,
  n,
  chapters,
  ch,
  unit,
  view,
  people,
  matcher,
  dictionary,
  revision = 0;
const cache = {},
  ephemeral = {};
function get(k, d) {
  try {
    return JSON.parse(localStorage.getItem("s4." + k)) ?? d;
  } catch {
    return ephemeral[k] ?? d;
  }
}
function set(k, v) {
  ephemeral[k] = v;
  try {
    localStorage.setItem("s4." + k, JSON.stringify(v));
  } catch {
    toast("本次更改仅保留到关闭页面");
  }
}
let saved = get("saved", []),
  size = get("font", 19),
  trad = false,
  timer;
function toast(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 2700);
}
function show(content) {
  modal.innerHTML =
    '<button class="close" data-act="close" aria-label="关闭">×</button>' +
    content;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function count() {
  $("#count").textContent = saved.length ? " " + saved.length : "";
}
function anchor(k, no, at) {
  return "#" + k + "/" + no + "/read" + (at == null ? "" : "/" + at);
}
function url(k, no, at) {
  return "https://lijundan.github.io/four-classics-skill/" + anchor(k, no, at);
}
async function data(path) {
  if (window.offlineBooks) return window.offlineBooks[path];
  const r = await fetch("data/" + path + ".json");
  if (!r.ok) throw Error("加载失败");
  return r.json();
}
function home() {
  const sum = (x) => fmt(keys.reduce((s, k) => s + catalog[k].stats[x], 0));
  return (
    '<div class="intro"><div><div class="kicker">共读文库　 /　 第一辑</div><h1>四大名著</h1></div><p>读原文，认人物，循着一段交情往回翻。<br>每一回都有白话导读，点人名可查同段出处。</p></div>' +
    '<section class="shelf">' +
    keys
      .map((k, i) => {
        const b = catalog[k],
          last = get(k, null),
          first = k === "shuihu" ? 0 : 1;
        return (
          '<div><a class="cover" href="' +
          anchor(k, last ?? first) +
          '" style="--pos:' +
          (i * 100) / 3 +
          '%"><i>' +
          ord[i] +
          "</i><div><h2>" +
          b.title +
          "</h2><span>" +
          (k === "shuihu"
            ? "七十回本 · 含楔子"
            : k === "xiyou"
              ? "一百回本"
              : "一百二十回本") +
          '　↗</span></div></a><div class="under"><a href="#' +
          k +
          "/" +
          b.start +
          '/map">' +
          b.theme +
          ' · 人物对读 ↗</a><a href="' +
          anchor(k, last ?? first) +
          '">' +
          (last === null ? "开卷" : "续读 " + num(last)) +
          " →</a></div></div>"
        );
      })
      .join("") +
    "</section>" +
    '<section class="metrics">' +
    [
      ["han", "正文汉字"],
      ["entities", "人物词组"],
      ["events", "回目线索"],
      ["pairs", "同段共现对"],
    ]
      .map(
        ([x, label]) =>
          '<a href="#about"><b>' + sum(x) + "</b>" + label + "</a>",
      )
      .join("") +
    "</section>" +
    '<div class="heading"><h2>从一句话读进去</h2><a href="#notes">全部精读 →</a></div><section class="picks">' +
    keys
      .map((k, i) => {
        let b = catalog[k],
          no = [3, 2, 50, 59][i],
          note = b.units[no].notes[[1, 0, 0, 0][i]];
        return (
          '<a href="' +
          anchor(k, no, "notes") +
          '"><small>' +
          b.title +
          "　·　" +
          num(no) +
          "</small><h3>「" +
          note.quote +
          "」</h3><p>" +
          note.why +
          "</p></a>"
        );
      })
      .join("") +
    "</section>"
  );
}
function notesPage() {
  return (
    "<h1>精读集</h1><p>这里会提到后文。初读时，可从书架进入，按回阅读。</p>" +
    keys
      .map(
        (k) =>
          "<h2>" +
          catalog[k].title +
          '</h2><div class="picks">' +
          Object.entries(catalog[k].units)
            .flatMap(([no, u]) =>
              u.notes.map(
                (x) =>
                  '<a href="' +
                  anchor(k, no, "notes") +
                  '"><small>' +
                  num(no) +
                  "　·　" +
                  x.who +
                  "</small><h3>" +
                  x.quote +
                  "</h3>" +
                  x.plain +
                  "</a>",
              ),
            )
            .join("") +
          "</div>",
      )
      .join("")
  );
}
function about() {
  return (
    '<article class="info"><h1>凡例</h1><h2>读到哪里，查到哪里</h2><p>人物簿、双人对读和检索以当前回末为界，算入整回。开卷、精读集、选回、直达链接、导读与摘抄可能提前透露情节。回目选择器只列数字，切换到更早一回将收起晚出的称谓。上次打开的回数和摘抄只存在本机浏览器。</p><h2>正文从哪里来</h2><p>据下列古典小说电子本逐回整理。原字版重排了段落与换行，简体版用 OpenCC 转换。可能保留底本缺字、异体和转写误差。《水浒传》止于第七十回，楔子单列。与把楔子编作第一回的百回本对读时，请认回目。</p>' +
    keys
      .map((k) => {
        let b = catalog[k];
        return (
          '<p><a href="https://www.gutenberg.org/ebooks/' +
          b.pg +
          '">《' +
          b.title +
          "》电子底本 ↗</a>　" +
          b.stats.units +
          " 单元　" +
          fmt(b.stats.han) +
          " 字</p>"
        );
      })
      .join("") +
    '<h2>如何理解数字</h2><p>字数只计原字版正文的汉字，不计回目和标点。每单元拆取两句回目，作为事件线索，可能含比喻、倒叙或跨回预告。白话是回目意译，另选 25 处原句细读，观点供讨论。</p><p>按书用词表最长匹配人名、绰号、称谓。同一组别名算一个索引项，不同书分开计。共现指同一段匹配到两组词，按书去重。段落长短、名单和同名会影响结果。比如宝玉也能指玉石，行者也可能另有所指。它们无法证明两人见过面。</p><h2>把读法带走</h2><p><a href="download/reader.zip">下载四书离线阅读器</a>　电脑上解压后双击 HTML 即可。</p><p><a href="download/classics-skills.zip">下载 27 份方法 Skill 与按回查表 Skill</a>　<a href="' +
    repo +
    '/blob/main/docs/methods.md">操作目录 ↗</a></p><p>网站无需安装。随包另附的按回查表示例用维基文库版本，各取前四回，和本页的整书索引分开。<a href="' +
    repo +
    '">源码、致谢与纠错 ↗</a></p><p>题图由 AI 绘制。导读、摘句和索引由 AI 辅助整理，尚未逐句校勘。用于正式引用时请核对纸本。</p></article>'
  );
}
function buildPeople() {
  const aliases = book.names
    .flatMap((g, i) => g.map((x) => [x, i]))
    .sort((a, b) => b[0].length - a[0].length);
  dictionary = new Map(aliases);
  matcher = new RegExp(aliases.map((a) => a[0]).join("|"), "gu");
  people = book.names.map((group, i) => ({
    i,
    group,
    words: new Set(),
    refs: [],
    by: new Map(),
    peers: new Map(),
  }));
  for (const c of chapters) {
    if (c.no > n) break;
    c.p.forEach((p, j) => {
      let ids = new Set();
      for (const [w] of p.matchAll(matcher)) {
        let i = dictionary.get(w);
        ids.add(i);
        people[i].words.add(w);
      }
      for (let i of ids) {
        const person = people[i];
        person.refs.push([c.no, j]);
        person.by.set(c.no, (person.by.get(c.no) || 0) + 1);
        for (let id of ids)
          if (id !== i) {
            if (!person.peers.has(id)) person.peers.set(id, []);
            person.peers.get(id).push([c.no, j]);
          }
      }
    });
  }
  people = people.map((p) => ({
    ...p,
    label: p.group.find((w) => p.words.has(w)),
  }));
}
function hi(p) {
  return esc(p).replace(
    matcher,
    (w) =>
      '<button class="name" data-person="' +
      dictionary.get(w) +
      '">' +
      w +
      "</button>",
  );
}
function opts(cur) {
  return chapters
    .map(
      (c) =>
        "<option " +
        (c.no === cur ? "selected" : "") +
        ' value="' +
        c.no +
        '">' +
        num(c.no) +
        "</option>",
    )
    .join("");
}
function reader() {
  const min = chapters[0].no,
    max = chapters.at(-1).no;
  const next = (step, label) =>
    n + step < min || n + step > max
      ? ""
      : '<a href="#' +
        key +
        "/" +
        (n + step) +
        "/" +
        view +
        '">' +
        label +
        "</a>";
  return (
    '<div class="heading bar"><div><a href="#home">书架</a> / <strong>' +
    book.title +
    '</strong>　<select aria-label="选择回目" id="chapter">' +
    opts(n) +
    "</select></div><div>" +
    next(-1, "← 上回") +
    "　" +
    next(1, "下回 →") +
    "</div></div>" +
    '<div class="tabs">' +
    [
      ["read", "原文与白话"],
      ["cast", "人物簿"],
      ["map", "事件线路"],
      ["find", "搜已读"],
    ]
      .map(
        ([v, t]) =>
          '<a class="' +
          (view === v ? "on" : "") +
          '" href="#' +
          key +
          "/" +
          n +
          "/" +
          v +
          '">' +
          t +
          "</a>",
      )
      .join("") +
    "</div>" +
    (view === "read"
      ? reading()
      : view === "cast"
        ? cast()
        : view === "map"
          ? routes()
          : search()) +
    '<div class="heading end">' +
    next(-1, "← 上回") +
    '<a href="#">返回书架</a>' +
    next(1, "下回 →") +
    "</div>"
  );
}
function reading() {
  return (
    '<article class="page"><div class="kicker">' +
    book.title +
    "　 /　" +
    num(n) +
    "</div><h1>" +
    unit.events.map((x) => "<span>" + esc(x) + "</span>").join(" ") +
    '</h1><section class="guide"><b>白话回目</b>' +
    unit.summary +
    "<br><b>带着问题读</b>" +
    unit.question +
    "</section>" +
    (unit.notes.length
      ? '<section id="notes">' +
        unit.notes.map(noteBlock).join("") +
        "</section>"
      : "") +
    '<div class="heading controls"><div><button data-act="trad">' +
    (trad ? "切换简体" : "看原字") +
    '</button>　<button data-act="less">字−</button>　<button data-act="more">字＋</button></div><button data-act="quiz">猜回目 ↗</button></div><small>简体点人名看卡片，点段号摘抄。段号为本站自编。</small><section id="text" style="font-size:' +
    size +
    'px">' +
    ch.p
      .map(
        (p, j) =>
          '<div class="passage" id="p' +
          j +
          '"><button data-save="' +
          j +
          '" aria-label="摘抄第' +
          (j + 1) +
          '段">' +
          (j + 1) +
          "</button><p>" +
          (trad ? esc(ch.paras[j]) : hi(p)) +
          "</p></div>",
      )
      .join("") +
    "</section></article>"
  );
}
function noteBlock(x) {
  return (
    '<section class="note"><small>细读　/　' +
    x.edge.join(" · ") +
    "</small><h3>「" +
    x.quote +
    "」</h3><p>" +
    x.plain +
    "</p><p>" +
    x.why +
    '</p><button class="link" data-jump="' +
    x.at +
    '">读第 ' +
    (x.at + 1) +
    " 段 ↘</button></section>"
  );
}
function eligible() {
  return people
    .filter((p) => p.label)
    .sort((a, b) => b.refs.length - a.refs.length);
}
function cast() {
  return (
    "<h2>人物簿</h2><p>截至" +
    num(n) +
    '，按命中段数排列。点名字看同段人物和出处。</p><input id="filter" type="search" placeholder="输入已读过的名字或称呼" aria-label="筛选人名"><section id="list" class="list">' +
    cards("") +
    "</section>"
  );
}
function cards(q) {
  return (
    eligible()
      .filter((p) => [...p.words].some((w) => w.includes(q)))
      .map(
        (p) =>
          '<button data-person="' +
          p.i +
          '"><strong>' +
          p.label +
          "</strong><small>" +
          p.by.size +
          " 回 · " +
          p.refs.length +
          " 段</small><span>" +
          [...p.words]
            .filter((x) => x !== p.label)
            .slice(0, 4)
            .join("　") +
          "</span></button>",
      )
      .join("") || "没有匹配的称谓，请换个词试试。"
  );
}
function ref(no, j) {
  return (
    '<button class="link" data-ref="' +
    no +
    "," +
    j +
    '">' +
    num(no) +
    " · 第" +
    (j + 1) +
    "段 ↗</button>"
  );
}
function portrait(i, partner) {
  const p = people[i];
  if (!p?.label) return;
  let peers = [...p.peers].sort((a, b) => b[1].length - a[1].length);
  let sel = partner ?? peers[0]?.[0],
    hits = p.peers.get(sel) || [];
  let notes = Object.entries(book.units)
    .filter(([no]) => +no <= n)
    .flatMap(([no, u]) =>
      u.notes.filter((x) => p.group.includes(x.who)).map((x) => ({ ...x, no })),
    );
  let intro =
    "<small>" +
    book.title +
    "　/　截至" +
    num(n) +
    "　·　人物小传</small><h2>" +
    p.label +
    "</h2><p>" +
    [...p.words].join("　") +
    "</p><p>本书词表首次命中于 " +
    ref(...p.refs[0]) +
    "，共见于 " +
    p.by.size +
    " 回 " +
    p.refs.length +
    " 段。</p>";
  let read = notes.length
    ? notes
        .slice()
        .reverse()
        .map(
          (x) =>
            '<div class="mini"><small>' +
            x.edge.join(" · ") +
            "</small><p>" +
            x.why +
            "</p>" +
            ref(x.no, x.at) +
            "</div>",
        )
        .join("")
    : '<div class="mini">这一人物暂无性格批注。点开原段，看他做了什么、旁人又怎样评价他。</div>';
  let top = peers.slice(0, 6);
  const network = top.length
    ? '<div class="net"><svg viewBox="0 0 320 200" preserveAspectRatio="none">' +
      top
        .map(
          (_, j) =>
            '<line x1="160" y1="100" x2="' +
            [56, 264, 56, 264, 56, 264][j] +
            '" y2="' +
            [28, 28, 100, 100, 172, 172][j] +
            '"/>',
        )
        .join("") +
      "</svg><b>" +
      p.label +
      "</b>" +
      top
        .map(
          ([id, rs], j) =>
            '<button style="left:' +
            (j % 2 ? 82.5 : 17.5) +
            "%;top:" +
            [14, 14, 50, 50, 86, 86][j] +
            '%" data-peer="' +
            i +
            "," +
            id +
            '" class="' +
            (id === sel ? "on" : "") +
            '">' +
            people[id].label +
            " · " +
            rs.length +
            "</button>",
        )
        .join("") +
      "</div>"
    : "";
  show(
    intro +
      read +
      "<h3>同段关系网</h3><small>线旁数字为共现段数，含转述与误匹配。点名字换人。</small>" +
      network +
      (hits.length
        ? "<h3>" +
          p.label +
          " × " +
          people[sel].label +
          "</h3>" +
          hits
            .slice(0, 8)
            .map((r) => ref(...r))
            .join("　") +
          '<p><button class="link" data-map="' +
          i +
          "," +
          sel +
          '">对读两人的全部回目 →</button></p>'
        : "<p>尚无同段人物。</p>") +
      '<button class="solid" data-act="card">保存人物卡</button>',
  );
  $("#modal [data-act=card]").onclick = () => downloadCard(p, notes, peers);
}
function downloadCard(p, notes, peers) {
  let cv = document.createElement("canvas");
  cv.width = 1000;
  cv.height = 1260;
  let c = cv.getContext("2d");
  c.fillStyle = "#f8f3e6";
  c.fillRect(0, 0, 1000, 1260);
  c.strokeStyle = "#a68c66";
  c.lineWidth = 2;
  c.strokeRect(35, 35, 930, 1190);
  function put(text, y, px, color = "#243733") {
    c.font = px + 'px "Songti SC",serif';
    c.fillStyle = color;
    let line = "";
    for (let a of text) {
      if (c.measureText(line + a).width > 818) {
        c.fillText(line, 90, y);
        line = "";
        y += px * 1.55;
      }
      line += a;
    }
    c.fillText(line, 90, y);
  }
  put(
    "纸 上 山 河    /    " + book.title + "    ·    读至" + num(n),
    125,
    33,
    "#963b27",
  );
  put(p.label, 274, 92);
  put([...p.words].slice(0, 5).join("  "), 360, 36);
  put("词表命中  " + p.by.size + " 回  ·  " + p.refs.length + " 段", 436, 31);
  let x = notes.at(-1);
  put(
    x
      ? "「" + x.quote + "」"
      : "初见  /  " + num(p.refs[0][0]) + "第" + (p.refs[0][1] + 1) + "段",
    562,
    40,
    "#963b27",
  );
  put(
    x
      ? x.why
      : chapters
          .find((d) => d.no === p.refs[0][0])
          .p[p.refs[0][1]].slice(0, 60) + "…",
    700,
    37,
  );
  put(
    "同段常见  /  " +
      (peers
        .slice(0, 4)
        .map(([i]) => people[i].label)
        .join("　") || "暂无"),
    970,
    31,
  );
  put(
    "同段不代表交情   ·   " +
      (x ? "细读出处 " + num(x.no) + "第" + (x.at + 1) + "段" : "仅作原文索引"),
    1090,
    29,
  );
  put("lijundan.github.io/four-classics-skill/", 1160, 26);
  let a = document.createElement("a");
  a.href = cv.toDataURL();
  a.download = book.title + "-" + p.label + ".png";
  a.click();
}
function thread() {
  let [title, all] = book.thread,
    stops = all.filter(([no]) => no <= n);
  if (!stops.length) return "";
  return (
    '<section class="thread"><small>精读图谱　/　' +
    book.theme +
    "</small><h3>" +
    (stops.length === all.length ? title : "读至" + num(n) + "的故事节点") +
    "</h3><div>" +
    stops
      .map(
        ([no, j, , label, edge]) =>
          (edge ? "<span>" + edge + " ↓</span>" : "") +
          '<button data-ref="' +
          no +
          "," +
          j +
          '">' +
          label +
          "　" +
          num(no) +
          " ↗</button>",
      )
      .join("") +
    "</div></section>"
  );
}
function routes() {
  const ps = eligible(),
    defaults = book.focus.map((x) => dictionary.get(x));
  let a = ps.find((p) => p.i === defaults[0]) || ps[0],
    b =
      ps.find((p) => p.i === defaults[1] && p !== a) || ps.find((p) => p !== a);
  if (!a || !b)
    return "<p>读到这一回，人物词组还不够两组。可以继续往下读。</p>";
  const options = (i) =>
    ps
      .map(
        (p) =>
          '<option value="' +
          p.i +
          '" ' +
          (i === p.i ? "selected" : "") +
          ">" +
          p.label +
          "</option>",
      )
      .join("");
  return (
    thread() +
    "<h2>两个人，一条故事线</h2><p>读至" +
    num(n) +
    '。两列圆点表示该回正文提及。横线连接同段出现的两人，点站名查出处。</p><div class="heading split"><div><select aria-label="甲线人物" id="a">' +
    options(a.i) +
    '</select> × <select aria-label="乙线人物" id="b">' +
    options(b.i) +
    '</select></div><label><input type="checkbox" id="both"> 只看同段</label></div><div id="lines"></div>'
  );
}
function lines() {
  const a = people[$("#a").value],
    b = people[$("#b").value];
  if (a === b) {
    $("#lines").innerHTML = "请选两位不同的人物。";
    return;
  }
  let hits = a.peers.get(b.i) || [],
    rows = chapters.filter(
      (c) => c.no <= n && (a.by.has(c.no) || b.by.has(c.no)),
    );
  const both = $("#both").checked;
  $("#lines").innerHTML =
    '<div class="station legend"><b>' +
    a.label +
    "</b><b>" +
    b.label +
    "</b><div>共现 " +
    new Set(hits.map((h) => h[0])).size +
    " 回 · " +
    hits.length +
    " 段</div></div>" +
    rows
      .map((c) => {
        const hs = hits.filter((h) => h[0] === c.no);
        if (both && !hs.length) return "";
        const u = book.units[c.no],
          refA = a.refs.find((r) => r[0] === c.no),
          refB = b.refs.find((r) => r[0] === c.no);
        return (
          '<div class="station ' +
          (hs.length ? "join" : "") +
          '"><i>' +
          (refA ? "●" : "") +
          "</i><i>" +
          (refB ? "●" : "") +
          '</i><div><button data-ref="' +
          (hs[0] || refA || refB).join(",") +
          '"><small>' +
          num(c.no) +
          "　" +
          (hs.length ? "同段 " + hs.length + " 处" : "") +
          "</small><strong>" +
          u.events.map(esc).join("　") +
          "</strong>" +
          u.summary +
          "</button><details><summary>本站证据</summary>" +
          (hs.length
            ? hs.map((r) => ref(...r)).join("　")
            : [refA, refB]
                .filter(Boolean)
                .map((r) => ref(...r))
                .join("　")) +
          "<p>" +
          u.question +
          "</p></details></div></div>"
        );
      })
      .join("") +
    (both && !hits.length ? "<p>没有找到两组称谓同段出现的地方。</p>" : "");
}
function excerpt(no, j) {
  const c = chapters.find((x) => x.no === no);
  show(
    "<small>" +
      book.title +
      " / " +
      num(no) +
      " · 第" +
      (j + 1) +
      "段</small><h3>" +
      esc(c.title) +
      '</h3><p class="sample">' +
      hi(c.p[j]) +
      '</p><button class="solid" data-save="' +
      j +
      '" data-no="' +
      no +
      '">摘抄本段</button>　<a class="link" href="' +
      anchor(key, no, j) +
      '">回到原文 →</a>',
  );
}
function search() {
  return (
    "<h2>查一句原文</h2><p>检索简体正文和回目，范围到" +
    num(n) +
    '结束。每次先列前 100 段。</p><form id="search"><input type="search" placeholder="输入人名或原文" required aria-label="检索已读正文"><button class="solid">查找</button></form><div id="results"></div>'
  );
}
function find(q) {
  if (!q) return;
  let total = 0,
    html = "";
  for (let c of chapters.filter((c) => c.no <= n)) {
    if (c.title.includes(q))
      html +=
        '<p><a href="' +
        anchor(key, c.no) +
        '">' +
        num(c.no) +
        "　" +
        esc(c.title) +
        "</a></p>";
    c.p.forEach((p, j) => {
      let i = p.indexOf(q);
      if (i < 0 || ++total > 100) return;
      html +=
        '<button class="result" data-ref="' +
        c.no +
        "," +
        j +
        '"><small>' +
        num(c.no) +
        " · 第" +
        (j + 1) +
        "段</small><br>" +
        esc(p.slice(Math.max(0, i - 28), i)) +
        "<mark>" +
        esc(q) +
        "</mark>" +
        esc(p.slice(i + q.length, i + q.length + 45)) +
        "</button>";
    });
  }
  $("#results").innerHTML = "<p>正文命中 " + total + " 段</p>" + html;
}
function save(no, j) {
  let id = [key, no, j].join("/");
  if (saved.some((s) => s.id === id)) {
    toast("已经摘抄过这一段");
    return;
  }
  const c = chapters.find((c) => c.no === no);
  saved.unshift({ id, k: key, no, j, p: c.p[j], title: c.title });
  set("saved", saved);
  count();
  toast("已存入本机摘抄");
}
function collection() {
  return (
    "<h1>我的摘抄</h1><p>仅保存在当前浏览器。清理网站数据前，请先导出。</p>" +
    (saved.length
      ? '<button class="solid" data-act="export">导出 Markdown</button>'
      : "<p>读原文时点左侧段号，就能把原句和出处一起存到这里。</p>") +
    saved
      .map(
        (s, i) =>
          '<section class="note"><a class="link" href="' +
          anchor(s.k, s.no, s.j) +
          '">《' +
          catalog[s.k].title +
          "》" +
          num(s.no) +
          " · 第" +
          (s.j + 1) +
          "段 ↗</a><p>" +
          esc(s.p) +
          '</p><button data-remove="' +
          i +
          '">移出摘抄</button></section>',
      )
      .join("")
  );
}
function jump(j) {
  let el = $("#p" + j);
  if (!el) return;
  document
    .querySelectorAll(".selected")
    .forEach((e) => e.classList.remove("selected"));
  el.classList.add("selected");
  el.scrollIntoView({ block: "start" });
}
async function render() {
  let rev = ++revision;
  modal.close();
  count();
  toast("");
  const [k, cn, v, target] = location.hash.slice(1).split("/");
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle("active", a.hash === "#" + (k || "home")),
    );
  document.title = "纸上山河 · 四大名著共读";
  if (!keys.includes(k)) {
    key = null;
    app.innerHTML =
      k === "about"
        ? about()
        : k === "saved"
          ? collection()
          : k === "notes"
            ? notesPage()
            : home();
    window.scrollTo(0, 0);
    return;
  }
  try {
    if (!cache[k]) {
      app.innerHTML = "<p>正在展开《" + catalog[k].title + "》…</p>";
      cache[k] = await data(k);
    }
    if (rev !== revision) return;
    key = k;
    book = catalog[k];
    chapters = cache[k].chapters;
    ch = chapters.find((c) => c.no === Number(cn)) || chapters[0];
    n = ch.no;
    unit = book.units[n];
    view = ["cast", "find", "map"].includes(v) ? v : "read";
    document.title = book.title + " · " + num(n) + " | 纸上山河";
    set(key, n);
    buildPeople();
    app.innerHTML = reader();
    $("#chapter").onchange = (e) =>
      (location.hash = key + "/" + e.target.value + "/" + view);
    if (view === "map") {
      if (/^\d+,\d+$/.test(target || "")) {
        let [x, y] = target.split(",");
        if (people[x]?.label && people[y]?.label) {
          $("#a").value = x;
          $("#b").value = y;
        }
      }
      for (const s of ["#a", "#b", "#both"]) $(s).onchange = lines;
      lines();
    }
    if (view === "cast")
      $("#filter").oninput = (e) =>
        ($("#list").innerHTML = cards(e.target.value.trim()));
    if (view === "find")
      $("#search").onsubmit = (e) => {
        e.preventDefault();
        find($("#search input").value.trim());
      };
    window.scrollTo(0, 0);
    if (target === "notes") $("#notes")?.scrollIntoView();
    else if (view === "read" && /^\d+$/.test(target)) jump(+target);
  } catch (err) {
    console.error(err);
    app.innerHTML =
      '<p>未能打开书卷。请刷新页面重试，或先<a href="#home">回书架</a>。</p>';
  }
}
document.addEventListener("click", (e) => {
  let el = e.target.closest("button,a");
  if (!el) return;
  let d = el.dataset;
  if (el.tagName === "A" && modal.open) modal.close();
  if (
    el.tagName === "A" &&
    el.hash === location.hash &&
    el.hash.startsWith("#") &&
    !el.host?.includes("github.com")
  ) {
    if (/^\d+$/.test(el.hash.split("/")[3])) jump(+el.hash.split("/")[3]);
    else window.scrollTo(0, 0);
  }
  if (d.person != null) portrait(+d.person);
  if (d.peer) {
    portrait(...d.peer.split(",").map(Number));
    modal.querySelector(".net")?.scrollIntoView({ block: "center" });
  }
  if (d.ref) excerpt(...d.ref.split(",").map(Number));
  if (d.map) {
    modal.close();
    location.hash = key + "/" + n + "/map/" + d.map;
  }
  if (d.jump != null) jump(+d.jump);
  if (d.save != null) save(+(d.no ?? n), +d.save);
  if (d.remove != null) {
    saved.splice(+d.remove, 1);
    set("saved", saved);
    app.innerHTML = collection();
    count();
  }
  switch (d.act) {
    case "close":
      modal.close();
      break;
    case "trad":
      trad = !trad;
      app.innerHTML = reader();
      $("#chapter").onchange = (e) =>
        (location.hash = key + "/" + e.target.value + "/" + view);
      break;
    case "more":
    case "less":
      size = Math.max(15, Math.min(29, size + (d.act === "more" ? 2 : -2)));
      set("font", size);
      $("#text").style.fontSize = size + "px";
      break;
    case "quiz": {
      let sample = chapters.filter((c) => c.no <= n),
        q = sample[Math.floor(Math.random() * sample.length)];
      show(
        "<small>合卷自测 · 已读范围</small><h2>还记得是哪一回吗？</h2><p>" +
          book.units[q.no].summary +
          "</p><details><summary>揭晓回目与思考题</summary><h3>" +
          num(q.no) +
          "　" +
          esc(q.title) +
          "</h3><p>" +
          book.units[q.no].question +
          '</p><a class="link" href="' +
          anchor(key, q.no) +
          '">回去读一遍 →</a></details><br><button class="solid" data-act="quiz">再抽一题</button>',
      );
      break;
    }
    case "export": {
      const content = saved
        .map(
          (s) =>
            "## 《" +
            catalog[s.k].title +
            "》" +
            num(s.no) +
            " " +
            s.title +
            "\n\n" +
            s.p +
            "\n\n[本站第" +
            (s.j + 1) +
            "段](" +
            url(s.k, s.no, s.j) +
            ")",
        )
        .join("\n\n");
      let a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([content], { type: "text/markdown;charset=utf-8" }),
      );
      a.download = "纸上山河-摘抄.md";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      break;
    }
  }
});
modal.onclick = (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
    modal.close();
};
data("catalog")
  .then((c) => {
    catalog = c;
    window.onhashchange = render;
    render();
  })
  .catch(
    () =>
      (app.innerHTML =
        "<p>书目未载入。请用网站地址访问，或在仓库根目录运行 python3 -m http.server --directory docs</p>"),
  );

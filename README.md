# 纸上山河 · 四大名著共读

[打开在线书架](https://lijundan.github.io/four-classics-skill/) · [离线版，解压双击 HTML](https://lijundan.github.io/four-classics-skill/download/reader.zip) · [下载技能包](docs/download/classics-skills.zip?raw=1) · [9 阶段与 27 个方法](docs/methods.md) · [底本与数据字典](docs/editions.md)

鲁达那么急的一个人，为什么肯坐在客店等两个时辰？去[第二回](https://lijundan.github.io/four-classics-skill/#shuihu/2/read/14)看这一段。本站把四部小说的指定电子本全部按回、段和回目上下句编成索引，每回都有白话导读和一个问题。原文可切换原字与简体。网站无广告、登录或模型调用。书架插画由 AI 绘制。

| 书目 | 正文汉字 | 人物词组 | 回目线索 | 不重复的同段共现对 | 试读 |
|---|---:|---:|---:|---:|---|
| 红楼梦 · 120 回 | 722,113 | 133 | 240 | 2,583 | [一声凤辣子](https://lijundan.github.io/four-classics-skill/#honglou/3/read/8) |
| 水浒传 · 70 回及楔子 | 435,947 | 174 | 142 | 6,672 | [两次等人](https://lijundan.github.io/four-classics-skill/#shuihu/8/map) |
| 三国演义 · 120 回 | 482,582 | 221 | 240 | 3,910 | [关羽与曹操](https://lijundan.github.io/four-classics-skill/#sanguo/50/map) |
| 西游记 · 100 回 | 586,962 | 105 | 200 | 730 | [铁扇公主为什么不认亲](https://lijundan.github.io/four-classics-skill/#xiyou/59/map) |
| 合计 · 411 单元 | 2,227,604 | 633 | 822 | 13,895 | [25 则精读](https://lijundan.github.io/four-classics-skill/#notes) |

数字按本站底本和规则生成。回目含预告或隐喻，同段可能只是转述。按人物别名检索会有同名、漏识和误判。白话覆盖回目和精选句，未做逐句全译。导读及性格解读由 AI 辅助整理，尚未逐条人工审校。发现问题请带书名、回目、段号和原句提 issue。

## 三种用法

1. **读书。** 点封面，选回数。在简体正文点人名看卡片和同段关系网，可保存 PNG。点段号摘抄，在「摘抄」导出附出处的 Markdown。浏览器只在本地记住回数和摘抄。
2. **备课或写稿。** 选「事件线路」，在精读图谱点节点看证据。下方选两个人，勾「只看同段」看交集。取消勾选可比较各自的行踪。线路是回次顺序，点列表示提及。默认范围截至当回末。摘抄、直达链接、精读集、导读和回目可能涉及后文。
3. **配合 AI。** 解压 [技能包](https://lijundan.github.io/four-classics-skill/download/classics-skills.zip)，选取 skills 下所需的完整目录，复制到项目的 `.agents/skills/` 或个人的 `~/.agents/skills/`。开新会话，粘贴摘抄后输入“用 $classics-counter 检查鲁达只是个急性子的说法，给出一处反例和出处”。各方法是独立的 Agent Skills 操作说明，需宿主执行并提供选段。无须全装。包内另附下文的查表示例。仅使用网站无须安装。

## 本地运行

电脑可直接打开解压后的纸上山河.html。若需从源码启动，在仓库目录用 Python 3.10+ 运行 `python3 -m http.server 8000 --directory docs --bind 127.0.0.1`，浏览器访问 http://127.0.0.1:8000/ 。静态站点在 docs/，可直接用 GitHub Pages 部署。请勿用 file:// 打开依赖 JSON 的网站。

## 独立的按回伴读样例

以下是保留的 **read-by-chapter 0.2.0**。它使用维基文库，各选前四回，共 38 个人物、52 条记录，支持按当时已知身份查人。《水浒传》采用百回本。网站的人物词表覆盖更广，这个样例则精细区分姓名揭晓前后。

## 查表示例的第一题


下载本项目后，用浏览器打开 [examples/index.html](examples/index.html)。选《红楼梦》，进度设为第二回，输入“贾琏的妻子”。再选第三回，重新输入同一个称呼。观察人物卡标题发生了什么变化。切换进度会清空搜索框，避免回退时留下后文人名。

| 书 | 选例人物 | 记录 | 可以试的查询 |
|---|---:|---:|---|
| 红楼梦 | 16 | 24 | 第二回、第三回分别查“贾琏的妻子” |
| 水浒传（百回本） | 8 | 10 | 第三回、第四回分别查“鲁提辖” |
| 三国演义 | 8 | 10 | 第三回查“奉先” |
| 西游记 | 6 | 8 | 第一回、第四回分别查“美猴王” |

每部只收录选例。进度按完整读完的回目计算。正在读第三回就先选第二回。当前版本没有段落级防剧透，数据文件、测试及站外导航可能含后文信息。

## 安装 Skill

从完整仓库取出 [skills/read-by-chapter](skills/read-by-chapter)，或者解压单独的 read-by-chapter.zip。两种方式都保留整个 read-by-chapter 文件夹，入口是里面的 SKILL.md。

- 个人使用，将目录放在 `~/.agents/skills/read-by-chapter/`。
- 项目使用，将目录放在目标项目的 `.agents/skills/read-by-chapter/`。
- 已有同名版本时请先比较并备份。新会话里输入 `$read-by-chapter` 试用。加载位置见 [Codex 官方文档](https://developers.openai.com/codex/skills/)。

在完整仓库根目录，macOS 或 Linux 用户可运行下面的安装命令。它只在目标目录不存在时复制。

```sh
mkdir -p "$HOME/.agents/skills"
if [ ! -e "$HOME/.agents/skills/read-by-chapter" ]; then
  cp -R skills/read-by-chapter "$HOME/.agents/skills/"
else
  echo "已有同名目录，已保留。"
fi
```

试着问：“用 $read-by-chapter。我读完了《水浒传》第三回，鲁提辖是谁？只告诉我已经读到的内容，附出处。”

## 直接跑脚本

使用 Python 3.10 及以上版本的标准库。在仓库根目录执行：

```sh
python3 skills/read-by-chapter/scripts/lookup.py --list
python3 skills/read-by-chapter/scripts/lookup.py --book 红楼梦 2 贾琏的妻子
python3 skills/read-by-chapter/scripts/lookup.py --book 水浒传 3 鲁提辖
python3 skills/read-by-chapter/scripts/lookup.py --book 三国演义 3 奉先
python3 skills/read-by-chapter/scripts/lookup.py --book 西游记 1 美猴王
```

仅解压 Skill 时，在 read-by-chapter 目录运行，去掉命令路径中的 `skills/read-by-chapter/`。查表只支持已收录的完整称呼。旧版省略书名的命令仍查《红楼梦》。查不到不代表原文中没有这个人。

## 开发与打包

```sh
python3 -B tools/build.py
python3 -B -m unittest discover -s tests -v
```

构建会刷新可直接打开的 examples/index.html，生成 dist/read-by-chapter.zip 和 dist/four-classics-skill.zip。前者只装技能，后者包含整个项目源码、用例和示例页。构建脚本无需联网，检查脚本不执行外部模型。使用联网 AI 助手时，宿主可能处理对话内容。

- [项目结构与规范](docs/architecture.md) · [如何补充数据](CONTRIBUTING.md)
- [底本、限制和参考项目](skills/read-by-chapter/references/sources.md) · [MIT 许可](LICENSE)

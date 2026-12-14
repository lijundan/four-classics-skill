# 底本、整理和统计

网站仅使用下列电子本中的古典小说文本，另作章节编排、简体转换与导读。电子本页提供制作者及版本信息。原作、外部整理、开源软件和链接目标不受本仓库 MIT 许可管辖。MIT 适用于本项目原创程序和说明。

| 编号 | 电子本及来源 | 整理说明 |
|---|---|---|
| honglou | [紅樓夢 24264](https://www.gutenberg.org/ebooks/24264) | 120 回。合并第四十五回重复标题，拆出第 31、33、104、112 回粘在回目后的正文，清理两处回目分隔乱码。 |
| shuihu | [水滸傳 23863](https://www.gutenberg.org/ebooks/23863) | 楔子记 0，正文至第七十回，按底本保留卷尾文字。 |
| sanguo | [三國志演義 23950](https://www.gutenberg.org/ebooks/23950) | 120 回。沿用底本回目与异文，称谓服从小说叙述。 |
| xiyou | [西遊記 23962](https://www.gutenberg.org/ebooks/23962) | 100 回。第 47 回续行并入回目，疑缺字处未臆补。 |

## 从哪里开始修改

- docs/data/书号.json 保存来源编号 pg、处理前文件的 SHA-256 及 chapters。no 是回号。heading 和 paras 是重排的原字回目、段落。title 和 p 是简体回目、段落。电子本中的误字、标点和缺文可能保留。段号按本站切分，自 1 起，数组下标及深链从 0 起。
- tools/editions/书号.txt 每行一回，用全角竖线隔开回目意译和提问。names.txt 一行一书，空格区分人物组，斜线区分别名。notes.txt 是精读短句、译文、讨论和关系。threads.json 的有序节点保存回、段下标、锚点、标签、与前站的联系。四条精读图谱有编辑选取的依据与解读，普通双线图只计算提及。
- docs/data/catalog.json 是可重建的目录。units 以回为键，events 为两句回目，notes 为精选批注，edge 三元组顺序为甲、乙、关系。每回两句是检索入口，未对全书进行语义事件消歧。共 411 条白话导读、25 则摘句细读。
- 统计用原字正文汉字，不计标题、标点和空白，具体 Unicode 区间见 tools/index_books.py。分书最长词优先、从左到右非重叠匹配简体正文，按词组累计 77,444 次命中。一个组只计一个人物索引项，同段出现的各组两两无向组合，书内去重。长段中的名单会产生大量组合。人名和器物同形、代词缺失、称号共用都会影响结果。
- 进度控制是阅读辅助，公开文件含全本。先前出现过的别称可能指向同组不同身份，选回之前的称谓合并也可能泄露情节。不得把整份数据当作无剧透提示词。

## 重建

仓库附有切分结果。日常编辑只需运行以下命令。

```sh
python3 tools/index_books.py
python3 tools/build.py
python3 -m unittest discover -s tests -v
```

如需重新切分，另在虚拟环境安装 opencc-python-reimplemented==0.1.7。下载上述电子本的 UTF-8 文本，按 book24264.txt 等命名到同一临时目录。原始网址格式为 https://www.gutenberg.org/cache/epub/24264/pg24264.txt 。先核对仓库里的哈希，再运行 `python3 tools/parse_books.py 临时目录`。网页更新后哈希可能改变，须复核回目、段号与精读定位。不要直接覆盖已审订的数据。

## 参考项目

设计参考 [史记知识库](https://github.com/baojie/shiji-kb) 的知识单元和方法拆分、[小说迷图谱](https://github.com/LucianaiB2004/novel-fan-graph) 的进度思路及[小说设定地图集](https://github.com/cxknotjj/chinese-novel-atlas) 的回查思路。未打包这些项目的代码、文本或图片。按回查表的独立底本见[样例说明](../skills/read-by-chapter/references/sources.md)。

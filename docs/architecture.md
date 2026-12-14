# 项目结构与发布规则

按 [Agent Skills 规范](https://agentskills.io/specification) 组织实际技能目录，使用 [Codex](https://developers.openai.com/codex/skills/) 的可选展示配置。skills/ 是仓库里的存放位置。宿主发现技能时使用自己的扫描目录。两者用途不同。

```text
four-classics-skill/
├── README.md                   使用、规模与限制
├── LICENSE                     原创代码和文档采用 MIT
├── CONTRIBUTING.md             数据贡献、校验和打包步骤
├── .github/workflows/check.yml 测试及构建，不自动发布
├── docs/                       Pages 阅读站、静态索引、技能包及说明
├── skills/classics-*/          27 个独立方法目录
├── examples/index.html         四书试读，构建产物
├── skills/read-by-chapter/     单独复制这个目录就能使用
│   ├── SKILL.md                必需入口，name 与目录名相同
│   ├── LICENSE                 单包保留许可
│   ├── agents/openai.yaml      Codex 名称、提示词、唤起策略
│   ├── scripts/lookup.py       离线按回查表
│   ├── assets/books/           四份按底本分隔的数据
│   └── references/             片段模式、数据来源与致谢
├── tests/                      进度、称谓、样本及打包回归
└── tools/                      试读页模板与构建脚本
```

## 必需项和本项目的选择

每个技能有独立目录，入口 SKILL.md 以 YAML 文件头给出 name 与 description。名称与目录名一致，采用小写英文字母和连字符。查表技能保留原型名称 read-by-chapter，版本写在元数据里。agents、scripts、assets、references 为按需使用的目录。仓库级说明、许可证、测试、CI 和 ZIP 是发布选择。

[全书网站](editions.md) 和[方法技能](methods.md)分别维护。全书网页按需加载单部小说，浏览器在选定范围内构建段落与人物的倒排索引，不需要后台。以下说明只适用于独立查表技能。

## 查表流程

书名选定底本 → 截取已读回目 → 在当前书内按稳定编号合并 → 增补已知称呼 → 查询完整词 → 输出事实及定位词。显示名采用当前最后一次确认的名字，不把新名字写回旧记录。相同称谓撞名时请求上下文，查无此人和进度不足提供一致提示。

只通过查表输出回答能减少剧透。原始 JSON 和 HTML 内含整套试读数据，进度限制只作用于普通查询界面。不要把源文件全量喂给模型。生成 HTML 使用各回快照，适合小样本。全本扩容前需改为按章加载增量，避免每回重复存储旧数据。

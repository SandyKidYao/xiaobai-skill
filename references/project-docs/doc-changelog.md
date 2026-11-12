# CHANGELOG 写法

「项目文档」([README.md](README.md))的细则之一。共同原则(读者表、去向表、写入前三问、正式与过程文档)在 README.md,这里只写 CHANGELOG 本身。

骨架见 `templates/changelog.md`。

- **格式**:[Keep a Changelog](https://keepachangelog.com/) + 语义化版本,分类为 Added / Changed / Deprecated / Removed / Fixed / Security,没有条目的分类不写。项目已经用 changesets、release-please 这类工具的,跟随工具,不另起一套。
- **未发布时**:顶部保留 `## [Unreleased]`。每个**用户能感知到的**改动合入时追加一条,写给用户看(改了什么、影响谁),不是 commit message。破坏性改动以 `**BREAKING**` 开头,附迁移方法。
- **不记**:重构、CI、测试、文档错字、非安全的依赖小升级。
- **发布前整理**:
  1. 合并重复条目,删掉内部条目,把同一功能的多次修补合成一条最终效果。
  2. 破坏性改动排在各分类最前。
  3. `## [Unreleased]` 改成 `## [x.y.z] - YYYY-MM-DD`,上面新开一个空的 `## [Unreleased]`。
  4. 版本号按内容定:有破坏性改动升主版本(0.x 阶段升次版本),有新功能升次版本,只有修复升修订号。和用户给的版本号不符时提一句。
  5. 更新文末的版本比较链接。
- **归档**:按大版本。主文件只留当前大版本和上一个大版本,更早的整段移到 `docs/changelog/<n>.x.md`,主文件末尾留一行链接。一直停在 0.x 的项目,在主文件超过约 500 行时把最旧的若干个次版本移到 `docs/changelog/0.x-early.md`。

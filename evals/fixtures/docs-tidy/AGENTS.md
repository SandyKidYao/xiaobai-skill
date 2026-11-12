# AGENTS.md

## 项目背景

md-toc 是我去年写博客时做的一个小工具。当时试过几个现成工具,要么依赖 Node,要么输出格式不对,所以自己写了一个。设计上坚持零依赖、只用正则,代码保持在 100 行以内。

## 文件说明

- md_toc.py:主程序,包含 HEADING 正则、slug()、toc()、main() 四部分
- test_md_toc.py:测试,目前有 test_basic、test_skips_code_blocks、test_depth 三个
- pyproject.toml:项目配置,当前版本 0.2.1
- README.md:说明文档
- CHANGELOG.md:更新记录

## 开发命令

- 安装:`pip install -e .`
- 测试:`pytest`

## 注意事项

- 不要引入任何第三方依赖,这是项目的核心原则。
- 锚点规则必须和 GitHub 一致,改 slug() 前先去 GitHub 上建一个测试仓库对比实际生成的锚点。
- 2025-03-02:修了代码块里的井号被当成标题的问题,原因是之前没有跟踪 ``` 的开闭状态。
- 2025-04-10:加 --depth 时一开始用了 argparse,后来觉得太重改回手动解析。
- 2025-05-21:有用户反馈中文标题的锚点不对,查下来是 \w 在 Python 3 里默认就支持 Unicode,其实没问题,是用户的渲染器问题。
- 发布流程:改 pyproject.toml 里的版本号 → 更新 CHANGELOG → 打 tag → `python -m build` → `twine upload dist/*`,PyPI 的 token 在 1Password 的 "md-toc pypi" 条目里。
- 正则 `^(#{1,6})\s+(.+?)\s*#*$` 的末尾 `#*` 是为了兼容闭合式标题,不要删。
- Windows 换行要用 newline="" 打开文件,否则 --in-place 会多出空行。

## 当前进度

- 重复标题去重:进行中
- --in-place:已完成
- Setext 标题:暂不支持

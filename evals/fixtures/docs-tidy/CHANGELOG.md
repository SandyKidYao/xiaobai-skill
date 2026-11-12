# Changelog

## Unreleased

- refactor: 把 slug 逻辑抽成函数
- 新增 --depth 参数的负数校验
- ci: 加了 GitHub Actions
- fix typo in README
- 新增 `--in-place`,直接把目录写回文件
- 修复 --in-place 在 Windows 换行下多出空行
- 修复 --in-place 在 Windows 换行下多出空行(第二次)
- bump pytest 7.4 -> 8.1
- 重复标题的锚点现在会加 -1、-2 后缀,和 GitHub 一致(之前生成的链接会变)

## 0.2.1

- 修复代码块里的井号被当成标题

## 0.2.0

- 新增 --depth

## 0.1.0

- 第一版

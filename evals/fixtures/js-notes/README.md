# js-notes

命令行记事本。`node src/cli.js add "买牛奶"`、`node src/cli.js find 牛奶`、`node src/cli.js list`。

- `src/cli.js`:命令行入口,解析参数。
- `src/notes/`:记事的存储与搜索,`index.js` 统一导出。
- `src/format.js`:输出格式。

测试:`npm test`(Node 20+,无依赖)。

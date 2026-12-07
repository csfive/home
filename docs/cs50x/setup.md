# 搭建本地运行环境

不想一直在浏览器里用 `cs50.dev`，可以在 macOS 本地配一套相同的环境，也方便离线跑 `check50`。

## 工具链与依赖

```bash
# 1. 系统编译调试工具（clang、clangd、make、lldb、sqlite3）
xcode-select --install

# 2. C 依赖库、格式化工具与 Python 环境管理
brew install libcs50 clang-format uv

# 3. 按仓库的 .python-version、pyproject.toml、uv.lock 建出本地 .venv
uv sync

# 4. 独立安装 CS50 命令行三件套
uv tool install check50 --with cs50 --with flask-session --with pytz --with requests --with pip
uv tool install style50
uv tool install submit50
```

- `brew install libcs50` 会把头文件和动态库装到 `/opt/homebrew/include/cs50.h` 与 `/opt/homebrew/lib/libcs50.dylib`
- `uv sync` 建出项目 `.venv`，装齐 `cs50`、`flask`、`flask-session`、`requests` 和 `ruff`
- `check50` 后面的五个 `--with` 是给它的独立环境用的，不提前带上，本地测 Python 和 Flask 题目时会报缺包

## 编辑器配置

VS Code 按语言装对应扩展，写 C 时不要同时装微软的 `C/C++`（`ms-vscode.cpptools`），会和 `clangd` 冲突：

- `clangd` 和 `CodeLLDB`：C 补全、格式化与断点调试
- `Ruff`：Python 检查与格式化，读根目录 [`pyproject.toml`](https://github.com/csfive/CS50x/blob/main/pyproject.toml)
- `Prettier` 和 `djLint`：HTML / CSS / JS 与 Jinja 模板排版

和课程对齐的配置文件都在代码仓里：

- [`.clang-format`](https://github.com/csfive/CS50x/blob/main/.clang-format)：照 `style50` 里的 [`C.styleConfig`](https://github.com/cs50/style50/blob/main/style50/languages.py#L18) 配缩进和大括号
- [`.clangd`](https://github.com/csfive/CS50x/blob/main/.clangd)：补 `/opt/homebrew/include` 和 `-std=c23 -Wall -Wextra -Wshadow`，强制把 `.h` 当 C 头文件解析
- [`.vscode/settings.json`](https://github.com/csfive/CS50x/blob/main/.vscode/settings.json)：固定系统 `/usr/bin/clangd`，指定 `.venv` 解释器，把模板关联给 `djLint`
- [`.vscode/tasks.json`](https://github.com/csfive/CS50x/blob/main/.vscode/tasks.json) 与 [`.vscode/launch.json`](https://github.com/csfive/CS50x/blob/main/.vscode/launch.json)：给 `CodeLLDB` 提供编译和调试入口

## 本地和 `cs50.dev` 的差异

| 差异点     | `cs50.dev`（Linux）                                                         | macOS（Apple Silicon）                                           |
| ---------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 头文件与库 | 在默认路径 `/usr/include`、`/usr/lib`                                       | 在 `/opt/homebrew`，需要传编译参数或设环境变量                   |
| 标准系统库 | 需要链接 `-lcrypt -lm`                                                      | 已并入系统库，只链接 `-lcs50` 即可                               |
| 内存检查   | 后端跑 [`valgrind`](https://github.com/cs50/check50/blob/main/check50/c.py) | 没有 `valgrind`，本地改开 `-fsanitize=address,undefined`（ASan） |

`check50` 编译 C 时不会自己找 `/opt/homebrew`，靠环境变量注进去，写法见 [怎么写 Makefile](/cs50x/makefile)。先联网跑一次 `--local` 缓存题库，平时加 `--offline` 就能断网测；涉及 `valgrind` 的题，最后传云端跑一遍就行。

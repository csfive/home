# 怎么搭建本地运行环境

官方的 `cs50.dev` 打开浏览器就能写，但平时我还是更习惯在本地终端里写代码，顺便也能离线跑评测。这套 macOS 环境是我从 Week 1 的 C 一路用到 Week 9 的 Flask 慢慢配齐的，记下来方便以后换机器照着装。

## 工具链与依赖

先装好系统自带的编译调试工具，再用 Homebrew 装 `libcs50`、`clang-format` 和 `uv`，最后用 `uv` 把项目虚拟环境和 CS50 命令行三件套分别装起来：

```bash
# 1. 系统工具链（clang、clangd、make、lldb、sqlite3）
xcode-select --install

# 2. C 依赖库、格式化工具与 Python 环境管理器
brew install libcs50 clang-format uv

# 3. 按仓库的 .python-version、pyproject.toml、uv.lock 建出本地 .venv
uv sync

# 4. 隔离安装 CS50 三件套，不污染系统或项目 Python
uv tool install check50 --with cs50 --with flask-session --with pytz --with requests --with pip
uv tool install style50
uv tool install submit50
```

- `brew install libcs50`：把头文件和动态库装进 `/opt/homebrew/include/cs50.h` 与 `/opt/homebrew/lib/libcs50.dylib`
- `uv sync`：建好项目 `.venv`，装齐 `cs50`、`flask`、`flask-session`、`requests` 和 `ruff`
- `check50` 后面的五个 `--with`：`uv tool` 会给 `check50` 开独立环境，前五周测 C 看不出影响，到 Week 6 和 Week 9 本地离线测 Python / Flask 时，测试脚本会在它自己的环境里导入这些包并调用 `pip`，提前带上就不会缺依赖

## 编辑器与对齐配置

VS Code 里按语言装对应扩展就行，写 C 时注意不要再装微软官方的 `C/C++`（`ms-vscode.cpptools`），会和 `clangd` 冲突：

- `clangd` 与 `CodeLLDB`：负责 C 代码补全、保存格式化和图形化断点调试
- `Ruff`：负责 Python 检查与格式化，直接读根目录的 [`pyproject.toml`](https://github.com/csfive/CS50x/blob/main/pyproject.toml)
- `Prettier` 与 `djLint`：分别排版 HTML / CSS / JS 和 Flask 的 Jinja 模板

和课程风格对齐的配置文件我都放在代码仓里了：

- [`.clang-format`](https://github.com/csfive/CS50x/blob/main/.clang-format)：照搬 `style50` 源码里 [`C.styleConfig`](https://github.com/cs50/style50/blob/main/style50/languages.py#L18) 的缩进与大括号规则，保存代码时就顺手排齐
- [`.clangd`](https://github.com/csfive/CS50x/blob/main/.clangd)：补上 `/opt/homebrew/include` 和 `-std=c23 -Wall -Wextra -Wshadow`，并强制把 `.h` 当 C 头文件解析，避免误按 Objective-C++ 报错
- [`.vscode/settings.json`](https://github.com/csfive/CS50x/blob/main/.vscode/settings.json)：固定走系统 `/usr/bin/clangd`，把 Python 解释器指到 `${workspaceFolder}/.venv/bin/python`，并将 `**/templates/*.html` 关联为 `jinja-html` 交给 `djLint`
- [`.vscode/tasks.json`](https://github.com/csfive/CS50x/blob/main/.vscode/tasks.json) 与 [`.vscode/launch.json`](https://github.com/csfive/CS50x/blob/main/.vscode/launch.json)：给 `CodeLLDB` 提供编译和集成终端调试入口

## 本地与云端的差异

| 差异点         | `cs50.dev` 云端（Linux）                                                    | macOS 本地（Apple Silicon）                                              |
| -------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **头文件与库** | 位于默认路径 `/usr/include`、`/usr/lib`                                     | 位于 `/opt/homebrew`，需要传路径或靠环境变量注入                         |
| **标准系统库** | 需要链接 `-lcrypt -lm`                                                      | 已并入系统库，只链接 `-lcs50` 即可                                       |
| **内存检查**   | 后端跑 [`valgrind`](https://github.com/cs50/check50/blob/main/check50/c.py) | 没有 `valgrind`，本地改开 `-fsanitize=address,undefined`（ASan + UBSan） |

`check50` 编译 C 题目时默认只传 `clang -std=c11 -ggdb -lm -lcs50`，不会主动找 Homebrew 目录。另外，`check50` 和 `submit50` 只检查当前目录下的作业文件，外层按周建目录不影响评测。先联网跑一次 `--local` 把题库缓存在本机，平时加 `--offline` 就能断网秒测；遇到需要 `valgrind` 的内存题，最后再传云端跑一次就行。

整套环境变量注入和五种题型的运行方式都收进了根目录脚本，具体写法见 [怎么写 Makefile](/cs50x/makefile)。

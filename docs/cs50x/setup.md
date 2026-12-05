# 怎么搭建本地运行环境

脱离云端 `cs50.dev`，在 macOS 本地配齐编译、风格检查、离线评测和提交环境。

```svg-diagram
<svg viewBox="0 0 680 226" role="img" aria-label="macOS 本地 C 开发环境三层架构底座" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="16" width="648" height="54" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="36" y="48" font-size="13" font-weight="600" fill="var(--foreground)">编辑与补全</text>
  <line x1="142" y1="28" x2="142" y2="58" stroke="var(--border)" stroke-width="1.2" />
  <rect x="160" y="30" width="80" height="26" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="200" y="47" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--foreground)">VS Code</text>
  <rect x="252" y="30" width="76" height="26" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1" />
  <text x="290" y="47" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">clangd</text>
  <rect x="340" y="30" width="116" height="26" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="398" y="47" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">.clang-format</text>
  <rect x="468" y="30" width="78" height="26" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="507" y="47" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">.clangd</text>
  <rect x="558" y="30" width="88" height="26" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="602" y="47" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">CodeLLDB</text>

  <rect x="16" y="82" width="648" height="54" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="36" y="114" font-size="13" font-weight="600" fill="var(--foreground)">评测与提交</text>
  <line x1="142" y1="94" x2="142" y2="124" stroke="var(--border)" stroke-width="1.2" />
  <rect x="160" y="96" width="80" height="26" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="200" y="113" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">uv tool</text>
  <rect x="252" y="96" width="82" height="26" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="293" y="113" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--foreground)">style50</text>
  <rect x="346" y="96" width="146" height="26" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1" />
  <text x="419" y="113" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">check50 --offline</text>
  <rect x="504" y="96" width="90" height="26" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="549" y="113" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--foreground)">submit50</text>

  <rect x="16" y="148" width="648" height="62" rx="10" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.2" />
  <text x="36" y="184" font-size="13" font-weight="600" fill="var(--foreground)">macOS 底座</text>
  <line x1="142" y1="160" x2="142" y2="198" stroke="var(--border)" stroke-width="1.2" />
  <text x="160" y="173" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">Xcode CLT</text>
  <text x="248" y="173" font-size="11" fill="var(--muted-foreground)">clang · clangd · make · lldb · libc</text>
  <text x="160" y="195" font-size="11" font-family="var(--font-mono)" fill="var(--success)">/opt/homebrew</text>
  <text x="268" y="195" font-size="11" fill="var(--muted-foreground)">libcs50 (include / lib) · clang-format · uv</text>
</svg>
```

## 工具链与 libcs50

先装齐编译器、`uv` 和 CS50 命令行三件套，最后把 `libcs50` 从源码编进 `/opt/homebrew`：

```bash
# 1. 系统 C 工具链（clang、clangd、make、lldb）
xcode-select --install

# 2. 格式化工具与 Python CLI 管理工具
brew install clang-format uv

# 3. 隔离安装 CS50 三件套，不污染系统 Python
uv tool install check50
uv tool install style50
uv tool install submit50

# 4. 从源码安装 libcs50 到 /opt/homebrew
git clone https://github.com/csfive/libcs50.git || git clone https://github.com/cs50/libcs50.git
DESTDIR=/opt/homebrew make -C libcs50 install
```

装完后，头文件和动态库会落在 `/opt/homebrew/include/cs50.h` 与 `/opt/homebrew/lib/libcs50.dylib`。平时自己编译只需指定这两个目录就能找到 `<cs50.h>`。

## 编辑器与对齐配置

VS Code 里只保留两款扩展就能覆盖补全、格式化和断点调试，注意不要安装微软官方的 `C/C++`（`ms-vscode.cpptools`），否则会和 `clangd` 抢语言服务：

- `clangd`：负责代码补全、类型检查和保存自动格式化
- `CodeLLDB`：负责图形化断点调试和内存变量查看

对齐课程风格与编译选项的四份配置文件都已经收进代码仓根目录：

- [`.clang-format`](https://github.com/csfive/CS50x/blob/main/.clang-format)：照搬 `style50` 源码里 [`C.styleConfig`](https://github.com/cs50/style50/blob/main/style50/languages.py#L18) 的缩进与大括号规则，保存代码时就顺手排齐
- [`.clangd`](https://github.com/csfive/CS50x/blob/main/.clangd)：补上 `/opt/homebrew/include` 和 `-std=c23 -Wall -Wextra -Wshadow`，并强制把 `.h` 当 C 头文件解析，避免误按 Objective-C++ 报错
- [`.vscode/settings.json`](https://github.com/csfive/CS50x/blob/main/.vscode/settings.json)：固定调用系统 `/usr/bin/clangd`，开启后台索引和保存自动格式化，同时禁用头文件自动插入
- [`.vscode/tasks.json`](https://github.com/csfive/CS50x/blob/main/.vscode/tasks.json) 与 [`.vscode/launch.json`](https://github.com/csfive/CS50x/blob/main/.vscode/launch.json)：给 `CodeLLDB` 提供一键编译和集成终端调试入口

## 本地与云端的差异

| 差异点           | `cs50.dev` 云端（Linux）                                                    | macOS 本地（Apple Silicon）                                              |
| ---------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **头文件与库**   | 位于默认路径 `/usr/include`、`/usr/lib`                                     | 位于 `/opt/homebrew`，需要传路径或由 `Makefile` 注入                     |
| **标准系统库**   | 需要链接 `-lcrypt -lm`                                                      | 已并入系统库，只链接 `-lcs50` 即可                                       |
| **内存越界检查** | 后端跑 [`valgrind`](https://github.com/cs50/check50/blob/main/check50/c.py) | 没有 `valgrind`，本地改开 `-fsanitize=address,undefined`（ASan + UBSan） |

`check50` 源码里只传了简单的 `clang -std=c11 -ggdb -lm -lcs50`，不会自动找 Homebrew 目录。另外，`check50` 与 `submit50` 都只检查当前命令所在目录下的目标文件，外层按周建目录不影响评测。跑过一次 `--local` 把题库缓存在本地后，日常加 `--offline` 就能断网秒测；遇到带 `valgrind` 检查的题目再传云端跑一次就行。

完整的编译、参数透传和云端切换都封装在了根目录的脚本里，具体写法见 [怎么写 Makefile](/cs50x/makefile) 。

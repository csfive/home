# 怎么写 Makefile

对照 `cs50.dev` 的默认编译配置，用根目录的一份 `Makefile` 把编译、运行、检查和提交串起来。

```svg-diagram
<svg viewBox="0 0 680 232" role="img" aria-label="根目录 Makefile 命令行拆解与参数分发" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-mk-info" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
    <marker id="cs50-mk-success" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
    <marker id="cs50-mk-warn" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--warning)" />
    </marker>
  </defs>

  <rect x="16" y="16" width="648" height="46" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="40" y="44" font-size="13" font-family="var(--font-mono)" fill="var(--muted-foreground)">$</text>
  <text x="64" y="44" font-size="13" font-family="var(--font-mono)" fill="var(--foreground)">make</text>

  <rect x="128" y="26" width="52" height="26" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="154" y="44" text-anchor="middle" font-size="13" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">r</text>

  <rect x="296" y="26" width="88" height="26" rx="6" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="340" y="44" text-anchor="middle" font-size="13" font-weight="600" font-family="var(--font-mono)" fill="var(--success)">caesar</text>

  <rect x="498" y="26" width="128" height="26" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.2" />
  <text x="562" y="44" text-anchor="middle" font-size="12.5" font-weight="600" font-family="var(--font-mono)" fill="var(--warning)">13 / ARGS</text>

  <line x1="154" y1="52" x2="154" y2="88" stroke="var(--info)" stroke-width="1.5" marker-end="url(#cs50-mk-info)" />
  <line x1="340" y1="52" x2="340" y2="88" stroke="var(--success)" stroke-width="1.5" marker-end="url(#cs50-mk-success)" />
  <line x1="562" y1="52" x2="562" y2="88" stroke="var(--warning)" stroke-width="1.5" marker-end="url(#cs50-mk-warn)" />

  <rect x="16" y="90" width="204" height="74" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="118" y="116" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">动作分发 · ACTIONS</text>
  <text x="118" y="136" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">b · r · s · c · sub</text>
  <text x="118" y="154" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">编译 / 运行 / 风格 / 评测 / 提交</text>

  <rect x="238" y="90" width="204" height="74" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="340" y="116" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">定位源码 · NAME</text>
  <text x="340" y="136" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--success)">0*-*/caesar/*.c</text>
  <text x="340" y="154" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">自动映射 -less / -more 题库</text>

  <rect x="460" y="90" width="204" height="74" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="562" y="116" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">运行参数 · RUN_ARGS</text>
  <text x="562" y="136" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--warning)">wordlist 3..N + ARGS</text>
  <text x="562" y="154" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">注册伪目标并透传给 ./$(BIN)</text>

  <rect x="16" y="178" width="648" height="38" rx="8" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <text x="340" y="201" text-anchor="middle" font-size="11" fill="var(--muted-foreground)">全局注入 <tspan font-family="var(--font-mono)" fill="var(--foreground)">export C_INCLUDE_PATH · LIBRARY_PATH</tspan> → clang 与 check50 直接找到 libcs50</text>
</svg>
```

## 为什么 `cs50.dev` 不用写 `Makefile`

在云端写一个 `hello.c`，目录里什么配置都没有，直接敲 `make hello` 就能生成可执行文件。能跑通靠的是两个隐藏前提：

1. GNU Make 自带隐式规则 `%: %.c`，只要目录下有同名 `.c` 文件，它就会自动拼出 `$(CC) $(CFLAGS) ... $(LDLIBS)` 来编译
2. 云端镜像 `cs50/cli` 在 [`etc/profile.d/cli.sh`](https://github.com/cs50/cli/blob/main/etc/profile.d/cli.sh#L46-L49) 里提前写好了三项全局环境变量：

```bash
export CC="clang"
export CFLAGS="-ferror-limit=1 -gdwarf-4 -ggdb3 -O0 -std=c23 -Wall -Werror -Wextra -Wno-gnu-folding-constant -Wno-sign-compare -Wno-unused-parameter -Wno-unused-variable -Wno-unused-but-set-variable -Wshadow"
export LDLIBS="-lcrypt -lcs50 -lm"
```

这组编译参数刻意在初学阶段开了高强度护栏：`-ferror-limit=1` 让编译器遇到第一个错就停，免得满屏报错让人无从下手；`-Wall -Werror -Wextra -Wshadow` 把警告直接当错误处理；`-gdwarf-4 -ggdb3 -O0` 则保证后面用调试器时能看清每一行源码和变量。

## 本地手动怎么编译

回到 macOS，`libcs50` 装在 `/opt/homebrew`，系统默认 `make` 既找不到头文件也不会自动链接 `-lcs50`。想在本地维持和云端一样的报错严格度，同时补上缺失的 `valgrind` 内存检查，手动编译 `hello.c` 要带齐这几个参数：

```bash
clang -fsanitize=signed-integer-overflow -fsanitize=undefined -fsanitize=address \
  -ferror-limit=1 -gdwarf-4 -ggdb3 -O0 -std=c23 -Wall -Werror -Wextra \
  -Wno-gnu-folding-constant -Wno-sign-compare -Wno-unused-parameter \
  -Wno-unused-variable -Wno-unused-but-set-variable -Wshadow \
  -I/opt/homebrew/include -L/opt/homebrew/lib -lcs50 \
  01-c/me/hello.c -o 01-c/me/hello
```

比起云端配置，本地只多加了三项 sanitizer 检查用来在运行时抓整数溢出和内存越界，并把头/库搜索路径指向 Homebrew 目录（macOS 系统库已内置 `crypt` 和 `m`，不用再写 `-lcrypt -lm`）。

## 单目录 `Makefile`

每次敲这么长一串 `clang` 显然不现实。如果在单道题目的目录里放一份最简 `Makefile`，以后进目录敲一句 `make` 就够了：

```makefile [01-c/me/Makefile]
CC     := clang
CFLAGS := -std=c23 -Wall -Wextra -I/opt/homebrew/include
LDLIBS := -L/opt/homebrew/lib -lcs50

.PHONY: clean

hello: hello.c
	$(CC) $(CFLAGS) $< -o $@ $(LDLIBS)

clean:
	rm -f hello
```

写法上只记住四个要点即可：

- `hello: hello.c`：左边是目标、右边是依赖，只有可执行文件不存在或源码有更新时才重新编译
- `$@` 和 `$<`：自动变量，分别展开成当前目标名 `hello` 与第一个依赖 `hello.c`
- **命令行必须用 Tab 缩进**：写空格会直接触发 `missing separator`
- `.PHONY: clean`：声明伪目标，防止目录里恰巧有同名文件时跳过清理命令

## 根目录统一 `Makefile`

题目多起来以后，往几十个子目录里逐个复制 `Makefile` 既麻烦又难同步。更省心的做法是在仓库根目录维护唯一一份 [`Makefile`](https://github.com/csfive/CS50x/blob/main/Makefile)，在里面把编译、运行、`style50`、`check50` 和 `submit50` 全部收口：

| 命令                | 作用                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| `make r me`         | 编译并运行 `01-c/me/hello.c`                                                 |
| `make r caesar 13`  | 编译并传参运行 `02-arrays/caesar/caesar.c`（负数或带空格参数用 `ARGS="-1"`） |
| `make s mario-less` | 运行 `style50` 风格检查                                                      |
| `make c mario-less` | 离线运行 `check50`（`UPDATE=1` 刷新用例，`REMOTE=1` 云端运行）               |
| `make sub credit`   | 提交到 CS50（`submit50`）                                                    |
| `make clean`        | 清理所有 `.c` 对应的编译产物与 `.dSYM` 调试目录                              |

整份脚本只需要重点了解三处设计思路：

1. **全局变量注入**：用 `export C_INCLUDE_PATH` 与 `export LIBRARY_PATH` 把 `/opt/homebrew` 路径传给所有子进程，这样无论是 `clang` 还是 `make c` 唤起的 `check50`，都能直接找到 `libcs50`
2. **目录匹配与多文件兼容**：按题目名去根目录或 `0*-*/` 下定位源码目录；遇到 `filter` 或 `speller` 这种自带官方子 `Makefile` 的多文件作业，自动切进子目录调用 `$(MAKE) -C`
3. **本地离线与云端 `valgrind` 切换**：`make c` 默认走 `--offline` 秒测，遇到需要 `valgrind` 检查内存泄漏的题目（例如 `recover`、`inheritance`、`speller`）时，因为 Apple Silicon macOS 没有 `valgrind`，传 `REMOTE=1` 就会去掉离线参数直接交由 CS50 云端容器验收

需要微调参数拦截或映射规则时，可以直接查看仓库里的完整 [`Makefile`](https://github.com/csfive/CS50x/blob/main/Makefile) 。

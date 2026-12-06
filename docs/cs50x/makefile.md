# 怎么写 Makefile

在 `cs50.dev` 里写一个 `hello.c`，目录里什么配置都没有，直接敲 `make hello` 就能编译。搬回 macOS 本地以后，我先拆明白它背后做了什么，再顺手在仓库根目录写了一份统一的 `Makefile`，把后面五种题型的运行、检查和提交串了起来。

## 为什么 `cs50.dev` 不用写 `Makefile`

能直接敲 `make hello` 跑通，背后其实只有两件事：

1. GNU Make 自带隐式规则 `%: %.c`，只要目录下有同名 `.c` 文件，它就会自动拼出 `$(CC) $(CFLAGS) ... $(LDLIBS)` 去编译
2. 云端镜像 `cs50/cli` 在 [`etc/profile.d/cli.sh`](https://github.com/cs50/cli/blob/main/etc/profile.d/cli.sh#L46-L49) 里提前设好了三项环境变量：

```bash
export CC="clang"
export CFLAGS="-ferror-limit=1 -gdwarf-4 -ggdb3 -O0 -std=c23 -Wall -Werror -Wextra -Wno-gnu-folding-constant -Wno-sign-compare -Wno-unused-parameter -Wno-unused-variable -Wno-unused-but-set-variable -Wshadow"
export LDLIBS="-lcrypt -lcs50 -lm"
```

这串 `CFLAGS` 看着长，拆开来看都挺直白：

- `-std=c23`：指定按 C23 标准编译
- `-ferror-limit=1`：遇到第一个错就停，免得满屏报错让人找不到源头
- `-gdwarf-4 -ggdb3 -O0`：保留完整调试信息并关闭优化，确保调试器里行号和变量名对得上
- `-Wall -Werror -Wextra -Wshadow`：打开常见警告与变量遮蔽检查，并把警告当报错处理
- 五个 `-Wno-*`：在严查的前提下放宽几项初学阶段常撞到的提示，分别是常量折算扩展警告（`gnu-folding-constant`）、有符号和无符号比较（`sign-compare`，常见于 `i < strlen(s)`），以及写代码途中暂时没用到的参数和变量（`unused-parameter`、`unused-variable`、`unused-but-set-variable`）

## 本地手动怎么编译

回到 macOS，如果想维持和云端一样的编译严格度，再补上运行期内存与溢出检查，手动编译 `hello.c` 要带齐这些参数：

```bash
clang -fsanitize=signed-integer-overflow -fsanitize=undefined -fsanitize=address \
  -ferror-limit=1 -gdwarf-4 -ggdb3 -O0 -std=c23 -Wall -Werror -Wextra \
  -Wno-gnu-folding-constant -Wno-sign-compare -Wno-unused-parameter \
  -Wno-unused-variable -Wno-unused-but-set-variable -Wshadow \
  -I/opt/homebrew/include -L/opt/homebrew/lib -lcs50 \
  01-c/me/hello.c -o 01-c/me/hello
```

- `-fsanitize=address`（ASan）和 `-fsanitize=undefined`（UBSan，显式带上 `signed-integer-overflow`）：在运行时抓越界读写、释放后再读和有符号整数溢出
- `-I`、`-L`、`-l`：分别指定头文件目录、库目录和去掉 `lib` 前缀后的库名（`-lcs50` 对应 `libcs50.dylib`），macOS 系统库已内置 `crypt` 和 `m`，不用再写 `-lcrypt -lm`

## 单目录 `Makefile`

只针对一个题目写最简规则，在目录里放十几行就够了：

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

- `hello: hello.c`：左边是目标、右边是依赖，只有可执行文件不存在或源码更新时才重新编译
- `$@` 和 `$<`：分别展开成当前目标名 `hello` 与第一个依赖 `hello.c`
- 命令行必须用 Tab 缩进，写空格会报 `missing separator`
- `.PHONY: clean`：声明伪目标，防止目录里恰巧有个叫 `clean` 的文件时跳过清理

## 根目录统一 `Makefile`

几十个子目录里逐个复制 `Makefile` 太难维护，后来我只在仓库根目录放了一份 [`Makefile`](https://github.com/csfive/CS50x/blob/main/Makefile)，从 Week 1 的 C 到 Week 9 的 Flask 都用同一套短命令：

```svg-diagram
<svg viewBox="0 0 680 250" role="img" aria-label="根目录五模 Makefile 命令行拆解与分发流程" xmlns="http://www.w3.org/2000/svg">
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
  <text x="38" y="44" font-size="13" font-family="var(--font-mono)" fill="var(--muted-foreground)">$</text>
  <text x="60" y="44" font-size="13" font-family="var(--font-mono)" fill="var(--foreground)">make</text>

  <rect x="122" y="26" width="52" height="26" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="148" y="44" text-anchor="middle" font-size="13" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">r</text>

  <rect x="266" y="26" width="148" height="26" rx="6" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="340" y="44" text-anchor="middle" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--success)">caesar / 6/cash</text>

  <rect x="492" y="26" width="140" height="26" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.2" />
  <text x="562" y="44" text-anchor="middle" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--warning)">13 / 5 / 8000</text>

  <line x1="148" y1="52" x2="148" y2="88" stroke="var(--info)" stroke-width="1.5" marker-end="url(#cs50-mk-info)" />
  <line x1="340" y1="52" x2="340" y2="88" stroke="var(--success)" stroke-width="1.5" marker-end="url(#cs50-mk-success)" />
  <line x1="562" y1="52" x2="562" y2="88" stroke="var(--warning)" stroke-width="1.5" marker-end="url(#cs50-mk-warn)" />

  <rect x="16" y="90" width="204" height="78" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="118" y="116" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">动作分发 · ACTIONS</text>
  <text x="118" y="137" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">b · r · s · c · sub</text>
  <text x="118" y="156" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">构建 / 运行 / 风格 / 评测 / 提交</text>

  <rect x="238" y="90" width="204" height="78" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="340" y="116" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">定位目录 · NAME</text>
  <text x="340" y="137" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--success)">0*-*/&lt;name&gt;</text>
  <text x="340" y="156" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">映射 6/ 与 -less / -more</text>

  <rect x="460" y="90" width="204" height="78" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="562" y="116" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">五模运行 · RUN_ARGS</text>
  <text x="562" y="137" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--warning)">C · Py · SQL · Web · Flask</text>
  <text x="562" y="156" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">按文件特征分派并透传参数</text>

  <rect x="16" y="182" width="648" height="52" rx="8" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <text x="340" y="203" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--foreground)">export C_INCLUDE_PATH · LIBRARY_PATH · PATH=.venv/bin:$(PATH)</text>
  <text x="340" y="222" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">子进程里的 clang、check50、python3 和 flask 直接命中 Homebrew 与 .venv</text>
</svg>
```

| 命令                | 作用                                                                |
| ------------------- | ------------------------------------------------------------------- |
| `make r me`         | 编译并运行 `01-c/me/hello.c`                                        |
| `make r caesar 13`  | 编译并传参运行 C 程序，负数或带空格参数用 `ARGS="-1"`               |
| `make r 6/cash`     | 先用 `ast.parse` 查语法，再运行 `06-python/cash/cash.py`            |
| `make r movies 5`   | 用 `sqlite3 -box` 执行 `5.sql`，不传数字时直接进交互终端            |
| `make r homepage`   | 用 `python3 -m http.server` 启动静态预览，默认 `127.0.0.1:8000`     |
| `make r finance`    | 启动 `flask --debug run` 调试服务，可传端口号覆盖 `8000`            |
| `make s mario-less` | 运行 `style50` 风格检查                                             |
| `make c 6/cash`     | 离线运行 `check50`，`UPDATE=1` 刷题库，`REMOTE=1` 上云端运行        |
| `make sub finance`  | 提交到 CS50（`submit50`）                                           |
| `make clean`        | 清理 C 编译产物、`.dSYM`、`__pycache__`、`flask_session` 和 `*.pyc` |

这份脚本背后的思路挺简单：

1. **注入环境变量**：开头 `export C_INCLUDE_PATH`、`LIBRARY_PATH` 和 `PATH := $(CURDIR)/.venv/bin:$(PATH)`，让子进程里的 `clang`、`check50`、`python3` 和 `flask` 自动找到 Homebrew 库与项目虚拟环境
2. **按文件特征分派运行方式**：遇到 `filter`、`speller` 这类自带官方子 `Makefile` 的作业自动切进去调用 `$(MAKE) -C`；其余按 `.c`、`app.py`、`.py`、`.db`/`.sql`、`index.html` 的顺序自动匹配，本地服务默认用 `8000` 端口避开 macOS AirPlay 的 `5000`
3. **重名目录与题库映射**：Week 6 有几道和 Week 1 重名的题，传 `6/cash` 就能定位到 `06-python/cash`，同时在 `check50` / `submit50` 时自动补上 `sentimental/` 前缀（排除 `dna`），并把 `-less` / `-more` 转成 `/less`、`/more`
4. **参数透传**：把 `make r` 后面第 3 个词起的参数注册成空伪目标，防止 GNU Make 把 `13` 或 `5` 当成找不到的文件目标而报错

想微调规则或照着改自己的版本，可以直接看仓库里的完整 [`Makefile`](https://github.com/csfive/CS50x/blob/main/Makefile)。

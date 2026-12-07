# 怎么写 Makefile

在 `cs50.dev` 里新建一个 `hello.c`，目录里没有 `Makefile`，直接敲 `make hello` 也能编出可执行文件。弄明白它背后靠什么，就能在本地写出顺手的 `Makefile`。

## 为什么 `cs50.dev` 不用写 `Makefile`

两件事合在一起起了作用：

1. GNU Make 内置了隐式规则 `%: %.c`，目录里有同名 `.c` 文件时，它会自动拼出 `$(CC) $(CFLAGS) ... $(LDLIBS)` 去编译
2. `cs50/cli` 在 [`etc/profile.d/cli.sh`](https://github.com/cs50/cli/blob/main/etc/profile.d/cli.sh#L46-L49) 里提前设好了三个环境变量：

```bash
export CC="clang"
export CFLAGS="-ferror-limit=1 -gdwarf-4 -ggdb3 -O0 -std=c23 -Wall -Werror -Wextra -Wno-gnu-folding-constant -Wno-sign-compare -Wno-unused-parameter -Wno-unused-variable -Wno-unused-but-set-variable -Wshadow"
export LDLIBS="-lcrypt -lcs50 -lm"
```

这串 `CFLAGS` 拆开看很直白：

- `-std=c23`：按 C23 标准编译
- `-ferror-limit=1`：遇到第一个错误就停，避免满屏连锁报错
- `-gdwarf-4 -ggdb3 -O0`：保留调试信息并关掉优化，调试时行号和变量能对上
- `-Wall -Werror -Wextra -Wshadow`：打开常见警告与变量遮蔽检查，并把警告当错误处理
- 五个 `-Wno-*`：在严查基础上放宽常量折算扩展、有符号/无符号比较（如 `i < strlen(s)`）以及暂未用到的参数和变量提示

## 本地手动编译

在 macOS 上保留同样的警告级别，再补上运行期内存和溢出检查，手动编译 `hello.c` 是这样：

```bash
clang -fsanitize=signed-integer-overflow -fsanitize=undefined -fsanitize=address \
  -ferror-limit=1 -gdwarf-4 -ggdb3 -O0 -std=c23 -Wall -Werror -Wextra \
  -Wno-gnu-folding-constant -Wno-sign-compare -Wno-unused-parameter \
  -Wno-unused-variable -Wno-unused-but-set-variable -Wshadow \
  -I/opt/homebrew/include -L/opt/homebrew/lib -lcs50 \
  01-c/me/hello.c -o 01-c/me/hello
```

- `-fsanitize=address`（ASan）和 `-fsanitize=undefined`（UBSan）：运行时抓越界、释放后读取和有符号整数溢出
- `-I`、`-L`、`-l`：分别指定头文件目录、库目录和去掉 `lib` 前缀后的库名（`-lcs50` 对应 `libcs50.dylib`）。macOS 已内置 `crypt` 和 `m`，不用再写 `-lcrypt -lm`

## 单目录 `Makefile`

只针对一道题，目录里放十几行就够：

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

- `hello: hello.c`：左边是目标，右边是依赖，只有目标不存在或源码更新过才重新编译
- `$@` 和 `$<`：分别展开成目标名 `hello` 和第一个依赖 `hello.c`
- 命令行必须用 Tab 缩进，写空格会报 `missing separator`
- `.PHONY: clean`：声明伪目标，防止目录里正好有个叫 `clean` 的文件时跳过清理

## 根目录统一 `Makefile`

几十个目录逐个复制 `Makefile` 不好维护，仓库根目录放了一份统一的 [`Makefile`](https://github.com/csfive/CS50x/blob/main/Makefile)，不同题型共用同一套短命令：

| 命令                | 作用                                                                |
| ------------------- | ------------------------------------------------------------------- |
| `make r me`         | 编译并运行 `01-c/me/hello.c`                                        |
| `make r caesar 13`  | 编译并传参运行 C 程序，负数或带空格参数用 `ARGS="-1"`               |
| `make r 6/cash`     | 先用 `ast.parse` 查语法，再运行 `06-python/cash/cash.py`            |
| `make r movies 5`   | 用 `sqlite3 -box` 执行 `5.sql`，不传数字时进交互终端                |
| `make r homepage`   | 用 `python3 -m http.server` 启动静态预览，默认 `127.0.0.1:8000`     |
| `make r finance`    | 启动 `flask --debug run` 调试服务，可传端口号覆盖 `8000`            |
| `make s mario-less` | 运行 `style50` 风格检查                                             |
| `make c 6/cash`     | 离线运行 `check50`，`UPDATE=1` 刷题库，`REMOTE=1` 上云端运行        |
| `make sub finance`  | 提交到 CS50（`submit50`）                                           |
| `make clean`        | 清理 C 编译产物、`.dSYM`、`__pycache__`、`flask_session` 和 `*.pyc` |

核心做法就两步：开头 `export C_INCLUDE_PATH`、`LIBRARY_PATH` 和 `.venv/bin` 到 `PATH`，让子进程里的 `clang`、`check50`、`python3` 直接命中本地库和虚拟环境；运行时按目录里的文件类型分派到对应命令，具体规则直接看上面的完整源码即可。

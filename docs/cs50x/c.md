# C 语言是怎么运行的

一开始写 C 时，我敲完 `clang hello.c -o hello` 就当结束了，直到有次写了 `#include <cs50.h>` 却报 `undefined symbols` 才去翻文档。其实从一份 `.c` 源码到能跑的可执行文件，中间经过预处理、编译、汇编和链接四个阶段，分清之后看报错会轻松很多。

## 从源码到运行

先看一个最小的 C 程序：

```c [hello.c]
#include <stdio.h>

int main(void)
{
    printf("hello, world\n");
    return 0;
}
```

在终端里用 `clang` 编译再运行：

```bash
clang hello.c -o hello
./hello
```

- `clang`：C 编译器，把源码翻译成可执行文件
- `hello.c`：输入的源码文件
- `-o hello`：指定生成的可执行文件名，不写时会默认生成 `a.out`
- `./hello`：运行当前目录下的 `hello` 程序，`./` 告诉终端去当前目录找，免得只翻系统 `PATH`

如果代码里引入了 `<cs50.h>` 并调用 `get_string`，还要额外加上 `-lcs50` 链接 CS50 库；平时敲 `make` 就是自动拼好这串参数，具体写法见 [怎么写 Makefile](/cs50x/makefile)。

## 编译四阶段

敲下一条 `clang hello.c -o hello`，编译器背后依次完成了四步。用不同参数可以让它停在任意一步，亲眼看看中间产物。

```svg-diagram
<svg viewBox="0 0 680 214" role="img" aria-label="hello.c 经预处理、编译、汇编、链接生成可执行文件的蜕变过程" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-c-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
    <marker id="cs50-c-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
  </defs>

  <path d="M 16 26 L 102 26 L 116 40 L 116 112 L 16 112 Z" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <path d="M 102 26 L 102 40 L 116 40" fill="none" stroke="var(--border)" stroke-width="1.2" />
  <text x="66" y="66" text-anchor="middle" font-size="12.5" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">hello.c</text>
  <text x="66" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">C 源码</text>

  <text x="135" y="58" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--info)">-E</text>
  <line x1="118" y1="69" x2="150" y2="69" stroke="var(--info)" stroke-width="1.5" marker-end="url(#cs50-c-arrow)" />
  <text x="135" y="86" text-anchor="middle" font-size="9.5" fill="var(--muted-foreground)">预处理</text>

  <path d="M 154 26 L 240 26 L 254 40 L 254 112 L 154 112 Z" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <path d="M 240 26 L 240 40 L 254 40" fill="none" stroke="var(--border)" stroke-width="1.2" />
  <text x="204" y="66" text-anchor="middle" font-size="12.5" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">hello.i</text>
  <text x="204" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">展开头文件</text>

  <text x="273" y="58" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--info)">-S</text>
  <line x1="256" y1="69" x2="288" y2="69" stroke="var(--info)" stroke-width="1.5" marker-end="url(#cs50-c-arrow)" />
  <text x="273" y="86" text-anchor="middle" font-size="9.5" fill="var(--muted-foreground)">编译</text>

  <path d="M 292 26 L 378 26 L 392 40 L 392 112 L 292 112 Z" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <path d="M 378 26 L 378 40 L 392 40" fill="none" stroke="var(--border)" stroke-width="1.2" />
  <text x="342" y="66" text-anchor="middle" font-size="12.5" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">hello.s</text>
  <text x="342" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">汇编代码</text>

  <text x="411" y="58" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--info)">-c</text>
  <line x1="394" y1="69" x2="426" y2="69" stroke="var(--info)" stroke-width="1.5" marker-end="url(#cs50-c-arrow)" />
  <text x="411" y="86" text-anchor="middle" font-size="9.5" fill="var(--muted-foreground)">汇编</text>

  <path d="M 430 26 L 516 26 L 530 40 L 530 112 L 430 112 Z" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <path d="M 516 26 L 516 40 L 530 40" fill="none" stroke="var(--border)" stroke-width="1.2" />
  <text x="480" y="66" text-anchor="middle" font-size="12.5" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">hello.o</text>
  <text x="480" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">目标机器码</text>

  <text x="549" y="58" text-anchor="middle" font-size="10" fill="var(--success)">链接</text>
  <line x1="532" y1="69" x2="564" y2="69" stroke="var(--success)" stroke-width="1.6" marker-end="url(#cs50-c-ok)" />

  <rect x="568" y="26" width="96" height="86" rx="10" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.4" />
  <text x="616" y="66" text-anchor="middle" font-size="13" font-weight="600" font-family="var(--font-mono)" fill="var(--success)">hello</text>
  <text x="616" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">可执行文件</text>

  <line x1="549" y1="150" x2="549" y2="75" stroke="var(--success)" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#cs50-c-ok)" />
  <rect x="434" y="152" width="230" height="44" rx="8" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.2" />
  <text x="549" y="172" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">libc · libcs50 (-lcs50)</text>
  <text x="549" y="188" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">链接阶段对接标准库与外部库</text>

  <rect x="16" y="152" width="396" height="44" rx="8" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="214" y="172" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--foreground)">运行：./hello</text>
  <text x="214" y="188" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">载入内存 → 从 main 执行 → 返回退出码（echo $? 查看）</text>
</svg>
```

**预处理**负责处理所有 `#` 开头的指令。看到 `#include <stdio.h>` 时，预处理器直接把 `stdio.h` 里的函数声明复制粘贴到源码顶部，顺便删掉注释：

```bash
clang -E hello.c | tail -n 20
```

`-E` 让编译器只做预处理并把结果印到终端；展开后的标准库有几百行，后面接 `tail -n 20` 只看最后 20 行。

**编译**会检查语法和类型，再把预处理后的 C 代码翻成贴近硬件的**汇编代码** `hello.s`。漏分号、类型写错或调用了未声明的函数，都会在这一步被拦下来：

```bash
clang -S hello.c
```

**汇编**把 `hello.s` 里的汇编指令逐条翻成 CPU 能执行的二进制机器码，生成**目标文件** `hello.o`：

```bash
clang -c hello.c
```

这时的 `hello.o` 还不能直接运行，里面只有自己写的 `main`，调用的 `printf` 还没接上真正的实现。

**链接**把 `hello.o` 和系统标准库、`-lcs50` 这类外部库对接起来，补齐 `printf`、`get_string` 的调用关系，生成可以直接运行的 `hello`。静态链接会把用到的库代码打进可执行文件；macOS 和 Linux 默认走动态链接，只在可执行文件里记下依赖哪些 `.dylib` 或 `.so`，运行程序时再由系统加载器把函数地址真正接上。

回头看开头那个问题就清楚了：`#include <cs50.h>` 只在预处理阶段贴了函数声明，让编译这一步知道有这个函数；到了链接阶段找实现时没加 `-lcs50`，就会报 `undefined symbols`。

## 报错阶段对照

分清四个阶段后，看到报错信息很快就能判断问题出在哪：

| 常见报错现象                                      | 所在阶段 | 典型原因                                       |
| ------------------------------------------------- | -------- | ---------------------------------------------- |
| `'studio.h' file not found`                       | 预处理   | 头文件名拼错，或头文件目录没加进搜索路径       |
| `expected ';' after expression`                   | 编译     | 漏分号、括号没配对、类型写错                   |
| `call to undeclared function 'foo'`               | 编译     | 函数写在 `main` 后面，顶部忘了写函数原型声明   |
| `undefined symbols` / `undefined reference`       | 链接     | 写了 `#include <cs50.h>` 但编译时漏了 `-lcs50` |
| 编译通过但输出不对，或运行中报 `AddressSanitizer` | 运行     | 逻辑错误、数组越界或除零，得靠调试定位         |

## 运行与退出码

敲下 `./hello` 后，操作系统把可执行文件读进内存，从 `main` 开始执行，遇到 `return` 时结束程序，把返回值交给终端当作**退出状态码**：

- 返回 `0` 表示程序正常结束
- 返回非 `0`（常见 `1`）表示运行出错，比如缺少必要的命令行参数

程序跑完后，在终端敲 `echo $?` 就能看到上一条命令的退出码：

```bash
./hello
echo $?
```

`$?` 是 Shell 内置变量，保存上一条命令结束时返回的退出状态码。写作业时 `check50` 检查有没有拦住非法参数，看的就是这个值。

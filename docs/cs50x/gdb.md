# 怎么用 GDB 和 LLDB 调试

代码能编译但结果不对时，塞几行 `printf` 有时候也能凑合，可碰到循环跑几十轮、或者程序直接段错误崩溃，打开调试器停在现场看变量和调用栈会省事得多。Linux 和 `cs50.dev` 里用 `gdb`，macOS 本地自带 `lldb`。

## 带调试信息编译

直接用 `clang buggy.c -o buggy` 编出来的程序里没有源码行号和变量名。想让调试器看懂代码，编译时加上 `-g` 和 `-O0`：

```bash
clang -g -O0 buggy.c -o buggy
```

- `-g`：把源码行号、函数名和变量名写进可执行文件，根目录 `Makefile` 里的 `-gdwarf-4 -ggdb3` 是更完整的调试格式
- `-O0`：关闭编译器优化，防止单步时行号乱跳或局部变量被优化掉

## 走一遍基本调试流程

下面这段代码本来想求 `1 + 2 + 3`，但循环条件写成了 `i < n`，结果只输出了 `3`：

```c [buggy.c]
#include <stdio.h>

int sum_to(int n)
{
    int total = 0;
    for (int i = 1; i < n; i++)
    {
        total += i;
    }
    return total;
}

int main(void)
{
    int result = sum_to(3);
    printf("sum = %i\n", result);
    return 0;
}
```

启动调试器载入程序。如果程序本身还要传命令行参数（比如 `./caesar 13`），需要把调试器选项和程序参数隔开：

```bash
# macOS 本地（-- 后面归目标程序）
lldb -- ./buggy
lldb -- ./caesar 13

# Linux / cs50.dev（--args 后面归目标程序）
gdb ./buggy
gdb --args ./caesar 13
```

进入提示符后，依次敲下面几条命令，就能看到 `sum_to` 少跑了一轮：

```text
b main          # 在 main 入口打断点
r               # 开始运行，停在 main 第一行
s               # 进入 sum_to 函数内部
n               # 逐行向下执行
p i             # 打印 i 当前的值
p total         # 打印 total 当前的值
c               # 继续运行到下一个断点或程序结束
q               # 退出调试器
```

调试器里直接按回车会重复上一条命令，敲过一次 `n` 后连续按回车就能一直单步往下走。每走完一轮看一眼 `p i` 和 `p total`，会发现 `i` 涨到 `3` 时直接退出了循环，漏掉了 `total += 3`。

```svg-diagram
<svg viewBox="0 0 680 236" role="img" aria-label="GDB 与 LLDB 调试器断点暂停、局部变量与调用栈视图示意" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="16" width="648" height="204" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />

  <line x1="16" y1="48" x2="664" y2="48" stroke="var(--border)" stroke-width="1.2" />
  <text x="34" y="37" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">buggy.c</text>
  <text x="102" y="37" font-size="11" fill="var(--muted-foreground)">调试视图（-g -O0）</text>
  <text x="646" y="37" text-anchor="end" font-size="11" font-family="var(--font-mono)" fill="var(--info)">b → r → n / s → p / bt → q</text>

  <line x1="412" y1="48" x2="412" y2="220" stroke="var(--border)" stroke-width="1.2" />

  <text x="62" y="76" text-anchor="end" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">5</text>
  <text x="76" y="76" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">int total = 0;</text>

  <rect x="24" y="88" width="378" height="28" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <circle cx="36" cy="102" r="4.5" fill="var(--destructive)" />
  <text x="46" y="106" font-size="10.5" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">▶</text>
  <text x="62" y="106" text-anchor="end" font-size="11" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">6</text>
  <text x="76" y="106" font-size="11" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">for (int i = 1; i &lt; n; i++)</text>

  <text x="62" y="138" text-anchor="end" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">7</text>
  <text x="76" y="138" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">{</text>

  <text x="62" y="162" text-anchor="end" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">8</text>
  <text x="102" y="162" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">total += i;</text>

  <text x="62" y="184" text-anchor="end" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">9</text>
  <text x="76" y="184" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">}</text>

  <text x="34" y="208" font-size="10.5" fill="var(--muted-foreground)">红点：b 6 打断点 · ▶：当前暂停行（n 跨过 / s 进入）</text>

  <text x="430" y="74" font-size="12" font-weight="600" fill="var(--foreground)">局部变量 · p 查看</text>

  <rect x="430" y="88" width="216" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="442" y="104" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">n</text>
  <text x="634" y="104" text-anchor="end" font-size="11" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">3</text>

  <rect x="430" y="118" width="216" height="24" rx="5" fill="var(--background)" stroke="var(--info)" stroke-width="1" />
  <text x="442" y="134" font-size="11" font-family="var(--font-mono)" fill="var(--info)">i</text>
  <text x="634" y="134" text-anchor="end" font-size="11" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">2 → 3 (退出)</text>

  <rect x="430" y="148" width="216" height="24" rx="5" fill="var(--background)" stroke="var(--warning)" stroke-width="1" />
  <text x="442" y="164" font-size="11" font-family="var(--font-mono)" fill="var(--warning)">total</text>
  <text x="634" y="164" text-anchor="end" font-size="11" font-weight="600" font-family="var(--font-mono)" fill="var(--warning)">3 (漏加 3)</text>

  <text x="430" y="190" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">bt: #0 sum_to ← #1 main</text>
  <text x="430" y="208" font-size="10.5" fill="var(--muted-foreground)">macOS 用 lldb · Linux / cs50.dev 用 gdb</text>
</svg>
```

## GDB 与 LLDB 命令对照

一开始我也以为 `lldb` 的短命令和 `gdb` 完全通用，实际用下来才发现单字母命令大多兼容，但启动传参和查看、删除断点写法不一样：

| 操作             | GDB（Linux / `cs50.dev`） | LLDB（macOS）            |
| ---------------- | ------------------------- | ------------------------ |
| 启动并传参       | `gdb --args ./caesar 13`  | `lldb -- ./caesar 13`    |
| 在函数或行打断点 | `b main` / `b buggy.c:6`  | `b main` / `b buggy.c:6` |
| 查看已有断点     | `info b`                  | `br list`                |
| 删除 1 号断点    | `d 1`                     | `br del 1`               |
| 启动或重跑       | `r`（可接参数 `r 13`）    | `r`（可接参数 `r 13`）   |
| 单步跨过 / 进入  | `n` / `s`                 | `n` / `s`                |
| 打印变量或表达式 | `p x`                     | `p x`                    |
| 查看附近源码     | `l`                       | `l`                      |
| 查看调用栈       | `bt`                      | `bt`                     |
| 切换栈帧         | `f 1`                     | `f 1`                    |
| 继续 / 退出      | `c` / `q`                 | `c` / `q`                |

## 三个很省时间的用法

小循环靠 `n` 和 `p` 就够了，写到图像滤镜、递归和链表时，下面三个命令比一直按回车快很多：

- **条件断点**：循环跑几百次才出错时，让它只在满足条件的那一轮停下。GDB 写 `b buggy.c:8 if i == 99`，LLDB 写 `br set -f buggy.c -l 8 -c 'i == 99'`
- **崩溃后看调用栈 `bt`**：程序段错误停住时，先敲 `bt` 看清是从 `main` 经哪几层函数调用过来的，再敲 `f 1` 切回上一层，用 `p` 检查传进去的参数是不是 `NULL` 或越界下标
- **把指针按数组打印**：C 里传进函数的数组会退化成指针，直接 `p arr` 只会印出一个地址。想一次看连续 5 个元素，GDB 写 `p *arr@5`，LLDB 写 `parray 5 arr`

## 图形化调试

在 `cs50.dev` 里敲 `debug50 ./buggy` 其实就是把 GDB 接进了 VS Code 界面：点行号打红点对应 `b`，Step Over 对应 `n`，Step Into 对应 `s`，Continue 对应 `c`。回到 macOS，配好 [怎么搭建本地运行环境](/cs50x/setup) 里的 `CodeLLDB` 扩展后，也能直接在 VS Code 里点红点看变量和调用栈。

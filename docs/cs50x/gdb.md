# 怎么调试 C 代码

代码能编译但结果不对时，不用满屏塞 `printf`，用调试器打个断点、一行行往下走，就能直接看到变量在哪一步算偏了。`cs50.dev` 和 Linux 用 `gdb`，macOS 自带 `lldb`。

## 带调试信息编译

直接用 `clang buggy.c -o buggy` 编出来的程序里没有行号和变量名，调试器看不懂源码。编译时加上 `-g` 和 `-O0`：

```bash
clang -g -O0 buggy.c -o buggy
```

- `-g`：把行号、函数名和变量名写进可执行文件
- `-O0`：关闭优化，防止单步时行号乱跳或局部变量被优化掉

## 走一遍调试

下面这段代码本来想算 `1 + 2 + 3`（预期输出 `6`），但循环条件写成了 `i < n`，结果只输出 `3`：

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

启动调试器载入程序（如果程序本身带命令行参数，macOS 写 `lldb -- ./caesar 13`，Linux 写 `gdb --args ./caesar 13`）：

```bash
# macOS（lldb）
lldb -- ./buggy

# Linux / cs50.dev（gdb）
gdb ./buggy
```

进入提示符后，按这个顺序走一遍：

```text
b main          # 在 main 入口打断点
r               # 运行，停在 main 第一行
s               # 进入 sum_to 内部
n               # 单步往下走，连续按回车会重复上一条命令
p i             # 看当前 i 的值
p total         # 看当前 total 的值
```

每走一轮看一眼 `p i` 和 `p total`，会发现 `i` 涨到 `3` 时直接跳出了循环，漏掉了 `total += 3`。看完敲 `q` 退出。

## 常用命令

下面这几条在 `gdb` 和 `lldb` 里通用，入门阶段基本够用：

| 命令          | 作用                                     |
| ------------- | ---------------------------------------- |
| `b main`      | 在 `main` 函数入口打断点                 |
| `b buggy.c:6` | 在 `buggy.c` 第 6 行打断点               |
| `r`           | 启动或重跑程序（可接参数，如 `r 13`）    |
| `n` / `s`     | 单步执行下一行（`n` 跳过函数，`s` 进入） |
| `p x`         | 打印变量或表达式 `x` 当前的值            |
| `l`           | 查看当前暂停行附近的源码                 |
| `bt`          | 查看调用栈，程序崩溃时看是从哪一层进来的 |
| `c` / `q`     | 继续运行到下一断点或结束 / 退出调试器    |

清理断点时两者的命令不一样：`gdb` 用 `info b` 查看、`d 1` 删除 1 号断点；`lldb` 用 `br list` 查看、`br del 1` 删除。

## 图形界面

习惯点红点看变量的，在 `cs50.dev` 里直接敲 `debug50 ./buggy`，点行号对应 `b`，Step Over 对应 `n`，Step Into 对应 `s`，Continue 对应 `c`。macOS 上装好 [搭建本地运行环境](/cs50x/setup) 里的 `CodeLLDB` 扩展，也能直接在 VS Code 里点红点调试。

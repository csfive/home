# 栈、堆与常见内存错误

理解程序运行时的四块内存区域，就能看懂为什么字符串字面量不能改、局部数组不能带出函数，以及动态内存为什么容易漏。

```svg-diagram
<svg viewBox="0 0 680 264" role="img" aria-label="程序运行时的四块内存分布及堆与栈相向生长示意图" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-mem-heap" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
    <marker id="cs50-mem-stack" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
  </defs>

  <text x="58" y="36" text-anchor="end" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">低地址</text>
  <text x="58" y="238" text-anchor="end" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">高地址</text>
  <line x1="70" y1="24" x2="70" y2="244" stroke="var(--border)" stroke-width="1.5" stroke-dasharray="3 3" />

  <rect x="86" y="20" width="244" height="40" rx="8" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="208" y="45" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--foreground)">代码与只读常量区</text>
  <text x="348" y="38" font-size="11.5" fill="var(--foreground)">存放机器码与 <tspan font-family="var(--font-mono)">"HI!"</tspan> 等字面量</text>
  <text x="348" y="55" font-size="10.5" fill="var(--muted-foreground)">只读不可写，强行修改会触发段错误</text>

  <rect x="86" y="66" width="244" height="36" rx="8" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="208" y="89" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--foreground)">全局与静态区</text>
  <text x="348" y="88" font-size="11.5" fill="var(--foreground)">全局变量如 <tspan font-family="var(--font-mono)">table[N]</tspan> 默认清零，全程存活</text>

  <rect x="86" y="108" width="244" height="44" rx="8" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.4" />
  <text x="208" y="135" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--success)">Heap（堆）</text>
  <line x1="296" y1="117" x2="296" y2="143" stroke="var(--success)" stroke-width="1.6" marker-end="url(#cs50-mem-heap)" />
  <text x="348" y="128" font-size="11.5" fill="var(--foreground)"><tspan font-family="var(--font-mono)">malloc</tspan> 手动申请，向高地址生长</text>
  <text x="348" y="145" font-size="10.5" fill="var(--muted-foreground)">不调用 <tspan font-family="var(--font-mono)">free</tspan> 会一直占着直到进程退出</text>

  <rect x="86" y="158" width="244" height="30" rx="8" fill="var(--background)" stroke="var(--border)" stroke-width="1.1" stroke-dasharray="4 3" />
  <text x="208" y="177" text-anchor="middle" font-size="11" fill="var(--muted-foreground)">自由生长空间</text>

  <rect x="86" y="194" width="244" height="48" rx="8" fill="var(--sidebar)" stroke="var(--info)" stroke-width="1.4" />
  <text x="208" y="223" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--info)">Stack（栈）</text>
  <line x1="296" y1="233" x2="296" y2="205" stroke="var(--info)" stroke-width="1.6" marker-end="url(#cs50-mem-stack)" />
  <text x="348" y="214" font-size="11.5" fill="var(--foreground)">函数参数与局部变量，向低地址生长</text>
  <text x="348" y="231" font-size="10.5" fill="var(--muted-foreground)">函数 <tspan font-family="var(--font-mono)">return</tspan> 后该帧空间立即失效</text>
</svg>
```

## 内存分哪几块

程序跑起来后，平时写的变量会按生命周期落在四块不同的区域里：

- **代码与只读常量区**：存放机器指令和 `"HI!"` 这类字面量，只读不可写
- **全局与静态区**：存放定义在函数外面的变量，启动时自动清零，程序退出才销毁
- **Heap（堆）**：由 `malloc`、`realloc` 手动向系统申请，必须手动 `free` 归还
- **Stack（栈）**：函数调用时自动压入的栈帧，函数 `return` 时立刻收回

同样写一个 `"HI!"`，落脚的位置不同，能做的事也完全不一样：

```c
char *a = "HI!";   // a 在栈上，指向只读常量区，写 a[0] = 'h' 会直接崩溃
char b[] = "HI!";  // b 在栈上开辟 4 字节数组并拷贝内容，修改 b[0] 完全合法
```

## 把数据搬到堆上

栈上的局部数组跟着函数栈帧同生共死。如果在函数里声明一个 `char buf[64];` 再 `return buf;`，函数返回时那块空间已经还给系统，外面拿到的指针随时会被下一次函数调用踩花。

真正要把一份独立拷贝带出函数或长期保留，就需要用 `malloc` 在堆上申请空间，用完后在合适时机 `free` 归还：

```c [copy.c]
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *copy_upper(const char *s);

int main(void)
{
    char *s = "hi!";
    char *t = copy_upper(s);
    if (t == NULL)
    {
        return 1;
    }

    printf("s = %s\n", s);
    printf("t = %s\n", t);

    free(t);
    return 0;
}

char *copy_upper(const char *s)
{
    // 多申请 1 个字节给字符串结尾的 '\0'
    char *copy = malloc(strlen(s) + 1);
    if (copy == NULL)
    {
        return NULL;
    }

    strcpy(copy, s);
    if (copy[0] != '\0')
    {
        copy[0] = toupper((unsigned char) copy[0]);
    }
    return copy;
}
```

这里有三个习惯值得一直留着：多算 1 字节留给 `'\0'`，拿到 `malloc` 返回值先判 `== NULL`，谁接收了这份堆内存谁负责最后 `free`。

## `realloc` 为什么要写 `tmp`

需要给堆上的动态数组扩容时，可以用 `realloc(旧指针, 新总字节数)` 一步完成「开新块 + 搬数据 + 放旧块」。唯一要注意的是，不能直接拿原指针去接返回值：

```c
int *tmp = realloc(list, 4 * sizeof(int));
if (tmp == NULL)
{
    free(list);
    return 1;
}
list = tmp;
```

系统内存不够时 `realloc` 会返回 `NULL`，但原来 `list` 指向的那块内存其实还完好无损。直接写 `list = realloc(list, ...)` 会把旧地址盖丢，想再 `free` 也找不回来了。

## 链表里的两个致命顺序

用堆内存串起链表或树时，九成崩溃都出在指针改写的先后顺序上。往链表头部插新节点时，必须先把新节点接在旧链表前面，再把头指针挪过去：

```c
n->next = list;  // ① 新节点先牵住原来的头
list = n;        // ② 再更新头指针
```

两行一旦写反，整条旧链表瞬间失联变成内存泄漏，`n->next` 还会自己指向自己。

释放整条链表时顺序同样不能倒过来，必须在 `free` 之前先把下一跳地址存下来：

```c
node *cursor = list;
while (cursor != NULL)
{
    node *tmp = cursor;
    cursor = cursor->next;
    free(tmp);
}
```

如果先写了 `free(cursor);` 再去取 `cursor->next;`，就成了经典的 **use-after-free**（读取已归还给系统的内存）。释放完整条哈希表桶链后顺手写一句 `table[i] = NULL;`，还能防止外部再次误调用 `unload()` 时重复释放同一块地址。

## 报错时工具怎么看

忘记释放或提前读取已释放的指针，肉眼往往扫不出来。本地编代码时带上 AddressSanitizer，一触发 `use-after-free` 程序会立刻停下来并打印出两段位置：

```text
ERROR: AddressSanitizer: heap-use-after-free on address 0x602000000038
READ of size 8 at 0x602000000038 thread T0
    #0 0x104a1b820 in unload dictionary.c:94
freed by thread T0 here:
    #0 0x104c51240 in free ...
    #1 0x104a1b7f8 in unload dictionary.c:93
```

上面是**在哪一行读了失效指针**（第 94 行），下面 `freed by` 紧接着告诉你**它早在第几行被释放了**（第 93 行），对照着两处行号就能直接修掉。

| 工具             | 运行环境           | 排查重点                             |
| ---------------- | ------------------ | ------------------------------------ |
| AddressSanitizer | macOS / Linux 本地 | 越界读写、use-after-free、内存泄漏   |
| Valgrind         | Linux（CS50 云端） | 未初始化值读取、越界、精确字节级泄漏 |

Apple Silicon macOS 上没有原生 `valgrind`，平时靠 [怎么写 Makefile](/cs50x/makefile) 里配好的 sanitizer 就能拦住绝大多数内存 bug，遇到需要 `valgrind` 验收的题目再切云端重测即可。

# 栈、堆与常见内存错误

理解程序运行时的四块内存区域，就能看懂为什么字符串字面量不能改、局部数组不能带出函数，以及 `malloc` 为什么容易漏。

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

程序启动后，操作系统会给它划出一整片虚拟内存，平时写 C 代码主要和这四块打交道：

- **代码与只读常量区**：存放编译后的机器指令和 `"HI!"` 这样的字符串字面量，只允许读取
- **全局与静态区**：存放定义在所有函数外面的变量，启动时自动清零，程序退出才销毁
- **Heap（堆）**：通过 `malloc`、`calloc`、`realloc` 手动向系统借用的大块空间，必须手动 `free` 归还
- **Stack（栈）**：函数调用时自动压入的栈帧，存放参数和局部变量，函数一 `return` 就自动收回

同样写一个 `"HI!"`，写法差两个符号，落脚的内存区完全不同：

```c
char *a = "HI!";   // a 只是栈上的指针，指向只读常量区，改 a[0] 会直接崩溃
char b[] = "HI!";  // b 在栈上开辟 4 字节数组并拷贝内容，b[0] = 'h' 完全合法
```

## 为什么局部变量不能传出去

函数返回后，它在栈上占用的栈帧就已经退还给系统了，里面局部变量占用的字节随时会被下一个函数调用覆盖：

```c
int *make_number(void)
{
    int x = 42;
    return &x; // 返回后 x 已经失效，外面拿到的指针指向一块随时会被覆盖的栈内存
}
```

需要把新造好的数组、链表节点或树节点带出函数时，必须用 `malloc` 把它放在堆上，再把堆地址 `return` 出去。相对地，像全局哈希表数组 `node *table[N];` 放在全局区，不用手写循环清零，因为全局区在程序启动时全部字节天然初始化为 `0` 也就是 `NULL`。

## `malloc` 和 `realloc` 的安全写法

申请堆内存时，两件小事写顺手能少踩一半的坑：

```c
int *tmp = realloc(list, 4 * sizeof(int));
if (tmp == NULL)
{
    free(list);
    return 1;
}
list = tmp;
```

- **用 `tmp` 接 `realloc`**：如果系统内存耗尽，`realloc` 会返回 `NULL` 且原本那块 `list` 依然有效，直接写 `list = realloc(list, ...)` 会把旧地址盖丢，造成无法释放的内存泄漏
- **每次申请都判空**：`malloc` 和 `realloc` 失败时统一返回 `NULL`，中途退出前先释放此前已经申请成功的指针和打开的 `FILE *`

在递归建树或者函数内部提前出错返回时，尤其容易只释放了当前变量而忘了释放前几步已经挂上去的节点。

## 链表里的两个致命顺序

操作单向链表时，指针改写的先后顺序一旦写反，就会出现静默丢节点或者程序崩溃。

```c
// 头插新节点：先让新节点牵住旧链表，再移动头指针
n->next = list;
list = n;
```

如果把两行反过来先写 `list = n;`，整条旧链表的起点立刻丢失，`n->next = list;` 还会让新节点自己指向自己。

释放整条链表时顺序同样不能反，必须先记住下一跳地址再释放当前节点：

```c
node *cursor = list;
while (cursor != NULL)
{
    node *tmp = cursor;
    cursor = cursor->next;
    free(tmp);
}
```

如果先写了 `free(cursor);`，再去读 `cursor->next;` 就是在读已经归还给系统的内存，也就是常说的 **use-after-free**。释放完哈希表每一条链表后顺手加上 `table[i] = NULL;`，能彻底避免悬空指针被误用。

## 怎么抓内存错误

同样一段有越界或泄漏的代码，不同检测工具在本地和云端的行为不太一样：

| 工具             | 运行环境           | 擅长发现的问题                       |
| ---------------- | ------------------ | ------------------------------------ |
| AddressSanitizer | macOS / Linux 本地 | 越界读写、use-after-free、内存泄漏   |
| Valgrind         | Linux（CS50 云端） | 未初始化值读取、越界、精确字节级泄漏 |

在 Apple Silicon macOS 上没有官方 `valgrind` 可用，平时本地编译带上 `-fsanitize=address,undefined` 能在程序跑崩的第一时间标出源码行号；遇到必须用 `valgrind` 验收的题目，最终再把代码交到 CS50 云端跑一遍完整检测。

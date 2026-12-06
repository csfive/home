# 怎么理解指针

指针其实就是存内存地址的变量。把地址怎么传、类型怎么决定步长，以及栈和堆各自管什么理顺了，写 C 时碰到内存报错心里就有底了。

## 地址与 `int *p`

声明 `int n = 50;` 时，系统在内存里划出 4 个连续字节存 `50`。指针变量 `p` 自己也占一块内存（64 位系统上是 8 字节），里面存的是地址，用 `%p` 按十六进制打印。

```svg-diagram
<svg viewBox="0 0 680 244" role="img" aria-label="64 位内存地址网格中 int 变量 n 与指针变量 p 的存放关系及取地址、解引用示意" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-ptr-addr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
    <marker id="cs50-ptr-deref" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
  </defs>

  <text x="340" y="28" text-anchor="middle" font-size="11.5" fill="var(--success)">
    <tspan font-family="var(--font-mono)" font-weight="600">&amp;n</tspan> 取出 n 的起始地址 0x104 存进 p
  </text>
  <path d="M 136 76 Q 340 28 544 76" fill="none" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#cs50-ptr-addr)" />

  <text x="28" y="92" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">0x100</text>
  <text x="132" y="92" font-size="10.5" font-weight="600" font-family="var(--font-mono)" fill="var(--success)">0x104</text>
  <text x="236" y="92" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">0x108</text>
  <text x="444" y="92" font-size="10.5" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">0x110</text>

  <rect x="28" y="100" width="104" height="52" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />
  <text x="80" y="131" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--muted-foreground)">...</text>

  <rect x="132" y="100" width="104" height="52" rx="6" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.5" />
  <line x1="158" y1="145" x2="158" y2="152" stroke="var(--success)" stroke-width="1" opacity="0.45" />
  <line x1="184" y1="145" x2="184" y2="152" stroke="var(--success)" stroke-width="1" opacity="0.45" />
  <line x1="210" y1="145" x2="210" y2="152" stroke="var(--success)" stroke-width="1" opacity="0.45" />
  <text x="184" y="131" text-anchor="middle" font-size="15" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">50</text>

  <rect x="236" y="100" width="208" height="52" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />
  <text x="340" y="131" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--muted-foreground)">...</text>

  <rect x="444" y="100" width="208" height="52" rx="6" fill="var(--sidebar)" stroke="var(--info)" stroke-width="1.5" />
  <line x1="470" y1="145" x2="470" y2="152" stroke="var(--info)" stroke-width="1" opacity="0.4" />
  <line x1="496" y1="145" x2="496" y2="152" stroke="var(--info)" stroke-width="1" opacity="0.4" />
  <line x1="522" y1="145" x2="522" y2="152" stroke="var(--info)" stroke-width="1" opacity="0.4" />
  <line x1="548" y1="145" x2="548" y2="152" stroke="var(--info)" stroke-width="1" opacity="0.4" />
  <line x1="574" y1="145" x2="574" y2="152" stroke="var(--info)" stroke-width="1" opacity="0.4" />
  <line x1="600" y1="145" x2="600" y2="152" stroke="var(--info)" stroke-width="1" opacity="0.4" />
  <line x1="626" y1="145" x2="626" y2="152" stroke="var(--info)" stroke-width="1" opacity="0.4" />
  <text x="548" y="131" text-anchor="middle" font-size="15" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">0x104</text>

  <text x="184" y="170" text-anchor="middle" font-size="11.5" fill="var(--foreground)">
    <tspan font-family="var(--font-mono)" font-weight="600">n</tspan>
    <tspan fill="var(--muted-foreground)"> (int · 4 字节)</tspan>
  </text>
  <text x="548" y="170" text-anchor="middle" font-size="11.5" fill="var(--foreground)">
    <tspan font-family="var(--font-mono)" font-weight="600">p</tspan>
    <tspan fill="var(--muted-foreground)"> (int* · 8 字节)</tspan>
  </text>

  <path d="M 544 178 Q 366 222 188 180" fill="none" stroke="var(--info)" stroke-width="1.6" marker-end="url(#cs50-ptr-deref)" />
  <text x="366" y="228" text-anchor="middle" font-size="11.5" fill="var(--info)">
    <tspan font-family="var(--font-mono)" font-weight="600">*p</tspan> 顺着 0x104 找到 n，读写里面的 50
  </text>
</svg>
```

刚开始看指针最容易晕的，是 `*` 放在两个地方意思不一样：

```c
int *p = &n;   // 声明语句里的 *：表示 p 是指向 int 的指针
*p = 60;       // 表达式里的 *：顺着 p 存的地址改写 n
```

不少教材把 `*` 贴在左边写成 `int* p`，看着更顺眼，好像变量 `p` 的类型就是 `int*`。但 C 的真实语法把 `*` 绑在右边的变量名上，一行连写两个变量就能看出来：

```c
int* a, b;   // 只有 a 是指针，b 只是普通 int
int *a, *b;  // 两个都是指针
```

平时一行只声明一个变量，就不会踩这个坑；`style50` 遵循 LLVM 规则，也会把 `*` 靠右排成 `int *p`。

## 传值还是传地址

C 语言的函数参数默认按值传递，调用时会把实参拷贝一份放进新栈帧。下面这种 `swap` 换的只是局部副本，函数返回后，外面的 `x` 和 `y` 不会变：

```c
void swap(int a, int b)
{
    int tmp = a;
    a = b;
    b = tmp;
}
```

想在函数里改外面的变量，要把地址传进去，再通过 `*` 解引用去改原内存：

```c
void swap(int *a, int *b)
{
    int tmp = *a;
    *a = *b;
    *b = tmp;
}
```

调用时写成 `swap(&x, &y)`，`a` 和 `b` 存着 `x` 与 `y` 的真实地址，改 `*a` 和 `*b` 改的就是调用方里的原值。`scanf("%i", &n)` 需要加 `&` 也是这个原因。

## 为什么指针要带类型

既然 64 位机器上所有地址都占 8 字节，指针却还要分 `char *`、`int *` 和 `double *`，是因为地址只标出了起点：

- **读多少字节、怎么解释**：`char *` 从起点读 1 字节，`int *` 读 4 字节，`double *` 读 8 字节
- **`p + 1` 跨几步**：`char *` 加 1 地址加 1，`int *` 加 1 地址加 4，正好落到数组下一个元素

CS50x 里一直用的 `string`，在 `<cs50.h>` 里其实就是一行 `typedef char *string;`。变量只存首字符地址，所以 `s == t` 比的永远只是地址，比文字内容要用 `strcmp`。

## 栈、堆和只读常量区

C 程序跑起来后，数据按写法落在不同的内存区：

- **只读常量区**：`"HI!"` 这类字符串字面量只读不可写
- **全局区**：函数外声明的数组如 `node *table[N];` 启动时自动清零，全程存活
- **栈（Stack）**：函数的参数和局部变量放这里，函数 `return` 后空间立即失效
- **堆（Heap）**：`malloc` 和 `realloc` 借来的内存，跨函数依然有效，直到调用 `free`

同样写一个 `"HI!"`，写法差两个符号，能不能修改就不一样：

```c
const char *a = "HI!";  // 指向只读常量区，改写是未定义行为，加 const 让编译器提前拦住
char b[] = "HI!";       // 在栈上开辟 4 字节数组并拷贝内容，改 b[0] 完全合法
```

同理，在函数里新建的局部数组 `char buf[64];` 不能直接 `return buf;`，因为函数一返回，那块栈内存就已经退还给系统。需要把新造的数据带出函数时，用 `malloc` 放到堆上再返回指针，由调用方用完后 `free`。

## 释放堆内存与 ASan 报错

堆上的内存不用等函数返回，要自己写 `free` 归还，但也容易因为释放顺序写反踩空。比如写 `speller` 释放链表时，如果先把当前节点放掉，下一行再去取 `cursor->next` 就会读到已归还的内存：

```c
// ❌ 先释放再取下一跳，读到了已归还的内存
while (cursor != NULL)
{
    free(cursor);
    cursor = cursor->next;
}

// ✅ 先存下当前节点再挪走 cursor，最后安全释放
while (cursor != NULL)
{
    node *tmp = cursor;
    cursor = cursor->next;
    free(tmp);
}
```

在本地开 AddressSanitizer 编译时，只要踩中上面那种写法，程序会立刻停下，打出一份很清楚的两段式线索：

```text
ERROR: AddressSanitizer: heap-use-after-free on address 0x602000000038
READ of size 8 at 0x602000000038 thread T0
    #0 0x104a1b820 in unload dictionary.c:94
freed by thread T0 here:
    #0 0x104c51240 in free ...
    #1 0x104a1b7f8 in unload dictionary.c:93
```

上面标出第 94 行读了失效指针，下面 `freed by` 直接告诉你它早在第 93 行就被释放了，对照两行号很快就能修好。另外还没指向有效目标的指针先初始化成 `NULL`，`free(p)` 之后也顺手写一句 `p = NULL`，就不容易误把悬空地址传进下一次读取。

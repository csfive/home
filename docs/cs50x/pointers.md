# 怎么理解指针

指针就是存内存地址的变量。看懂地址怎么传、类型怎么决定步长，以及栈和堆各自管什么，写 C 时的绝大多数内存报错都能迎刃而解。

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

## 地址与 `int *p`

声明 `int n = 50;` 时，系统在内存里划出 4 个连续字节存 `50`。指针变量 `p` 自己同样占一块内存（64 位系统上是 8 字节），区别在于里面存的是地址，用 `%p` 按十六进制打印。

语法里最容易看晕的是 `*` 在两个位置含义不同：

```c
int *p = &n;   // 声明语句里的 *：表示 p 是指向 int 的指针
*p = 60;       // 表达式里的 *：顺着 p 存的地址改写 n
```

很多教材把 `*` 贴在左边写成 `int* p`，从理解上更直观（变量 `p` 的类型是 `int*`），但 C 的真实语法把 `*` 绑在右边的变量名上。只要在一行里连写两个变量，差别立刻就出来了：

```c
int* a, b;   // 只有 a 是指针，b 只是普通 int
int *a, *b;  // 两个都是指针
```

平时一行只声明一个变量，就不会踩这个坑；`style50` 遵循 LLVM 规则，会把 `*` 靠右排成 `int *p`。

## 为什么指针要带类型

既然 64 位机器上所有地址都占 8 字节，指针却偏要分 `char *`、`int *` 和 `double *`，是因为地址只标出了起点：

- **读多少字节、怎么解释**：`char *` 从起点读 1 字节，`int *` 读 4 字节，`double *` 读 8 字节
- **`p + 1` 跨几步**：`char *` 加 1 地址加 1，`int *` 加 1 地址加 4，正好落到数组下一个元素

CS50x 里一直用的 `string` 类型，在 `<cs50.h>` 里其实就是一行 `typedef char *string;`。变量只存首字符地址，所以 `s == t` 比较的永远只是地址，比内容要用 `strcmp`。

## 栈、堆和只读常量区

C 程序跑起来后，数据按写法落在不同的内存区：

- **只读常量区**：`"HI!"` 这类字符串字面量只读不可写
- **全局区**：函数外声明的数组如 `node *table[N];` 启动时自动清零，全程存活
- **Stack（栈）**：函数的参数和局部变量放这里，函数 `return` 后栈帧空间立即失效
- **Heap（堆）**：`malloc` 和 `realloc` 借来的内存，跨函数依然有效，直到调用 `free`

同样写一个 `"HI!"`，写法差两个符号，能不能修改就不一样：

```c
char *a = "HI!";   // a 在栈上，指向只读常量区，写 a[0] = 'h' 直接段错误
char b[] = "HI!";  // b 在栈上开辟 4 字节数组并拷贝内容，改 b[0] 完全合法
```

同样道理，在函数里新建的局部数组 `char buf[64];` 不能直接 `return buf;`，因为函数一返回那块栈内存就已经退还给系统。需要把新造的数据带出函数时，必须用 `malloc` 放到堆上再返回指针，并由调用方在用完后 `free`。

## `realloc`、链表顺序与 ASan

操作堆内存时有三个地方最容易写错：

```c
// ① realloc 失败时旧指针依然有效，用 tmp 先接住再覆盖，否则旧内存地址会丢
int *tmp = realloc(list, 4 * sizeof(int));
if (tmp == NULL)
{
    free(list);
    return 1;
}
list = tmp;
```

```c
// ② 链表头插：先让新节点牵住旧链表，再移动头指针
n->next = list;
list = n;
```

```c
// ③ 释放链表：先存下下一跳再 free，否则会读到已归还的内存
node *cursor = list;
while (cursor != NULL)
{
    node *tmp = cursor;
    cursor = cursor->next;
    free(tmp);
}
```

释放完哈希表桶链后顺手补一句 `table[i] = NULL;`，能避免再次调用释放函数时重复释放同一块内存。平时本地开 AddressSanitizer 编译时，只要踩中提前读取已释放内存，程序会立刻停下并给出两段行号：

```text
ERROR: AddressSanitizer: heap-use-after-free on address 0x602000000038
READ of size 8 at 0x602000000038 thread T0
    #0 0x104a1b820 in unload dictionary.c:94
freed by thread T0 here:
    #0 0x104c51240 in free ...
    #1 0x104a1b7f8 in unload dictionary.c:93
```

上面标出在哪里读了失效指针，下面 `freed by` 紧接着标出它是在哪一行被提前释放的，对照行号就能直接定位。

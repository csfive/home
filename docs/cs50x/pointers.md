# 怎么理解指针

指针就是存内存地址的变量，通过 `&` 取出变量所在的位置，再通过 `*` 顺着地址直接读写那块内存里的值。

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

## 地址与解引用

程序运行起来后，内存可以看成一整排按字节编号的格子，每个格子都有唯一的十六进制编号，这就是**内存地址**。声明 `int n = 50;` 时，系统在内存里划出 4 个连续字节，把 `50` 存进去。

指针变量 `p` 自己同样占一块内存（64 位系统上是 8 字节），区别只在于里面放的是一串地址：

```c [pointer.c]
#include <stdio.h>

int main(void)
{
    int n = 50;
    int *p = &n;

    printf("n  = %i\n", n);   // 50
    printf("&n = %p\n", &n);  // 例如 0x16b4f34bc
    printf("p  = %p\n", p);   // 与 &n 相同
    printf("*p = %i\n", *p);  // 50
    return 0;
}
```

- `&n`：取地址运算符，拿到 `n` 在内存里的起始编号
- `%p`：`printf` 打印指针地址用的占位符，按十六进制输出
- `*p`：解引用运算符，顺着 `p` 里存的地址跳过去，读写那个位置上的值

指针语法最容易把人绕晕的地方，在于**同一个 `*` 符号在两个位置含义完全不同**：

```c
int *p = &n;   // 声明语句里的 *：说明 p 是指向 int 的指针变量
*p = 60;       // 表达式里的 *：顺着 p 存的地址改写 n，此时 n 变成 60
```

## `int* p` 还是 `int *p`

编译器完全不在乎 `*` 左右有没有空格，`int* p;`、`int *p;` 和 `int * p;` 编译出的结果一模一样。两种写法背后其实是两种看待指针的视角：

- **写成 `int* p`（类型视角）**：把 `int*` 看成一个完整的类型名，就像 `int`、`char` 一样，读作「变量 `p` 的类型是 `int*`」，概念上最直观
- **写成 `int *p`（用法视角）**：这是 C 语言早期留下的习惯，意思是「对 `p` 解引用之后，`*p` 的类型是 `int`」

为什么很多 C 教材和工具仍然坚持写 `int *p`，因为 C 语言的语法规则确实把 `*` 绑在右边的变量名上。只要在一行里同时声明两个变量，差异马上暴露出来：

```c
int* a, b;   // 容易误以为两个都是指针，实际只有 a 是 int*，b 只是普通 int
int *a, *b;  // 两个变量都是 int*
```

平时心里完全可以把 `int*` 当作一种独立类型来理解，写代码时遵守一条简单习惯就能避开上面的坑：

- 一行只声明一个变量，不把多个指针和普通变量挤在同一行
- 在 CS50x 里提交作业时，`style50` 遵循 LLVM 的格式化规则，默认会把 `*` 靠右排成 `int *p`，交给 `clang-format` 自动处理即可

## 为什么指针要带类型

既然 64 位机器上所有地址都占 8 字节，为什么不能统一写成一种 `pointer` 类型，非要区分 `int*`、`char*` 和 `double*`？因为地址只标出了**起点**，类型决定了编译器该怎么读写从这个起点往后的字节：

- **决定读多少字节、怎么解释**：同样从 `0x104` 开始，`char*` 只读 1 个字节按字符解释，`int*` 读 4 个字节按整数解释，`double*` 读 8 个字节按浮点数解释
- **决定 `p + 1` 往前跨几步**：指针做加减法时会自动按目标类型大小移动，`char*` 加 1 地址加 1，`int*` 加 1 地址加 4，正好指向数组的下一个元素

## 字符串与传地址

CS50x 里前几周一直在用的 `string` 类型，在 `<cs50.h>` 里其实就是一行类型别名：

```c
typedef char *string;
```

所以 `string s = "HI!"` 其实就是 `char *s = "HI!"`，变量 `s` 只存首字符 `'H'` 的地址，打印时从这里往后读，遇到 `'\0'` 就停。既然存的是地址，直接用 `==` 比较的也就只是地址，要比较内容得用 `strcmp`。

另一个常见场景是让函数修改外部变量。C 语言调用函数默认把实参**复制一份**传进去，直接交换形参动不了外面的值；把地址传进去，函数就能顺着地址改写原来的内存：

```c
void swap(int *a, int *b)
{
    int tmp = *a;
    *a = *b;
    *b = tmp;
}
```

调用时写成 `swap(&x, &y);`，`a` 和 `b` 分别拿着 `x` 与 `y` 的地址，函数体里通过 `*a` 和 `*b` 直接改写了调用方栈帧里的变量。

## 空指针与野指针

声明指针后如果不给它赋初值，里面残留的是内存里上次剩下的随机数字，这就是**野指针**。对野指针执行 `*p` 去读写一个未知地址，程序轻则立刻段错误崩溃，重则悄悄改坏别处的数据。

- 暂时没有指向目标的指针，声明时先初始化为 `NULL`
- 解引用外部传入或动态申请的指针前，先检查 `if (p == NULL)`
- 用 `free(p)` 归还内存后，顺手把 `p = NULL` 避免后续误用

前面这些地址都在栈上或堆上按不同规则管理，动态申请的生命周期与链表操作里的常见报错见下一篇 [栈、堆与常见内存错误](/cs50x/memory) 。

# 怎么理解指针

指针就是存内存地址的变量。理解它最顺手的办法，是直接把 `int*` 看成一种独立类型：就像 `int` 存整数、`char` 存字符，`int*` 就是专门存「`int` 地址」的类型。

## 把 `int*` 当成一种类型

程序跑起来后，内存是一整排按字节编号的格子，每个格子的十六进制编号就是内存地址。声明 `int n = 50;` 时，系统划出 4 个连续字节存 `50`；声明 `int* p = &n;` 时，系统同样给 `p` 开一块内存（64 位系统上是 8 字节），只是里面放的是 `n` 的起始地址。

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

跑一遍最小例子：

```c [pointer.c]
#include <stdio.h>

int main(void)
{
    int n = 50;
    int* p = &n;

    printf("n  = %i\n", n);   // 50
    printf("&n = %p\n", &n);  // 例如 0x16b4f34bc
    printf("p  = %p\n", p);   // 与 &n 相同
    printf("*p = %i\n", *p);  // 50
    return 0;
}
```

- `&n`：取地址，拿到 `n` 在内存里的起始编号
- `%p`：`printf` 打印地址的占位符，按十六进制输出
- `*p`：解引用，顺着 `p` 里存的地址跳过去，读写那个位置上的值

把 `int*` 看成类型之后，声明和使用里的 `*` 就不容易混了：

```c
int* p = &n;   // 声明：p 的类型是 int*，里面存的是 n 的地址
*p = 60;       // 使用：顺着 p 存的地址改写 n，此时 n 变成 60
```

## 为什么很多代码写成 `int *p`

编译器不在乎 `*` 左右有没有空格，`int* p;`、`int *p;` 和 `int * p;` 编译出来完全一样。只是两种写法对应两种视角：

- `int* p`（类型视角）：直接读作「`p` 的类型是 `int*`」，理解概念最直观
- `int *p`（用法视角）：意思是「对 `p` 解引用后，`*p` 的类型是 `int`」

C 教材和格式化工具习惯写 `int *p`，是因为语法上 `*` 绑在右边的变量名上。一行里同时声明两个变量时，差别就出来了：

```c
int* a, b;   // 只有 a 是 int*，b 只是普通 int
int *a, *b;  // 两个都是 int*
```

平时心里完全可以把 `int*` 当成一种类型来想，只要一行只声明一个变量就不会踩坑。提交 CS50x 作业时，`style50` 会把 `*` 靠右排成 `int *p`，交给 `clang-format` 自动处理就行。

## 为什么指针要带类型

64 位系统上所有地址都占 8 字节，指针却还要分 `char*`、`int*` 和 `double*`，是因为地址只标出了起点，类型决定了后面怎么读：

- 读多少字节、怎么解释：从 `0x104` 开始，`char*` 读 1 字节按字符解释，`int*` 读 4 字节按整数解释，`double*` 读 8 字节按浮点数解释
- `p + 1` 跨几步：`char*` 加 1 地址加 1，`int*` 加 1 地址加 4，正好落到数组下一个元素

## 字符串与传地址

CS50x 里一直用的 `string`，在 `<cs50.h>` 里其实就是一行类型别名：

```c
typedef char *string;
```

所以 `string s = "HI!"` 本质上是 `char* s = "HI!"`，`s` 里只存首字符 `'H'` 的地址，打印时往后一直读到 `'\0'` 为止。既然存的是地址，直接用 `==` 比的也就只是地址，比内容要用 `strcmp`。

另一个常见用法是在函数里改外面的变量。C 调用函数默认把实参复制一份传进去，直接交换形参动不了原值；把地址传进去，就能顺着地址改写原内存：

```c
void swap(int* a, int* b)
{
    int tmp = *a;
    *a = *b;
    *b = tmp;
}
```

调用时写成 `swap(&x, &y);`，`a` 和 `b` 拿着 `x` 与 `y` 的地址，函数里改 `*a` 和 `*b` 改的就是外面的 `x` 和 `y`。

## 空指针与野指针

声明指针后不赋初值，里面残留的是内存里的随机值，这就是野指针。拿野指针做 `*p` 读写未知地址，程序轻则段错误崩溃，重则改坏别处的数据。

- 暂时没有指向目标的指针，声明时初始化为 `NULL`
- 解引用外部传入或 `malloc` 返回的指针前，先检查 `if (p == NULL)`
- 用 `free(p)` 释放内存后，顺手写一句 `p = NULL`，防止后面误用失效地址

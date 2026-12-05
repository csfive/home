# 哈希函数为什么要乘 `31`

在 `speller` 里把桶数从 `26` 扩到 `100003`、把首字母哈希改成逐字符乘 `31` 累加，同一份 17756 词的文本，`check` 耗时直接从 0.49 秒降到了 0.01 秒。

```svg-diagram
<svg viewBox="0 0 680 246" role="img" aria-label="纯 ASCII 求和与乘 31 多项式哈希分桶及耗时对比示意图" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-hash-warn" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--warning)" />
    </marker>
    <marker id="cs50-hash-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
  </defs>

  <rect x="16" y="16" width="388" height="214" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="210" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">1. 字母相同顺序不同时，乘 31 才能打散</text>

  <text x="34" y="74" font-size="11" font-weight="600" fill="var(--warning)">只相加（sum += c）</text>
  <rect x="34" y="84" width="84" height="28" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.2" />
  <text x="76" y="103" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--foreground)">"cat"</text>
  <rect x="34" y="118" width="84" height="28" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.2" />
  <text x="76" y="137" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--foreground)">"act"</text>

  <line x1="122" y1="98" x2="188" y2="112" stroke="var(--warning)" stroke-width="1.5" marker-end="url(#cs50-hash-warn)" />
  <line x1="122" y1="132" x2="188" y2="118" stroke="var(--warning)" stroke-width="1.5" marker-end="url(#cs50-hash-warn)" />

  <rect x="194" y="96" width="194" height="38" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.3" />
  <text x="291" y="119" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--warning)">312 · 撞进同一个桶</text>

  <text x="34" y="170" font-size="11" font-weight="600" fill="var(--success)">乘 31 累加（sum = sum * 31 + c）</text>
  <rect x="34" y="180" width="84" height="28" rx="6" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="76" y="199" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--foreground)">"cat"</text>
  <line x1="122" y1="194" x2="152" y2="194" stroke="var(--success)" stroke-width="1.5" marker-end="url(#cs50-hash-ok)" />
  <rect x="158" y="180" width="70" height="28" rx="6" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="193" y="199" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--success)">98262</text>

  <rect x="242" y="180" width="66" height="28" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="275" y="199" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--foreground)">"act"</text>
  <line x1="312" y1="194" x2="332" y2="194" stroke="var(--success)" stroke-width="1.5" marker-end="url(#cs50-hash-ok)" />
  <rect x="336" y="180" width="54" height="28" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="363" y="199" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--info)">96401</text>

  <rect x="422" y="16" width="242" height="214" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="543" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">2. 实测 check 耗时对比</text>
  <text x="543" y="60" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">143091 词词典 · lalaland.txt</text>

  <text x="444" y="102" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">N = 26（首字母）</text>
  <rect x="444" y="112" width="164" height="22" rx="5" fill="var(--warning)" opacity="0.85" />
  <text x="616" y="128" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--warning)">0.49s</text>

  <text x="444" y="168" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">N = 100003（* 31）</text>
  <rect x="444" y="178" width="8" height="22" rx="4" fill="var(--success)" />
  <text x="462" y="194" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--success)">0.01s</text>
</svg>
```

## 为什么不能只把字母加起来

如果直接把所有字母的 ASCII 码相加，`"cat"`、`"act"` 和 `"tac"` 加出来的总和全都是 `312`，只要用同一套字母组合拼出来的词都会撞进同一条链表里。

在每一步把前面算出的累计值先乘一个固定倍数 $P$ 再加上当前字母，相当于把单词当成一个 $P$ 进制的大整数来展开：

$$
\text{hash}(\text{"cat"}) = 'c' \cdot P^2 + 'a' \cdot P + 't'
$$

每个位置分配到的权重不一样，字母顺序只要对调，算出来的整数就会彻底拉开距离。

## 为什么选奇质数而不是 `10` 或 `32`

选乘法基数 $P$ 时，首先必须避开偶数和 $2$ 的幂次方，原因在二进制移位上：

- **不能选 `2`、`16`、`32` 这类 $2$ 的幂**：在二进制里乘 `32` 等价于整体左移 $5$ 位，高位字符很快被挤出整数上限，低位最后几个比特又只受最后一个字母影响，尾号相同的词容易扎堆碰撞
- **要选奇质数**：奇质数与无符号整型的溢出周期 $2^{32}$ 互质，也更容易和质数桶数 $N$ 互质，溢出的高位信息回绕后不会和低位产生周期重叠

## 为什么偏偏常见 `31`

把基数落到 `31` 这个具体数字上，主要踩中了三个工程上的甜区：

- **刚好略大于 26 个英文字母**：如果乘数小于 `26`，相邻两位字母的取值范围大面积重叠；`31` 刚好够把相邻字母位拉散，又不会大到三四个字母就让前面的高位贡献早早溢出截断
- **等于 $2^5 - 1$，硬件算得极快**：编译器可以把 `sum * 31` 自动改写成一次左移加一次减法，也就是 `(sum << 5) - sum`，比普通乘法指令更省开销
- **长期实测的经验稳妥值**：包括 K&R C 教材和早期 Java `String` 源码都用了 `31`，换成相近的 `33`、`37`、`131` 效果同样很好

```c
unsigned int hash(const char *word)
{
    unsigned int sum = 0;
    for (int i = 0; word[i] != '\0'; i++)
    {
        sum = sum * 31 + tolower(word[i]);
    }
    return sum % N;
}
```

这里有两个小细节顺手处理得很稳：用 `unsigned int sum` 做累加时，即使单词很长导致中途超过 32 位上限，C 标准规定无符号整数溢出属于合法的取模回绕，不会触发未定义行为；先 `tolower` 再累计，也能保证 `"Apple"` 和 `"apple"` 一定落进同一个桶里。

## 桶数 `N` 怎么挑

哈希函数分得再散，如果总共只有 `26` 个桶，14 万个词平均下来每条链表依然要挂 5500 多个节点，查找还是慢。

- **看数据量选质数桶**：词典有 14 万词时，把 `N` 设为 `100003` 这类质数，平均每条链表只剩 1 到 2 个节点，查一个词基本就是算一次哈希加一两次 `strcasecmp`
- **用空间换时间**：`node *table[100003]` 在 64 位系统上大概要占 800 KB 连续内存，用这点固定空间能把整本小说查词的总时间压进几十毫秒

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

## 哈希和查词

哈希表把所有单词分散挂进 `N` 条链表里。查词时先用 `hash(word)` 算出桶下标，顺着那一条链表比对就行，不用扫整张词典：

```c
unsigned int hash(const char *word)
{
    unsigned int sum = 0;
    for (int i = 0; word[i] != '\0'; i++)
    {
        sum = sum * 31 + tolower((unsigned char) word[i]);
    }
    return sum % N;
}

bool check(const char *word)
{
    for (node *cursor = table[hash(word)]; cursor != NULL; cursor = cursor->next)
    {
        if (strcasecmp(cursor->word, word) == 0)
        {
            return true;
        }
    }
    return false;
}
```

这里统一用 `tolower` 转小写再计算，保证 `"Apple"` 和 `"apple"` 算出相同的下标。如果词典全小写而哈希函数区分大小写，大写的单词会被送进别的空桶里找不到。

## 为什么乘 `31`

只把字母的 ASCII 码加起来，`"cat"`、`"act"` 和 `"tac"` 的结果全都是 `312`，字母相同、顺序不同的词全会撞进同一个桶。每读一个字符就把累计值先乘一个基数 $P$ 再加当前字母，相当于把单词展开成一个 $P$ 进制数：

$$
\text{hash}(\text{"cat"}) = 'c' \cdot P^2 + 'a' \cdot P + 't'
$$

每个位置上的权重不同，调换字母顺序就能把结果拉开。

挑基数 $P$ 时不能用 `2`、`16`、`32` 这类 $2$ 的幂。乘 `32` 在二进制里就是左移 $5$ 位，前面的高位很快被移出整数上限，低位最后几比特又只跟最后一个字母有关，同后缀的词容易扎堆。换成奇质数后，它和无符号整数溢出周期 $2^{32}$ 互质，溢出的高位回绕后也不会跟低位产生规律重叠。

至于为什么常写成 `31` 而不是别的奇质数，主要是两点：

- `31` 略大于 `26` 个英文字母，相邻两位字母的区间不会大面积重叠，也不会大到三四个字母就把早先字符的高位全部挤掉
- $31 = 2^5 - 1$，编译器会把 `sum * 31` 编译成 `(sum << 5) - sum`，只用一次移位加一次减法

`31` 来自 K&R C 教材和早期 Java `String` 的经典做法，换成 `33`、`37`、`131` 这类相近的奇质数效果也差不多。累加变量用 `unsigned int` 还有一个好处：在 C 里无符号整数溢出属于合法回绕，不会触发未定义行为。

## 桶数 `N` 怎么选

哈希函数分布再匀，桶总数太少也还是慢。`N = 26` 时，143091 个词挤在 26 条链表里，平均每条要走 5500 多步；把 `N` 改成质数 `100003` 后，每条链表平均只剩 1 到 2 个节点，查词时基本算一次哈希加一两次 `strcasecmp` 就结束了。

`node *table[100003]` 在 64 位系统上占约 800 KB 连续内存，用这点固定空间就把查词时间从 0.49 秒压到了 0.01 秒。

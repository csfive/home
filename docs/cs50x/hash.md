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

## 先看整张表怎么查

哈希表的核心思路是把所有单词分散挂进 `N` 条链表里。查一个单词时先算一次 `hash(word)`，就能直接定位到对应那一条短链表去比对，不用扫遍整个词典：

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

`hash` 决定了词典里的 14 万个词能分得多散，也直接决定了 `check` 的那层 `for` 循环要走几步。这里把字母统一先用 `tolower` 转小写，确保 `"Apple"` 和 `"apple"` 算出来的桶号一模一样；如果词典里全是小写而忘记统一大小写，大写的文本词就会被送进完全不同的空桶里。

## 为什么不能只把字母加起来

如果写成只把每个字母 ASCII 码相加的 `sum += tolower(word[i])`，`"cat"`、`"act"` 和 `"tac"` 加出来的总和全都是 `312`。换句话说，只要字母组成相同、只是排列顺序不同，算出来的桶下标就必然相撞。

每读到一个新字符时，把前面算出的累计值先乘一个固定倍数 $P$ 再相加，本质上是把单词当成一个 $P$ 进制的大整数来展开：

$$
\text{hash}(\text{"cat"}) = 'c' \cdot P^2 + 'a' \cdot P + 't'
$$

每个位置被乘上了不同的次幂权重，只要把两个字母对调位置，结果就会彻底拉开。

## 为什么选奇质数而不是 `10` 或 `32`

选乘法倍数 $P$ 时，必须避开偶数和 $2$ 的幂，原因在二进制移位上：

- **不能选 `2`、`16`、`32` 等 $2$ 的幂**：乘 `32` 等价于把二进制整体左移 $5$ 位，早期字符会很快被挤出整数高位，最低几位又只受最后一个字母影响，尾号相同的词容易扎堆碰撞
- **要选奇质数**：奇质数与 `unsigned int` 的溢出周期 $2^{32}$ 互质，也更容易和质数桶数 `N` 互质，哪怕长单词中途产生高位回绕，也不会和低位产生规律性重叠

`sum` 声明成 `unsigned int` 还有一个好处：C 标准规定无符号整数溢出属于合法的取模回绕，不会触发未定义行为，长单词累加越界也可以放心算下去。

## 为什么偏偏常见 `31`

把基数挑成 `31` 而不是其他奇质数，主要是三点顺手的平衡：

- 略大于 26 个英文字母，相邻两位字母的编码区间不重叠，又不会大到三四个字母就把高位贡献挤出 `unsigned int`
- 刚好等于 $2^5 - 1$，编译器会自动把 `sum * 31` 优化成 `(sum << 5) - sum`，只用一次移位加一次减法就能算完
- 包括 K&R C 教材和早期 Java `String` 在内的大量工程实践都验证过它的分布表现，换成相近的 `33`、`37`、`131` 效果同样很好

## 桶数 `N` 怎么挑

哈希函数分得再散，如果桶总数太小，平均每条链表还是太长。

- **按词典规模选质数**：词典只有 26 个桶时，143091 个词平均每条链表要挂 5500 多个节点；把 `N` 扩到质数 `100003` 后，每条链表平均只剩 1 到 2 个节点，查一个词基本是一次哈希加一两次字符串比对
- **用可控空间换时间**：`node *table[100003]` 在 64 位系统上大约占用 800 KB 连续内存，用这点固定开销换取总查询耗时从 0.49 秒压到 0.01 秒，非常划算

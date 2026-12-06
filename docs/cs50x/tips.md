# 写 C 时的几个细节

前五周写作业时碰到过几处容易踩坑的小细节：小数算不准、整数相除被截断、图片读写少一个字母就跨平台出错，还有哈希函数为什么常乘 `31`。把这几个放在一起，方便以后忘了回头翻一眼。

## 小数精度与整数截断

把 `0.1 + 0.2` 打印到小数点后 20 位（`%.20f`），屏幕印出来的是 `0.30000000000000004441`。就像十进制里写不尽 `1 / 3` 一样，很多十进制看着很整的小数换算成二进制是无限循环小数，存进有限位数的 `float` 或 `double` 时只能保留近似值，所以直接拿 `== 0.3` 去比结果多半是假。

平时算钱或找零时干脆别碰小数，直接换算成最小单位美分用整数算，这个问题在后面的 Python 和 SQLite 里也一样会遇到。

另外两个常见细节是整数除法和大数范围：两个 `int` 相除会直接丢掉小数部分（`7 / 2` 得到 `3`），想四舍五入得先转成浮点再用 `round()`；遇到超过 21 亿的大数（比如 16 位卡号），在 64 位 macOS 和 Linux 上用 `long` 配 `%li` 就够，如果需要兼容 Windows（其 `long` 只有 32 位），改用 `long long` 或 `int64_t`。

## 为什么读写图片要多加一个 `b`

在 macOS 和 Linux 上用 `fopen(name, "r")` 读图片或音频，跑起来和 `"rb"` 看不出差别；可同一份代码放到 Windows 上就可能把图片写坏。

因为 Windows 下的文本模式会做两件事：读到字节 `0x1A` 时会以为提前到了文件末尾，写入 `0x0A` 时又会自动多补一个 `0x0D` 凑成 `\r\n` 换行。处理图片、音频或磁盘镜像时写成 `"rb"` 和 `"wb"`，就是告诉系统不要做文本转换，让字节原样进出。

写 `recover` 顺手拼 `"000.jpg"` 这种编号文件名时，也要把教材里老旧的 `sprintf` 换成带长度上限的 `snprintf`：

```c
char filename[8];
snprintf(filename, sizeof(filename), "%03i.jpg", count++);
```

macOS 开了 `-Werror` 后会在编译阶段直接拦截不带上限的 `sprintf`；传入 `sizeof(filename)` 后，`snprintf` 会按数组大小截断，并永远留出最后一个字节存放 `'\0'`。

## 哈希函数为什么常乘 `31`

写 `speller` 词典查重时，如果只把单词里每个字母的 ASCII 码相加，`"cat"`、`"act"` 和 `"tac"` 全都加出 `312`，同字母不同顺序的词全撞进同一条链表里。每读到一个字符就把累计值先乘一个数再相加，相当于把单词当成 `31` 进制的大数字，每个位置的权重不同，顺序一调结果马上散开：

```svg-diagram
<svg viewBox="0 0 680 236" role="img" aria-label="字符直接相加导致碰撞与乘 31 多项式哈希散开到不同桶的对比" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-tips-warn" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--warning)" />
    </marker>
    <marker id="cs50-tips-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
  </defs>

  <rect x="16" y="16" width="314" height="162" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="173" y="40" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--foreground)">直接相加 · <tspan font-family="var(--font-mono)" fill="var(--warning)">sum += c</tspan></text>

  <rect x="34" y="58" width="58" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="63" y="74" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">"cat"</text>
  <rect x="34" y="92" width="58" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="63" y="108" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">"act"</text>
  <rect x="34" y="126" width="58" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="63" y="142" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">"tac"</text>

  <path d="M 94 70 L 184 102" fill="none" stroke="var(--warning)" stroke-width="1.4" marker-end="url(#cs50-tips-warn)" />
  <path d="M 94 104 L 184 104" fill="none" stroke="var(--warning)" stroke-width="1.4" marker-end="url(#cs50-tips-warn)" />
  <path d="M 94 138 L 184 106" fill="none" stroke="var(--warning)" stroke-width="1.4" marker-end="url(#cs50-tips-warn)" />

  <rect x="190" y="76" width="122" height="56" rx="8" fill="var(--background)" stroke="var(--warning)" stroke-width="1.4" />
  <text x="251" y="100" text-anchor="middle" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--warning)">bucket [312]</text>
  <text x="251" y="120" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">同字母全撞成一条链</text>

  <rect x="350" y="16" width="314" height="162" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="507" y="40" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--foreground)">多项式散列 · <tspan font-family="var(--font-mono)" fill="var(--success)">sum * 31 + c</tspan></text>

  <rect x="368" y="58" width="58" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="397" y="74" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">"cat"</text>
  <rect x="368" y="92" width="58" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="397" y="108" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">"act"</text>
  <rect x="368" y="126" width="58" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="397" y="142" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">"tac"</text>

  <line x1="428" y1="70" x2="500" y2="70" stroke="var(--success)" stroke-width="1.4" marker-end="url(#cs50-tips-ok)" />
  <line x1="428" y1="104" x2="500" y2="104" stroke="var(--success)" stroke-width="1.4" marker-end="url(#cs50-tips-ok)" />
  <line x1="428" y1="138" x2="500" y2="138" stroke="var(--success)" stroke-width="1.4" marker-end="url(#cs50-tips-ok)" />

  <rect x="506" y="58" width="140" height="24" rx="5" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="576" y="74" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--success)">98262 % N</text>
  <rect x="506" y="92" width="140" height="24" rx="5" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="576" y="108" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--success)">96402 % N</text>
  <rect x="506" y="126" width="140" height="24" rx="5" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="576" y="142" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--success)">114582 % N</text>

  <rect x="16" y="190" width="648" height="32" rx="8" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <text x="340" y="210" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">31 是奇质数且 <tspan font-family="var(--font-mono)" fill="var(--foreground)">31 = 2⁵ - 1</tspan>（<tspan font-family="var(--font-mono)" fill="var(--foreground)">(sum &lt;&lt; 5) - sum</tspan>），避免 32 左移把高位清零</text>
</svg>
```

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
```

基数不能选顺手的 `32`：在 32 位无符号整数里，$32^7 = 2^{35} \equiv 0 \pmod{2^{32}}$，乘到第 7 次左移后，早先字母的贡献会被彻底清零，长词的哈希值最后只剩末尾几个字母起作用。选 `31` 这个奇质数既刚好略大于 26 个字母、与 $2^{32}$ 互质不会清零高位，又因为 $31 = 2^5 - 1$，编译器可以直接优化成一次左移加一次减法 `(sum << 5) - sum`。

把 `speller` 的桶数 `N` 从 `26` 扩到质数 `100003`（约占 800 KB 内存）再配上这个哈希，检查一本 17756 词的小说耗时从 `0.49s` 降到了 `0.01s`。

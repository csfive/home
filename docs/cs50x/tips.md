# 写 C 时的几个细节

前五周写作业时碰到过几处看着反直觉的 C 细节：小数算不对、图片少写一个字母就跨平台崩掉、字符串哈希非要乘 `31`，放在一起刚好当份轻量速查。

```svg-diagram
<svg viewBox="0 0 680 214" role="img" aria-label="C 语言除法截断、snprintf 缓冲区边界与乘 31 哈希散列对照" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="16" width="204" height="182" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="118" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">整数与浮点</text>
  <rect x="34" y="64" width="168" height="32" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="118" y="85" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--info)">7 / 2 == 3</text>
  <rect x="34" y="108" width="168" height="32" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.2" />
  <text x="118" y="129" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--warning)">0.1 + 0.2 != 0.3</text>
  <text x="118" y="166" text-anchor="middle" font-size="11" fill="var(--muted-foreground)">先转浮点再除，金额改存整数</text>

  <rect x="238" y="16" width="204" height="182" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="340" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">文件与缓冲区</text>
  <rect x="256" y="64" width="168" height="32" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1.2" />
  <text x="340" y="85" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--foreground)">"rb" / "wb"</text>
  <rect x="256" y="108" width="168" height="32" rx="6" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="340" y="129" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--success)">snprintf(b, sizeof(b))</text>
  <text x="340" y="166" text-anchor="middle" font-size="11" fill="var(--muted-foreground)">关掉换行转换，留位给 '\0'</text>

  <rect x="460" y="16" width="204" height="182" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="562" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">哈希乘 31</text>
  <rect x="478" y="64" width="168" height="32" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.2" />
  <text x="562" y="85" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--warning)">sum += c  → 撞词序</text>
  <rect x="478" y="108" width="168" height="32" rx="6" fill="var(--background)" stroke="var(--success)" stroke-width="1.2" />
  <text x="562" y="129" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--success)">sum * 31 + c → 拉开</text>
  <text x="562" y="166" text-anchor="middle" font-size="11" fill="var(--muted-foreground)">31 = 2⁵ - 1，避开 2 的幂对齐</text>
</svg>
```

## `0.1 + 0.2` 为什么不等于 `0.3`

把 `0.1 + 0.2` 打印到小数点后 20 位（`%.20f`），屏幕印出来的竟然是 `0.30000000000000004441`。就像十进制里写不尽 `1 / 3` 一样，很多十进制看着很整的小数换算成二进制是无限循环小数，存进有限位数的 `float` 或 `double` 时只能保留近似值，所以直接拿 `== 0.3` 去比结果多半是假。

平时算钱或找零时干脆别碰小数，直接换算成最小单位美分用整数算。另外 `int` 和 `int` 相除天生会砍掉小数（`7 / 2` 变成 `3`），想四舍五入得先转成浮点再用 `round()`；超过 21 亿的大数（比如 16 位卡号）记得从一开始就用 `long` 配 `%li`。

## 为什么读写图片要多加一个 `b`

在 macOS 和 Linux 上用 `fopen(name, "r")` 读图片或音频，跑起来一切正常；可同一份代码放到 Windows 上就可能把图片写坏。

因为 Windows 下的文本模式会自作主张做两件事：读到字节 `0x1A` 时会以为提前到了文件末尾，写入 `0x0A` 时又会擅自多塞进一个 `0x0D` 凑成 `\r\n` 换行。处理图片、音频或磁盘镜像时老实写成 `"rb"` 和 `"wb"`，就是告诉系统别动字节内容，原样进出。

顺手拼编号文件名（比如 `"000.jpg"`）时，也要把教材里老旧的 `sprintf` 换成带上限的 `snprintf`：

```c
char filename[8];
snprintf(filename, sizeof(filename), "%03i.jpg", count++);
```

macOS 开了 `-Werror` 后会直接把没写长度上限的 `sprintf` 拦在编译阶段；传 `sizeof(filename)` 进去，`snprintf` 会死守数组大小，永远留好最后一个字节给 `'\0'`。

## 哈希函数为什么总爱乘 `31`

写词典查重时，如果只把单词里每个字母的 ASCII 码相加，`"cat"`、`"act"` 和 `"tac"` 全都加出 `312`，同字母不同顺序的词全撞进同一条链表里。

每读到一个字符就把累计值先乘一个数再相加，相当于把单词当成 `31` 进制的大数字，每个位置的字母权重大不一样，顺序一调结果马上散开：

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

基数不能选 `32` 这类 $2$ 的幂，因为二进制左移 5 位会把早先字母迅速挤出高位；选 `31` 这个奇质数既刚好略大于 26 个字母、和无符号溢出周期互质，又因为 $31 = 2^5 - 1$，编译器会自动偷懒拆成一次左移加一次减法 `(sum << 5) - sum`。

把 `speller` 的桶数 `N` 从 `26` 扩到质数 `100003`（约占 800 KB 内存）再配上这个哈希，查一本 17756 词的小说耗时直接从 `0.49s` 压到了 `0.01s`。

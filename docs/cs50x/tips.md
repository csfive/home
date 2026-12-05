# 写 C 时的几个细节

前五周写题时踩过几处容易遗漏的 C 语言细节：整数截断与浮点误差、二进制模式加 `b` 和 `snprintf`，以及哈希函数为什么常乘 `31`。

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

## 整数截断与浮点误差

C 里两个 `int` 相除的结果还是 `int`，`7 / 2` 会直接截断成 `3`，想留小数必须先让其中一边变成浮点（如 `(double) a / b`）。向零截断同样发生在赋值和 `return` 上，把 `4.8` 赋给 `int` 会变成 `4`，要四舍五入得调用 `<math.h>` 的 `round()`。

另外因为很多十进制小数写成二进制是无限循环小数，`0.1 + 0.2` 在计算机里实际等于 `0.30000000000000004441`，直接写 `== 0.3` 会返回假：

- **金额换算成整数**：算找零或价格时换算成最小单位美分，用 `int` 或 `long` 运算
- **大数尽早改用 `long`**：超过 21 亿（如 16 位银行卡号）时，`printf` 同步换成 `%li`
- **比较差值代替 `==`**：判断 `fabs(a - b) < 1e-6` 是否成立

## 二进制文件加 `b` 与 `snprintf`

`fopen` 的模式字母在 macOS 和 Linux 下不区分 `"r"` 和 `"rb"`，但放到 Windows 上，文本模式 `"r"` 遇到字节 `0x1A` 会提前当成文件末尾，`"w"` 还会把 `0x0A` 自动改成 `0x0D 0x0A`，直接破坏图片和音频头。处理 WAV、BMP 或镜像文件时加上 `b`（`"rb"` / `"wb"`），跨平台才不会出问题。

批量拼文件名时，旧代码常写 `sprintf(filename, "%03i.jpg", count)`。因为它不检查目标数组容量，macOS 编译器开了 `-Werror` 会直接把 `sprintf` 当废弃接口报错拦下来。工程里一律改用 `snprintf`，在第 2 个参数把整个数组大小传进去：

```c
char filename[8];
snprintf(filename, sizeof(filename), "%03i.jpg", count++);
```

`snprintf` 最多只写入 `sizeof(filename) - 1` 个字符，最后一个字节留给 `'\0'`。写 `sizeof(filename)` 比手写 `8` 更稳，后面改大数组长度也不用同步改上限。

## 哈希函数为什么乘 `31`

写 `speller` 的字符串哈希时，如果只把每个字母 ASCII 码相加，`"cat"`、`"act"` 和 `"tac"` 全都等于 `312`，会撞进同一个桶。每读一个字符把累计值先乘一个数 $P$ 再相加，相当于把单词当成 $P$ 进制大整数展开，每个位置上的字母权重就不一样了：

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

这里不能挑 `2`、`16`、`32` 这类 $2$ 的幂，因为乘 `32` 在二进制里等价于左移 $5$ 位，早先字母很快被挤出高位，最低几位又只受尾字母影响。挑 `31` 这个奇质数，既和无符号整数溢出周期 $2^{32}$ 互质、大小刚好略大于 26 个英文字母，又因为 $31 = 2^5 - 1$ 可以被编译器优化成 `(sum << 5) - sum`。

顺便把桶总数 `N` 从默认的 `26` 扩到质数 `100003`（约占 800 KB 内存）后，14 万词词典在 `lalaland.txt` 上的查词耗时直接从 `0.49s` 降到了 `0.01s`。

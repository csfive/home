# 怎么用 C 读写二进制文件

读写纯文本可以按行按字符处理，但遇到音频 WAV、位图 BMP 或磁盘镜像这类二进制文件时，需要按固定字节块原样搬运。

```svg-diagram
<svg viewBox="0 0 680 236" role="img" aria-label="512 字节块逐块读取循环与 snprintf 文件名缓冲区布局" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-bin-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
  </defs>

  <text x="20" y="30" font-size="12" font-weight="600" fill="var(--foreground)">二进制逐块搬运（while fread == 1）</text>

  <rect x="20" y="44" width="112" height="54" rx="6" fill="var(--sidebar)" stroke="var(--info)" stroke-width="1.4" />
  <text x="76" y="68" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">512 B 块 0</text>
  <text x="76" y="86" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">fread 返回 1</text>

  <rect x="138" y="44" width="112" height="54" rx="6" fill="var(--sidebar)" stroke="var(--info)" stroke-width="1.4" />
  <text x="194" y="68" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">512 B 块 1</text>
  <text x="194" y="86" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">fread 返回 1</text>

  <rect x="256" y="44" width="70" height="54" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <text x="291" y="75" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">...</text>

  <rect x="332" y="44" width="96" height="54" rx="6" fill="var(--background)" stroke="var(--warning)" stroke-width="1.3" stroke-dasharray="4 3" />
  <text x="380" y="68" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--warning)">EOF 末尾</text>
  <text x="380" y="86" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">fread 返回 0</text>

  <path d="M 464 71 L 510 71" fill="none" stroke="var(--info)" stroke-width="1.6" marker-end="url(#cs50-bin-arrow)" />
  <text x="487" y="61" text-anchor="middle" font-size="10" fill="var(--info)">复用</text>

  <rect x="518" y="44" width="142" height="54" rx="8" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.4" />
  <text x="589" y="68" text-anchor="middle" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--success)">uint8_t buf[512]</text>
  <text x="589" y="86" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">再 fwrite 到目标文件</text>

  <line x1="20" y1="118" x2="660" y2="118" stroke="var(--border)" stroke-width="1" />

  <text x="20" y="144" font-size="12" font-weight="600" fill="var(--foreground)">snprintf(filename, sizeof(filename), "%03i.jpg", count++) 的缓冲区边界</text>

  <g font-family="var(--font-mono)" font-size="13" font-weight="600" text-anchor="middle">
    <rect x="20" y="158" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="46" y="182" fill="var(--foreground)">'0'</text>
    <rect x="78" y="158" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="104" y="182" fill="var(--foreground)">'0'</text>
    <rect x="136" y="158" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="162" y="182" fill="var(--foreground)">'0'</text>
    <rect x="194" y="158" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="220" y="182" fill="var(--foreground)">'.'</text>
    <rect x="252" y="158" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="278" y="182" fill="var(--foreground)">'j'</text>
    <rect x="310" y="158" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="336" y="182" fill="var(--foreground)">'p'</text>
    <rect x="368" y="158" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="394" y="182" fill="var(--foreground)">'g'</text>
    <rect x="426" y="158" width="56" height="38" rx="6" fill="var(--sidebar)" stroke="var(--warning)" stroke-width="1.5" />
    <text x="454" y="182" fill="var(--warning)">'\0'</text>
  </g>

  <text x="20" y="218" font-size="11" fill="var(--muted-foreground)">char filename[8]：7 个可见字符 + 1 个结尾空字符</text>
  <text x="482" y="218" text-anchor="end" font-size="11" fill="var(--warning)">第 2 个参数上限留给 '\0'</text>
</svg>
```

## 先看一个完整复制程序

下面这不到 40 行的程序可以把任意文件原封不动复制一份，音频、图片和纯文本都能直接处理：

```c [cp.c]
#include <stdint.h>
#include <stdio.h>

const int BLOCK_SIZE = 512;

int main(int argc, char *argv[])
{
    if (argc != 3)
    {
        printf("Usage: ./cp src dst\n");
        return 1;
    }

    FILE *src = fopen(argv[1], "rb");
    if (src == NULL)
    {
        return 1;
    }

    FILE *dst = fopen(argv[2], "wb");
    if (dst == NULL)
    {
        fclose(src);
        return 1;
    }

    uint8_t buffer[BLOCK_SIZE];
    while (fread(buffer, BLOCK_SIZE, 1, src) == 1)
    {
        fwrite(buffer, BLOCK_SIZE, 1, dst);
    }

    fclose(dst);
    fclose(src);
    return 0;
}
```

这里有两个小细节决定了程序稳不稳：写 `uint8_t buffer[512]` 传进 `fread` 时直接写数组名 `buffer`，因为数组名本身就是首元素地址；若改用单个变量 `int16_t sample`，才要写成 `&sample`。另外第二个文件如果打开失败，退出前别忘了把第一个已经打开的 `src` 关掉。

## 读不够一块怎么停

`fread(buffer, BLOCK_SIZE, 1, src)` 的第 2、3 个参数分别是「每块多大」和「一次读几块」，返回值是**实际完整读到的块数**。

按每次读 `1` 块 512 字节来写时，只要没到文件末尾就会返回 `1`，`while` 循环一直往下走；读到文件末尾或剩下不到 512 字节时返回 `0`，循环立刻自己停下，不需要提前统计文件总大小。如果要像普通文件复制那样连最后不足一块的零头字节也保留下来，就把第 2、3 个参数倒过来：

```c
size_t n;
while ((n = fread(buffer, 1, sizeof(buffer), src)) > 0)
{
    fwrite(buffer, 1, n, dst);
}
```

一次读 `sizeof(buffer)` 个 1 字节，返回值 `n` 就是真实读到的字节数，最后残余那半块也不会丢。像 `recover` 这种本来就是按整扇区对齐切图的场景，用 `== 1` 读整块更合适。

## `"r"` 还是 `"rb"`

`fopen` 的模式字母末尾加不加 `b`，在不同操作系统上表现不同：

| 打开对象         | 建议模式        | 说明                                 |
| ---------------- | --------------- | ------------------------------------ |
| 纯文本、词典     | `"r"` / `"w"`   | 按字符或按行读写                     |
| 图片、音频、镜像 | `"rb"` / `"wb"` | 关闭换行符转换，保证每个字节原样进出 |

macOS 和 Linux 底层不区分文本与二进制流，不加 `b` 在本地一样能跑过评测。可一旦把同样的代码放到 Windows 下，文本模式 `"r"` 遇到字节 `0x1A` 会误以为文件结束，`"w"` 还会把 `0x0A` 自动改写成 `0x0D 0x0A`，直接损坏图片和音频头。碰到非文本文件顺手写上 `b`，是最稳妥的跨平台习惯。

## 拼文件名用 `snprintf`

从磁盘镜像里拆出 `000.jpg`、`001.jpg` 这类连续编号的文件名时，旧写法用 `sprintf(filename, "%03i.jpg", count)`。因为它完全不知道目标数组有多大，内容稍微超长就会踩坏栈内存，现在 macOS 编译器开了 `-Werror` 会直接拒绝编译。

改用带长度上限的 `snprintf`，把整个数组的字节数作为第 2 个参数传进去：

```c
char filename[8];
snprintf(filename, sizeof(filename), "%03i.jpg", count++);
```

`snprintf` 最多只会写入 `sizeof(filename) - 1` 个字符，最后一个字节永远留给 `'\0'`。这里传 `sizeof(filename)` 而不是手写数字 `8`，就算以后改成 `char filename[16]` 也不会忘记改上限。

## 切换文件时先关旧句柄

如果在循环里根据数据特征不断打开新文件输出，打开下一份之前一定要先把前一份关掉：

```c
if (out != NULL)
{
    fclose(out);
}
out = fopen(filename, "wb");
```

只覆盖指针变量 `out` 而不调用 `fclose`，旧的文件描述符会一直占用系统资源直到进程退出，数据缓冲区里最后一段字节也可能来不及落盘，最终在 `valgrind` 下也会报出文件描述符泄漏。

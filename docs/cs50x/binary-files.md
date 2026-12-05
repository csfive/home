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

## 复制文件

下面这段程序可以把任意文件原样复制一份，音频、图片和纯文本都能直接处理：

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

传进 `fread` 的第 1 个参数是内存地址：`buffer` 是数组名，在表达式里会自动转成首元素地址，所以直接写 `buffer`；如果读进单个变量 `int16_t sample`，就要写成 `&sample`。另外，第二个文件 `dst` 打开失败提前返回时，要先 `fclose(src)` 关掉已经打开的源文件。

## `fread` 什么时候停下

`fread(buffer, BLOCK_SIZE, 1, src)` 的第 2、3 个参数分别是每块字节数和一次读几块，返回值是实际完整读到的块数。

写成每次读 `1` 块 512 字节时，只要够 512 字节就返回 `1`，文件读完或剩下不足一块时返回 `0`，`while` 循环自己停下，不用提前统计文件大小。如果要连最后不足 512 字节的零头也复制过去，把第 2、3 个参数对调就行：

```c
size_t n;
while ((n = fread(buffer, 1, sizeof(buffer), src)) > 0)
{
    fwrite(buffer, 1, n, dst);
}
```

一次读 `sizeof(buffer)` 个 1 字节，返回值 `n` 就是真实读到的字节数，末尾残余字节也能完整写出去。像 `recover` 这种本来就是按整扇区切分数据的场景，直接用 `== 1` 读整块即可。

## `"r"` 还是 `"rb"`

`fopen` 的模式字母加不加 `b`，在不同操作系统上行为不一样：

| 打开对象         | 建议模式        | 说明                                 |
| ---------------- | --------------- | ------------------------------------ |
| 纯文本、词典     | `"r"` / `"w"`   | 按字符或按行读写                     |
| 图片、音频、镜像 | `"rb"` / `"wb"` | 关闭换行符转换，保证每个字节原样进出 |

macOS 和 Linux 不区分文本与二进制流，不加 `b` 在本地一样能跑过。但在 Windows 上，文本模式 `"r"` 遇到字节 `0x1A` 会提前当成文件结束，`"w"` 会把 `0x0A` 自动改写成 `0x0D 0x0A`，直接写坏图片和音频头。处理图片、音频和镜像时加 `b`，跨平台才不会出错。

## 拼文件名用 `snprintf`

从磁盘镜像里拆出 `000.jpg`、`001.jpg` 这类编号文件名时，以前常写 `sprintf(filename, "%03i.jpg", count)`。因为 `sprintf` 不检查目标数组容量，稍微超长就会写穿栈内存，现在 macOS 编译器开了 `-Werror` 会直接拒绝编译。

改用带长度上限的 `snprintf`，把整个数组的字节数作为第 2 个参数传进去：

```c
char filename[8];
snprintf(filename, sizeof(filename), "%03i.jpg", count++);
```

`snprintf` 最多只写入 `sizeof(filename) - 1` 个字符，最后一个字节留给 `'\0'`。这里写 `sizeof(filename)` 比手写数字 `8` 更稳，就算以后改成 `char filename[16]` 也不用记着改上限。

## 切换输出文件前先关掉旧的

在循环里按文件头连续拆出多份新文件时，打开下一份之前要先关掉前一份：

```c
if (out != NULL)
{
    fclose(out);
}
out = fopen(filename, "wb");
```

如果直接覆盖指针 `out` 而不调 `fclose`，之前打开的文件句柄会一直挂到程序结束才释放，不仅耗尽系统文件描述符上限，缓冲区的最后一批数据也可能来不及写入磁盘，在 `valgrind` 下也会直接报出文件句柄泄漏。

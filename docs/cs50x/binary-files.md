# 怎么用 C 读写二进制文件

读写纯文本可以按行按字符处理，但遇到音频 WAV、位图 BMP 或磁盘镜像这类二进制文件时，需要按固定字节块原样搬运。

```svg-diagram
<svg viewBox="0 0 680 230" role="img" aria-label="512 字节块逐块读取循环与 snprintf 文件名缓冲区布局" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-bin-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
    <marker id="cs50-bin-green" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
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

  <line x1="20" y1="120" x2="660" y2="120" stroke="var(--border)" stroke-width="1" />

  <text x="20" y="146" font-size="12" font-weight="600" fill="var(--foreground)">snprintf(filename, sizeof(filename), "%03i.jpg", count++) 的缓冲区边界</text>

  <g font-family="var(--font-mono)" font-size="13" font-weight="600" text-anchor="middle">
    <rect x="20" y="160" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="46" y="184" fill="var(--foreground)">'0'</text>
    <rect x="78" y="160" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="104" y="184" fill="var(--foreground)">'0'</text>
    <rect x="136" y="160" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="162" y="184" fill="var(--foreground)">'0'</text>
    <rect x="194" y="160" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="220" y="184" fill="var(--foreground)">'.'</text>
    <rect x="252" y="160" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="278" y="184" fill="var(--foreground)">'j'</text>
    <rect x="310" y="160" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="336" y="184" fill="var(--foreground)">'p'</text>
    <rect x="368" y="160" width="52" height="38" rx="6" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
    <text x="394" y="184" fill="var(--foreground)">'g'</text>
    <rect x="426" y="160" width="56" height="38" rx="6" fill="var(--sidebar)" stroke="var(--warning)" stroke-width="1.5" />
    <text x="454" y="184" fill="var(--warning)">'\0'</text>
  </g>

  <text x="500" y="176" font-size="11.5" fill="var(--foreground)">7 个可见字符 + 1 个结束符</text>
  <text x="500" y="194" font-size="10.5" fill="var(--muted-foreground)">char filename[8] 刚好装下</text>
  <text x="454" y="216" text-anchor="middle" font-size="10" fill="var(--warning)">截断上限看第 2 个参数</text>
</svg>
```

## `"r"` 还是 `"rb"`

调用 `fopen` 打开文件时，模式字符串末尾加不加 `b` 在不同系统上表现不一样：

| 打开对象         | 建议模式        | 说明                                           |
| ---------------- | --------------- | ---------------------------------------------- |
| 纯文本、CSV      | `"r"` / `"w"`   | 按字符或按行读取，`speller` 的词典文件属于这类 |
| 图片、音频、镜像 | `"rb"` / `"wb"` | 关闭换行符自动转换，保证每个字节原样进出       |

macOS 和 Linux 本身不区分文本模式与二进制模式，所以不加 `b` 也能通过本地和云端测试；而在 Windows 下，文本模式 `"r"` 遇到字节 `0x1A` 会提前当成文件结束，`"w"` 还会擅自把 `0x0A` 改写成 `0x0D 0x0A`，直接破坏图片或音频结构。养成看到非文本文件就加 `b` 的习惯最稳妥。

## 逐块读写的套路

标准库里的 `fread` 和 `fwrite` 接收四个参数，用来在内存和文件指针之间按固定大小搬运字节：

```c
uint8_t buffer[512];
while (fread(buffer, sizeof(buffer), 1, input) == 1)
{
    fwrite(buffer, sizeof(buffer), 1, out);
}
```

- **第 1 个参数（内存地址）**：写单一变量如 `int16_t sample` 时传 `&sample`，写数组如 `buffer` 时直接写数组名即可，因为数组名会自动退化成首元素地址
- **第 2、3 个参数（每块大小、读几块）**：写成 `fread(buffer, 512, 1, input)` 时，只有完整读够 512 字节函数才返回 `1`；文件读完或剩下的不足一块时返回 `0`，循环自动停下来，不用在外面写死文件数量上限
- **用定宽整数类型**：解析 WAV 文件头或磁盘扇区时引入 `<stdint.h>`，用 `uint8_t` 表示单字节、用 `int16_t` 表示 2 字节采样点，保证在所有平台上字节宽度一致

## 用 `snprintf` 代替 `sprintf`

批量生成 `"000.jpg"`、`"001.jpg"` 这类带编号的文件名时，旧教材里经常出现 `sprintf(filename, "%03i.jpg", count);`。因为 `sprintf` 不检查目标数组有多大，一旦格式化后的结果超过数组长度就会造成缓冲区溢出，现在 macOS 编译器开了 `-Werror` 会直接把 `sprintf` 当编译错误拦下来。

工程里改用带长度限制的 `snprintf`，在第 2 个参数把整个数组总容量传进去：

```c
char filename[8];
snprintf(filename, sizeof(filename), "%03i.jpg", count++);
```

`snprintf` 最多只会写入 `sizeof(filename) - 1` 个字符，并保证最后一个字节永远留给 `'\0'`。写 `sizeof(filename)` 比手写数字 `8` 更安全，哪怕以后把数组扩大成 `char filename[16]` 也不怕漏改上限。

## 切换文件时别漏关句柄

在循环里按文件头拆分多个输出文件时，打开下一份新文件前必须先把前一份关掉：

```c
if (out != NULL)
{
    fclose(out);
}
```

如果只不断覆盖指针变量 `out = fopen(filename, "wb");` 而不关闭旧句柄，已经打开的文件描述符会一直挂到程序退出才释放。文件数量一多会撞上系统允许同时打开的文件数上限，在内存缓冲区里的最后一段数据也可能来不及刷进磁盘，同时在 `valgrind` 里也会直接报文件描述符泄漏。

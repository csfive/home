# 正则表达式

正则表达式隔一段时间不用很容易手生，再写时往往又会踩进同一批坑里。CS50P 第 7 周的五道题（`numb3rs`、`watch`、`working`、`um`、`response`）正好把最常见的几个问题都串了一遍。

## `re.fullmatch` 与 `re.search`

Python `re` 模块里最常用的是 `re.search` 和 `re.fullmatch`：

- `re.search(pattern, s)`：在字符串任意位置找第一次匹配，适合从一段文本或 HTML 里提取子串
- `re.fullmatch(pattern, s)`：要求整条字符串从头到尾完全匹配，适合做格式校验

做整串校验时，`re.fullmatch` 比自己写 `re.search(r"^...$", s)` 更稳妥。因为默认情况下，`$` 除了匹配字符串末尾，还会匹配末尾换行符 `\n` 之前的位置；也就是说 `re.search(r"^\d+$", "123\n")` 会返回匹配成功，而 `re.fullmatch(r"\d+", "123\n")` 会干净地返回 `None`。

另外，用 `re.search` 提取内容时，配合海象运算符 `:=` 可以少写一行中间变量：

```python
if match := re.search(pattern, s):
    return match.group(1)
```

## 贪婪匹配、否定字符集与 `\b`

写 `watch` 从 HTML 里抽 YouTube 嵌入链接时，如果顺手写成 `<iframe.*src="...">`，`.*` 默认是**贪婪匹配**，会一口气吞掉中间所有字符，遇到页面里不止一个标签时，可能把后面别的标签里的 `src` 给匹配出来。

把它收紧成否定字符集 `[^>]*`（匹配除 `>` 之外的任意字符），匹配范围就被牢牢锁在当前 `<iframe ...>` 标签内部，不会跨标签乱跑：

```python
r'<iframe[^>]*\bsrc="https?://(?:www\.)?youtube\.com/embed/([a-zA-Z0-9_-]+)"'
```

写 `um` 统计单词 `"um"` 出现次数时，用 `\bum\b` 加 `re.IGNORECASE` 可以漂亮地避开 `"yummy"` 和 `"album"`。不过 `\b` 也有个容易忽略的边界：它只认字母、数字和下划线属于「词字符」（`\w`），连字符 `-` 算非词字符，所以 `\bsrc=` 在 HTML 里其实挡不住 `data-src=`。真要严格区分 HTML 属性名，在 `src` 前要求空白符 `\ssrc=` 会更准确。

## 非捕获组 `(?:...)`

正则里括号默认干两件事：分组，以及把匹配到的内容放进 `match.groups()`。当一对括号只是为了配合 `?` 或 `|` 做分组，并不需要取出里面的内容时，写成 `(?:...)` 可以让拆包干净很多。

比如上面那句 `watch` 的正则里，`(www\.)?` 如果不加 `?:`，`match.group(1)` 拿到的是 `"www."` 或 `None`，真正想要的视频 ID 反而挤到了 `group(2)`；改成 `(?:www\.)?` 以后，`match.group(1)` 直接就是视频 ID。

## 正则和代码怎么分工

初学正则时很容易想把所有规则都硬塞进一条表达式里，结果写完过两天连自己都看不懂。做完第 7 周几道题，最舒服的分工其实是三档：

- **正则只做结构拆解，数值校验交给 Python**：像 `working` 把 12 小时制转 24 小时制，正则只管把小时、分钟和 `AM`/`PM` 拆出来，范围判断交给 `to_24_hour`
- **纯模式匹配直接用正则**：像 `numb3rs` 校验 IPv4 四段 `0..255` 且不带前导零、`um` 统计整词出现次数
- **复杂行业规范直接用成熟库**：像 `response` 校验邮箱，RFC 5322 规则极其繁琐，直接调 `validators.email` 比手写正则省心也可靠得多

拿 `working.py` 拆开看，正则负责按位置把字段提出来，后面的数值范围和 `12 AM`/`12 PM` 边界全部交给普通 Python 代码：

```svg-diagram
<svg viewBox="0 0 680 222" role="img" aria-label="working.py 正则拆解捕获组并交给 Python 校验转换的分工示意图" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50p-re-info" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
    <marker id="cs50p-re-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
  </defs>

  <rect x="16" y="16" width="648" height="68" rx="10" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.2" />
  <text x="34" y="38" font-size="11" font-weight="600" fill="var(--muted-foreground)">1. 正则只负责拆结构（以起始时间为例）</text>
  <text x="646" y="38" text-anchor="end" font-size="10.5" fill="var(--muted-foreground)">蓝框进 groups() · 虚框不捕获</text>

  <rect x="48" y="49" width="160" height="24" rx="5" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="128" y="65" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">(\d{1,2})</text>

  <rect x="232" y="49" width="216" height="24" rx="5" fill="var(--background)" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <text x="340" y="65" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">(?: : <tspan fill="var(--info)" font-weight="600">(\d{2})</tspan> )?</text>

  <rect x="472" y="49" width="160" height="24" rx="5" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="552" y="65" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">(AM|PM)</text>

  <line x1="128" y1="84" x2="128" y2="114" stroke="var(--info)" stroke-width="1.4" marker-end="url(#cs50p-re-info)" />
  <line x1="340" y1="84" x2="340" y2="114" stroke="var(--info)" stroke-width="1.4" marker-end="url(#cs50p-re-info)" />
  <line x1="552" y1="84" x2="552" y2="114" stroke="var(--info)" stroke-width="1.4" marker-end="url(#cs50p-re-info)" />

  <rect x="48" y="118" width="160" height="26" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1" />
  <text x="128" y="135" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">sh = "9"</text>

  <rect x="232" y="118" width="216" height="26" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1" />
  <text x="340" y="135" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">sm = None → 0</text>

  <rect x="472" y="118" width="160" height="26" rx="6" fill="var(--background)" stroke="var(--info)" stroke-width="1" />
  <text x="552" y="135" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">sp = "AM"</text>

  <line x1="340" y1="144" x2="340" y2="164" stroke="var(--success)" stroke-width="1.4" marker-end="url(#cs50p-re-ok)" />

  <rect x="16" y="168" width="648" height="40" rx="8" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.3" />
  <text x="340" y="192" text-anchor="middle" font-size="11.5" fill="var(--foreground)">2. Python <tspan font-family="var(--font-mono)" font-weight="600" fill="var(--success)">to_24_hour()</tspan> 检查 <tspan font-family="var(--font-mono)">1 &lt;= hour &lt;= 12</tspan>、<tspan font-family="var(--font-mono)">0 &lt;= minute &lt;= 59</tspan> 并转换 12 AM / PM</text>
</svg>
```

```python
def convert(s):
    match = re.fullmatch(
        r"(\d{1,2})(?::(\d{2}))? (AM|PM) to (\d{1,2})(?::(\d{2}))? (AM|PM)",
        s,
    )
    if not match:
        raise ValueError("Invalid format")

    sh, sm, sp, eh, em, ep = match.groups()
    start = to_24_hour(int(sh), int(sm or 0), sp)
    end = to_24_hour(int(eh), int(em or 0), ep)
    return f"{start} to {end}"
```

比起在正则里硬写出 `([1-9]|1[0-2])` 和 `[0-5][0-9]`，这种切法读起来轻松得多，出错也更好排查。

# 写好 Python 脚本

用 Python 写完几十个命令行小作业后，回头看能明显感觉到，它和写 C 的习惯不太一样。不用事事都在开头写满前置判断，很多时候靠异常、标准库和合理的顺序，代码既短又不容易出岔子。

## 先试再拦：用异常代替层层判断

写 C 的时候习惯先把每个条件都查一遍再动手；Python 社区更常见的是 **EAFP**（先试着做，出错了再接住）。写 `fuel` 读分数时，输入可能是 `"cat"`、`"1/2/3"`、`"1.5"` 或者 `"1/0"`，在 Python 里把拆包、转整数和除法收进同一个 `try` 块，能省掉一大堆前置判断：

```python
while True:
    try:
        x_str, y_str = input("Fraction: ").strip().split("/")
        x = int(x_str)
        y = int(y_str)
        ratio = x / y
    except (ValueError, ZeroDivisionError):
        continue
    if 0 <= x <= y:
        break
```

拆包段数不对、`int()` 转不动小数或字母，都会抛 `ValueError`；分母为 `0` 会抛 `ZeroDivisionError`。两条放一起接住，外头只剩一句链式比较 `0 <= x <= y`，顺手把负数和分子大于分母也一起拦了。

用 `try` 时只有一个原则：**块里只放真正会抛这个异常的那一行**。比如 `taqueria` 里按 `Ctrl-D` 结束输入会触发 `EOFError`，只把 `input()` 包起来就行，别把后面的字典查价也塞进同一个 `try` 里，免得以后写错逻辑被一并吞掉。

## 命令行参数与网络请求

写带命令行参数的脚本（比如 `figlet`、`scourgify`、`shirt`），先把 `sys.argv` 的数量和格式全校验完，不合法立刻用 `sys.exit("提示信息")` 结束程序。`sys.exit` 传字符串时，会同时把提示打到标准错误输出并返回非零退出码，省得先让人输入半天或者提前建出空文件才报错。

调外部接口用 `requests.get` 时，顺手带上 `timeout=10`，防止对面接口没响应时脚本一直卡死在终端里。读响应体时一起接住网络异常和字段解析异常：

```python
try:
    response = requests.get(url, timeout=10)
    price = float(response.json()["data"]["priceUsd"])
except (requests.RequestException, KeyError, ValueError):
    sys.exit("Error fetching Bitcoin price")
```

如果需要更严格地拦截 4xx / 5xx 状态码，也可以在 `response.json()` 前补一句 `response.raise_for_status()`，让 HTTP 错误直接进入 `RequestException` 分支。

## 路径、CSV 和图片处理

处理文件扩展名时，别随手拿 `split(".")[-1]`，路径里一旦出现 `my.doc.pdf` 或无后缀的文件名就容易误判。用标准库的 `os.path.splitext(path)[1].lower()` 最稳妥，它只认最后一个点号后的真实后缀，没有后缀就返回空串。

读写 CSV 优先用 `csv.DictReader` 和 `csv.DictWriter`，按表头列名取字段比记下标 `row[0]`、`row[1]` 清楚得多。写 `scourgify` 时还有两个小习惯值得留着：

```python
with open(input_path) as infile:
    students = []
    for row in csv.DictReader(infile):
        last, first = row["name"].split(", ")
        students.append({"first": first, "last": last, "house": row["house"]})

with open(output_path, "w", newline="") as outfile:
    writer = csv.DictWriter(outfile, fieldnames=["first", "last", "house"])
    writer.writeheader()
    writer.writerows(students)
```

- 先把输入文件完整读完、转换好，再打开输出文件写入，读失败时不会在硬盘上留个空文件
- 打开 CSV 写文件时传 `newline=""`，把换行符的控制权交给 `csv` 模块自己处理，避免在 Windows 上多出空行

到了 `shirt` 处理图片叠层，Pillow 里有两个常用配合：`ImageOps.fit(photo, shirt.size)` 会按比例居中裁切并缩放到和 `shirt.png` 一样大；接着用 `fitted.paste(shirt, shirt)` 叠上去。第二个 `shirt` 参数是透明度遮罩（mask），不传它的话，PNG 的透明背景会把底图糊成一片纯黑或纯白。

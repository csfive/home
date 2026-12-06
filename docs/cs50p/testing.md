# 用 pytest 写测试

前几周写作业时，程序大多是从头跑到尾的一段脚本，自己手动敲几组输入看着对了就交。到了 Week 5 第一次写单元测试才发现，**代码能不能测，往往在动笔写函数结构的时候就决定了**。

## 为什么要有 `if __name__ == "__main__":`

刚写测试时最容易撞到的现象是：测试文件里刚写了一句 `from meal import convert`，一跑 `pytest`，终端就直接卡在 `What time is it?` 等你输入。

这是因为 Python 在 `import` 一个模块时，会把文件顶层的代码从头到尾执行一遍。加上这行守卫以后：

```python
if __name__ == "__main__":
    main()
```

直接 `python meal.py` 运行时，`__name__` 的值是 `"__main__"`，会正常启动 `main()`；被 `pytest` 导入时，`__name__` 是模块名 `"meal"`，就不会触发 `main()`，测试代码可以安安静静只调用里面的纯函数。

## 把输入输出和核心逻辑拆开

`input()` 和 `print()` 属于和终端交互的副作用，混在计算逻辑里很难自动测。写 `test_fuel` 时把原来的 `fuel.py` 重构成了两层，结构立刻清楚很多：

```svg-diagram
<svg viewBox="0 0 680 228" role="img" aria-label="脚本耦合写法与拆成纯函数后便于 pytest 测试的对照示意图" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50p-test-warn" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--warning)" />
    </marker>
    <marker id="cs50p-test-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
    <marker id="cs50p-test-info" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
  </defs>

  <rect x="16" y="16" width="236" height="196" rx="10" fill="var(--sidebar)" stroke="var(--warning)" stroke-width="1.3" />
  <text x="134" y="42" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--foreground)">混在一起（难测）</text>

  <rect x="36" y="60" width="196" height="94" rx="8" fill="var(--background)" stroke="var(--warning)" stroke-width="1.1" stroke-dasharray="4 3" />
  <text x="134" y="84" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">input("Fraction: ")</text>
  <text x="134" y="108" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--foreground)">解析 + 计算 + 格式化</text>
  <text x="134" y="132" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--muted-foreground)">print(result)</text>

  <text x="134" y="178" text-anchor="middle" font-size="10.5" fill="var(--warning)">测试一 import 就卡在 input()</text>
  <text x="134" y="196" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">只能手敲，没法批量验边界</text>

  <rect x="276" y="16" width="388" height="196" rx="10" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.3" />
  <text x="470" y="42" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--foreground)">拆成外壳 + 纯函数（好测）</text>

  <rect x="296" y="60" width="156" height="62" rx="8" fill="var(--background)" stroke="var(--border)" stroke-width="1.1" />
  <text x="374" y="83" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">main()</text>
  <text x="374" y="105" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">只管 input / print / today</text>

  <rect x="492" y="60" width="152" height="62" rx="8" fill="var(--background)" stroke="var(--info)" stroke-width="1.2" />
  <text x="568" y="83" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--info)">test_*.py</text>
  <text x="568" y="105" text-anchor="middle" font-size="10" fill="var(--info)">pytest 直接传固定参数</text>

  <line x1="374" y1="122" x2="374" y2="146" stroke="var(--success)" stroke-width="1.4" marker-end="url(#cs50p-test-ok)" />
  <line x1="568" y1="122" x2="568" y2="146" stroke="var(--info)" stroke-width="1.4" marker-end="url(#cs50p-test-info)" />

  <rect x="296" y="150" width="348" height="44" rx="8" fill="var(--background)" stroke="var(--success)" stroke-width="1.3" />
  <text x="470" y="170" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--success)">convert() · gauge() · calculate_minutes()</text>
  <text x="470" y="186" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">给固定输入就返回确定结果，或按约定抛 ValueError</text>
</svg>
```

看 `fuel.py` 的拆法：`main()` 只负责循环读输入、接异常和打印；`convert(fraction)` 只负责把字符串转成整数百分比，不合法就直接抛 `ValueError` 或 `ZeroDivisionError`；`gauge(percentage)` 只负责把数字转成 `"E"`、`"F"` 或 `"50%"`：

```python
def convert(fraction):
    x_str, y_str = fraction.strip().split("/")
    x = int(x_str)
    y = int(y_str)
    if y == 0:
        raise ZeroDivisionError
    if x < 0 or y < 0 or x > y:
        raise ValueError
    return round(x / y * 100)
```

这样拆完以后，测试文件只需要直接调用 `convert` 和 `gauge`，完全不用碰终端输入输出。

## 测返回值，也测异常与边界

`pytest` 的写法很直白：函数名以 `test_` 开头，用普通的 `assert` 断言结果。如果要验证「非法输入确实抛出了指定异常」，用 `with pytest.raises(...)`：

```python
import pytest
from fuel import convert, gauge


def test_convert_errors():
    with pytest.raises(ZeroDivisionError):
        convert("1/0")
    with pytest.raises(ValueError):
        convert("5/4")
    with pytest.raises(ValueError):
        convert("-1/4")
```

写测试用例时，数量不用多，但要踩在**边界线**上：

- **临界值两侧**：`gauge` 在 `<= 1` 返回 `"E"`、`>= 99` 返回 `"F"`，就要成对测 `1` 与 `2`、`98` 与 `99`，防止把 `<=` 误写成 `<`
- **对称位置**：像 `working` 有起始时间和结束时间，测试非法范围时前后两边都要覆盖到，避免漏掉「只校验了一边」的写法
- **特殊组合**：比如 `fuel` 里的 `0/0`（优先抛 `ZeroDivisionError`）和 `-1/-4`（两负相除为正，但分子分母本身非法）

## 遇到 `date.today()` 这类变化值怎么办

写到 Week 8 的 `seasons` 时会碰到一个新问题：程序要算出生日期到**今天**隔了多少分钟。如果把 `date.today()` 写死在计算函数里面，今天能通过的测试，明天一过零点就会全红。

不用急着上 mock，把 `today` 当成普通参数传进去就够了：

```python
def main():
    birth_date = date.fromisoformat(input("Date of Birth: ").strip())
    minutes = calculate_minutes(birth_date, date.today())
    print(format_minutes(minutes))


def calculate_minutes(birth_date, today):
    return (today - birth_date).days * 24 * 60
```

把会随环境变化的 `date.today()` 留在外层 `main()` 里，`calculate_minutes` 就变成了一个完全确定的纯函数。测试里传进固定的两个日期（比如跨闰年的 `1995-01-01` 到 `2000-01-01`），结果永远是 `2629440` 分钟，哪一天跑都不会变。

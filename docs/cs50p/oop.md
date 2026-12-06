# Python 的类与属性

写小脚本时，函数加字典其实已经够用；但当一份数据需要带着规则一起走（比如饼干罐的当前数量永远不能小于 `0`、也不能超过容量），把数据和修改它的方法收进同一个类里，状态就不容易被改乱。

## `__init__` 与 `__str__`

看 Week 8 的 `Jar` 类：新建一个 `Jar()` 时，Python 自动调用 `__init__` 准备初始状态；把对象直接传给 `print(jar)` 或 `str(jar)` 时，会自动调用 `__str__` 返回字符串表示。

```python
class Jar:
    def __init__(self, capacity=12):
        if not isinstance(capacity, int) or isinstance(capacity, bool) or capacity < 0:
            raise ValueError("Invalid capacity")
        self._capacity = capacity
        self._size = 0

    def __str__(self):
        return "🍪" * self._size
```

这种前后带双下划线的方法（常叫魔术方法或 dunder method）让自定义对象自然接入 Python 的内置协议，外部代码不用专门调 `jar.to_string()`，直接 `print(jar)` 就行。

## 用 `@property` 保护不变量

Python 里没有语法层面强制私有的属性，习惯上在属性名前加一条下划线（如 `_capacity`、`_size`），表示「这是内部状态，外面别直接改」。

想让外部能像读普通属性一样读 `jar.capacity` 和 `jar.size`，又不想让他们随手写 `jar.size = -5` 破坏规则，就用只读的 `@property` 把读取口露出来，把修改统一收进 `deposit` 和 `withdraw` 里做校验：

```python
    def deposit(self, n):
        if (
            not isinstance(n, int)
            or isinstance(n, bool)
            or n < 0
            or self._size + n > self._capacity
        ):
            raise ValueError("Invalid deposit")
        self._size += n

    @property
    def capacity(self):
        return self._capacity

    @property
    def size(self):
        return self._size
```

这样既保留了 `jar.size` 的简洁写法，又保证了对象只要存在，它的 `0 <= size <= capacity` 规则就永远成立；如果外部强行赋值 `jar.size = 10`，Python 会直接报 `AttributeError`。

## `bool` 其实是 `int` 的子类

上面 `Jar` 的校验条件里多写了一句 `isinstance(n, bool)`，是因为 Python 里 `bool` 继承自 `int`：

```python
isinstance(True, int)   # True
True + 1                # 2
```

如果只写 `not isinstance(n, int)`，`Jar(True)` 或 `jar.deposit(True)` 会静悄悄地被当成 `1` 放过去。在需要严格检查整数参数的地方，顺手把 `bool` 排除掉是个很实用的习惯。

## 用继承扩展第三方库

除了自己从零定义数据对象，面向对象在日常写代码里另一个高频用法是**继承第三方库并覆写局部钩子**。

比如 `shirtificate` 用 `fpdf2` 生成 PDF 证书时，父类 `FPDF` 每次调用 `add_page()` 都会自动去调自己的 `header()` 方法。我们不需要把分页和渲染整套逻辑重写一遍，只要建一个子类覆写 `header()` 就行：

```python
from fpdf import FPDF


class ShirtificatePDF(FPDF):
    def header(self):
        self.set_font("Helvetica", "B", 48)
        self.cell(0, 40, text="CS50 Shirtificate", align="C", new_x="LMARGIN", new_y="NEXT")
```

之后正常创建 `ShirtificatePDF` 实例并调 `pdf.add_page()`，页眉就会自动按我们的样式画出来，其余的排版和导出仍然复用父类现成的实现。

# 一次表单提交背后发生了什么

前八周写的程序大多只在本地终端或浏览器里跑，到 Week 9 写 Flask 才第一次把浏览器、后端路由和数据库连成一整条线。刚开始最容易绕晕的往往不在 Python 语法，而是这几趟请求和响应之间发生了什么。顺着 `finance` 的一次买入请求走一遍，几个核心概念就都清楚了。

```svg-diagram
<svg viewBox="0 0 680 290" role="img" aria-label="POST /buy 经 Flask、Session 与 SQLite 后通过 302 重定向到 GET / 的时序图" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-web-info" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
    <marker id="cs50-web-warn" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--warning)" />
    </marker>
    <marker id="cs50-web-ok" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--success)" />
    </marker>
  </defs>

  <rect x="20" y="16" width="116" height="30" rx="8" fill="var(--sidebar)" stroke="var(--info)" stroke-width="1.3" />
  <text x="78" y="35" text-anchor="middle" font-size="12" font-weight="600" fill="var(--info)">浏览器</text>

  <rect x="194" y="16" width="124" height="30" rx="8" fill="var(--sidebar)" stroke="var(--border)" stroke-width="1.3" />
  <text x="256" y="35" text-anchor="middle" font-size="12" font-weight="600" fill="var(--foreground)">Flask 路由</text>

  <rect x="376" y="16" width="116" height="30" rx="8" fill="var(--sidebar)" stroke="var(--warning)" stroke-width="1.3" />
  <text x="434" y="35" text-anchor="middle" font-size="12" font-weight="600" fill="var(--warning)">Session</text>

  <rect x="548" y="16" width="112" height="30" rx="8" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.3" />
  <text x="604" y="35" text-anchor="middle" font-size="12" font-weight="600" fill="var(--success)">SQLite</text>

  <line x1="78" y1="46" x2="78" y2="280" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <line x1="256" y1="46" x2="256" y2="280" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <line x1="434" y1="46" x2="434" y2="280" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />
  <line x1="604" y1="46" x2="604" y2="280" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3" />

  <text x="167" y="69" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">1. POST /buy + Cookie</text>
  <line x1="78" y1="76" x2="250" y2="76" stroke="var(--info)" stroke-width="1.5" marker-end="url(#cs50-web-info)" />

  <text x="345" y="99" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--warning)">2. session_id → user_id</text>
  <line x1="256" y1="106" x2="428" y2="106" stroke="var(--warning)" stroke-width="1.5" marker-end="url(#cs50-web-warn)" />

  <text x="430" y="129" text-anchor="middle" font-size="10.5" fill="var(--success)">3. 校验余额、扣款并写入流水</text>
  <line x1="256" y1="136" x2="598" y2="136" stroke="var(--success)" stroke-width="1.5" marker-end="url(#cs50-web-ok)" />

  <text x="167" y="159" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">4. 302 Found → /</text>
  <line x1="256" y1="166" x2="84" y2="166" stroke="var(--info)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#cs50-web-info)" />

  <line x1="20" y1="186" x2="660" y2="186" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />
  <rect x="448" y="175" width="206" height="22" rx="6" fill="var(--background)" stroke="var(--border)" stroke-width="1" />
  <text x="551" y="190" text-anchor="middle" font-size="10" fill="var(--muted-foreground)">PRG 分界：刷新只重跑下方 GET</text>

  <text x="167" y="211" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">5. GET / (自动带 Cookie)</text>
  <line x1="78" y1="218" x2="250" y2="218" stroke="var(--info)" stroke-width="1.5" marker-end="url(#cs50-web-info)" />

  <text x="430" y="238" text-anchor="middle" font-size="10.5" fill="var(--success)">6. 查询最新余额与持仓</text>
  <line x1="256" y1="245" x2="598" y2="245" stroke="var(--success)" stroke-width="1.5" marker-end="url(#cs50-web-ok)" />

  <text x="167" y="266" text-anchor="middle" font-size="10.5" fill="var(--success)">7. <tspan font-family="var(--font-mono)">200 OK</tspan> 渲染最新页面</text>
  <line x1="256" y1="273" x2="84" y2="273" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#cs50-web-ok)" />
</svg>
```

## `GET`、`POST` 与 PRG 重定向

表单提交里最常用的两种 HTTP 方法分工很清楚：

- `GET` 用来读取页面或查询数据，参数拼在 URL 里，可以放心刷新和收藏
- `POST` 用来修改服务器数据（注册、添加生日、买卖股票），表单内容放在请求体里

刚写 `birthdays` 或 `finance` 时，很容易在 `POST` 写完数据库后直接 `return render_template("index.html", ...)`。表面上看页面正常更新了，但浏览器地址栏停在刚才那次 `POST` 请求上；如果这时候按一下刷新，浏览器会把刚才的表单原样再发一遍，数据库里就会多出一条重复记录。

通用的做法叫 **PRG（Post / Redirect / Get）**：`POST` 改完数据后不直接渲染页面，而是返回一个 `redirect("/")`（状态码 `302`），让浏览器自己再去发一次 `GET /`。这样看到的同样是最新页面，之后怎么刷新，重复的都只是无副作用的 `GET`。

## Cookie 和 Session 怎么配合

HTTP 本身是无状态的，服务器回完上一页，下一个请求过来时并不知道是不是同一个人。维持登录状态靠的是浏览器里的 Cookie 和服务器上的 Session 配合：

- **Cookie** 存在浏览器本地，只要没过期，之后访问同一个站点时浏览器都会自动把它带进请求头里
- **Session** 存在服务器端（`finance` 用 `Flask-Session` 存在 `flask_session/` 目录），真正的 `session["user_id"]` 留在这里

Cookie 里只放一把随机生成的 `session_id` 钥匙，真实身份留在服务端，浏览器不能自己改 Cookie 冒充别的 `user_id`。退出登录时服务端执行 `session.clear()`，把对应的服务端数据清掉，旧钥匙也就失效了。

## 前端校验和后端校验的分工

在 HTML 里加 `required`、`type="number"`、`min="1"`，或者用 JavaScript 检查输入，能让正常填表单的人马上看到提示，不用等服务器来回一趟。

但这些检查都跑在用户自己的浏览器里，打开开发者工具改一下属性、敲几个纯空格，或者直接用 `curl` 发一个 `POST` 请求就能绕过去。所以后端路由收到表单后，仍然要把每条规则重新检查一遍：

- 文本输入先 `.strip()` 再判空，防止纯空格写入数据库（密码本身不要 `.strip()`，保留用户真实输入的空格）
- 数量字段在后端显式转整数并检查 `> 0`，同时挡住小数、负数和非数字字符
- 所有数据库查询都用 `?` 占位符传参，不要用 f-string 直接拼接用户输入，避免 SQL 注入

## 两步写库怎么防账实不符

在 `finance` 里买一次股票要改两张表：先扣减 `users.cash`，再往 `transactions` 插入一条买入流水。`cs50.SQL` 默认每执行一条 `db.execute` 就自动提交，如果拆成两步独立写库，会出现两个隐患：

- 第一条扣完钱后，第二条插流水失败，账户少了钱却查不到记录
- 两个请求同时读到余额足够，接着各自扣款一次，余额可能被扣成负数

在 SQLite 里可以用两层办法兜住。第一层是把余额判断放进同一条条件更新，靠数据库自己检查，再核对返回的影响行数是不是 `1`：

```sql
UPDATE users
SET cash = cash - ?
WHERE id = ? AND cash >= ?;
```

第二层是把扣款和写流水放进同一组 `BEGIN` 和 `COMMIT` 事务里，中间出错就 `ROLLBACK`，两张表一起退回原状，不会留下半截数据。

另外，SQLite 里建表写的是 `NUMERIC`，通过 `cs50.SQL` 读回 Python 后依然是 `float`，反复买卖加减后还是会碰到 [写 C 时的几个细节](/cs50x/tips) 里提过的二进制小数误差。课程作业用 `float` 足够应付，真写记账系统时，金额一般还是按整数美分或定点数存更稳妥。

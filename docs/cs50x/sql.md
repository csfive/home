# 写 SQL 时的索引与几个坑

写 `movies` 作业时，有道题我先写了个多表 `JOIN`，回车下去等了快 4 秒，换成嵌套子查询却不到 0.3 秒就出了结果。顺着 `EXPLAIN QUERY PLAN` 查了一遍原因，又在几道题里碰上同名去重和 `NULL` 的小坑，一并记在这里。

## 没有外键索引时，为什么子查询更快

在 SQLite 里，声明 `PRIMARY KEY` 或 `UNIQUE` 会自动建索引，但 `FOREIGN KEY` 不会。`movies.db` 里 `movies` 有 48.6 万行，`people` 有 200.8 万行，`stars` 关联表有 314.3 万行，而 `stars` 的两个外键列上都没有建索引：

```svg-diagram
<svg viewBox="0 0 680 264" role="img" aria-label="movies.db 五张表的关系与索引分布示意图" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="cs50-sql-warn" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--warning)" />
    </marker>
    <marker id="cs50-sql-info" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
      <path d="M 0 0.6 L 5.5 3 L 0 5.4 z" fill="var(--info)" />
    </marker>
  </defs>

  <rect x="16" y="16" width="164" height="86" rx="10" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.3" />
  <line x1="16" y1="44" x2="180" y2="44" stroke="var(--border)" stroke-width="1" />
  <text x="28" y="34" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">movies</text>
  <text x="168" y="34" text-anchor="end" font-size="10" fill="var(--muted-foreground)">48.6 万行</text>
  <text x="28" y="63" font-size="10.5" font-family="var(--font-mono)" fill="var(--success)">PK id</text>
  <text x="168" y="63" text-anchor="end" font-size="10" fill="var(--success)">有索引</text>
  <text x="28" y="85" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">title · year</text>

  <rect x="16" y="138" width="164" height="86" rx="10" fill="var(--sidebar)" stroke="var(--info)" stroke-width="1.3" />
  <line x1="16" y1="166" x2="180" y2="166" stroke="var(--border)" stroke-width="1" />
  <text x="28" y="156" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">ratings</text>
  <text x="168" y="156" text-anchor="end" font-size="10" fill="var(--muted-foreground)">27.6 万行</text>
  <text x="28" y="185" font-size="10.5" font-family="var(--font-mono)" fill="var(--info)">UQ movie_id</text>
  <text x="168" y="185" text-anchor="end" font-size="10" fill="var(--info)">有索引</text>
  <text x="28" y="207" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">rating · votes</text>

  <rect x="242" y="16" width="196" height="86" rx="10" fill="var(--sidebar)" stroke="var(--warning)" stroke-width="1.4" />
  <line x1="242" y1="44" x2="438" y2="44" stroke="var(--border)" stroke-width="1" />
  <text x="254" y="34" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">stars</text>
  <text x="426" y="34" text-anchor="end" font-size="10" font-weight="600" fill="var(--warning)">314.3 万行</text>
  <text x="254" y="63" font-size="10.5" font-family="var(--font-mono)" fill="var(--warning)">FK movie_id</text>
  <text x="426" y="63" text-anchor="end" font-size="10" fill="var(--warning)">无索引</text>
  <text x="254" y="85" font-size="10.5" font-family="var(--font-mono)" fill="var(--warning)">FK person_id</text>
  <text x="426" y="85" text-anchor="end" font-size="10" fill="var(--warning)">无索引</text>

  <rect x="242" y="138" width="196" height="86" rx="10" fill="var(--sidebar)" stroke="var(--warning)" stroke-width="1.4" />
  <line x1="242" y1="166" x2="438" y2="166" stroke="var(--border)" stroke-width="1" />
  <text x="254" y="156" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">directors</text>
  <text x="426" y="156" text-anchor="end" font-size="10" fill="var(--warning)">50.7 万行</text>
  <text x="254" y="185" font-size="10.5" font-family="var(--font-mono)" fill="var(--warning)">FK movie_id</text>
  <text x="426" y="185" text-anchor="end" font-size="10" fill="var(--warning)">无索引</text>
  <text x="254" y="207" font-size="10.5" font-family="var(--font-mono)" fill="var(--warning)">FK person_id</text>
  <text x="426" y="207" text-anchor="end" font-size="10" fill="var(--warning)">无索引</text>

  <rect x="500" y="77" width="164" height="86" rx="10" fill="var(--sidebar)" stroke="var(--success)" stroke-width="1.3" />
  <line x1="500" y1="105" x2="664" y2="105" stroke="var(--border)" stroke-width="1" />
  <text x="512" y="95" font-size="12" font-weight="600" font-family="var(--font-mono)" fill="var(--foreground)">people</text>
  <text x="652" y="95" text-anchor="end" font-size="10" fill="var(--muted-foreground)">200.8 万行</text>
  <text x="512" y="124" font-size="10.5" font-family="var(--font-mono)" fill="var(--success)">PK id</text>
  <text x="652" y="124" text-anchor="end" font-size="10" fill="var(--success)">有索引</text>
  <text x="512" y="146" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted-foreground)">name · birth</text>

  <line x1="98" y1="102" x2="98" y2="134" stroke="var(--info)" stroke-width="1.4" marker-end="url(#cs50-sql-info)" />
  <text x="108" y="124" font-size="10" font-family="var(--font-mono)" fill="var(--info)">1 : 1</text>

  <line x1="180" y1="56" x2="238" y2="56" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#cs50-sql-warn)" />
  <text x="211" y="48" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--warning)">1 : N</text>

  <path d="M 180 80 L 210 80 L 210 180 L 238 180" fill="none" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#cs50-sql-warn)" />
  <path d="M 500 106 L 468 106 L 468 59 L 442 59" fill="none" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#cs50-sql-warn)" />
  <text x="469" y="48" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--warning)">1 : N</text>
  <path d="M 500 134 L 468 134 L 468 181 L 442 181" fill="none" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#cs50-sql-warn)" />

  <circle cx="152" cy="248" r="4" fill="var(--success)" />
  <text x="162" y="252" font-size="10.5" fill="var(--muted-foreground)">主键索引（SEARCH）</text>
  <circle cx="304" cy="248" r="4" fill="var(--info)" />
  <text x="314" y="252" font-size="10.5" fill="var(--muted-foreground)">唯一索引（UNIQUE）</text>
  <circle cx="454" cy="248" r="4" fill="var(--warning)" />
  <text x="464" y="252" font-size="10.5" fill="var(--muted-foreground)">外键无索引（SCAN 全表）</text>
</svg>
```

在本地开 `.timer on` 跑一遍，两种写法的耗时差距很明显：

| 查询任务                                      | 嵌套 `IN` 子查询 | 多表 `JOIN` + `DISTINCT` | 差距  |
| --------------------------------------------- | ---------------- | ------------------------ | ----- |
| 2004 年参演演员按出生年份排序（`9.sql`）      | `0.36s`          | `3.90s`                  | 10 倍 |
| 与 1958 年 Kevin Bacon 合作的演员（`13.sql`） | `0.28s`          | `4.81s`                  | 17 倍 |

在查询前加上 `EXPLAIN QUERY PLAN`，就能看到 SQLite 实际是怎么执行的：

```sql
EXPLAIN QUERY PLAN
SELECT id, name
FROM people
WHERE id IN (
    SELECT stars.person_id
    FROM stars
    JOIN movies ON stars.movie_id = movies.id
    WHERE movies.year = 2004
)
ORDER BY birth;
```

输出里重点看两个词：`SCAN` 是全表从头扫到尾，`SEARCH ... USING INTEGER PRIMARY KEY` 是走主键 B-Tree 直接定位。写成嵌套 `IN` 时，内层先把 `stars` 筛成几万个命中 2004 年电影的 `person_id`，外层再去 `people` 里只查这几万个主键，结果也天然没有重复；换成三表或四表 `JOIN`，SQLite 会把 314 万行关联表全拉出来反复探查，还要额外建临时 B-Tree 做 `DISTINCT` 或临时覆盖索引，时间一下就慢了十几倍。

如果是自己建的业务表（比如后面 `finance.db` 的 `transactions`），不需要靠子查询绕路，直接按常用查询条件建索引就行：

```sql
CREATE INDEX idx_transactions_user_symbol
ON transactions (user_id, symbol);
```

建完以后，按 `user_id` 或 `(user_id, symbol)` 查询都能直接走索引，不再全表扫描。

## 为什么不要随手写 `DISTINCT name`

写 `9.sql` 查 2004 年参演演员时，一个人可能一年演好几部电影，很容易顺手写成 `SELECT DISTINCT people.name`。在 `movies.db` 里把两种写法跑一遍对比行数：

- 按 `people.id` 去重：`36219` 人
- 直接 `DISTINCT people.name`：`36056` 行

中间少了 163 个人，都是姓名恰好相同的不同演员。去重应该按唯一主键 `id` 来区分同一个人，不能拿名字字符串凑合。外层写成 `WHERE id IN (...)` 查 `people`，表里每一行本来就对应唯一的 `id`，既去掉了多部电影带来的重复，也不会误合并重名演员：

```sql
SELECT id, name
FROM people
WHERE id IN (
    SELECT stars.person_id
    FROM stars
    JOIN movies ON stars.movie_id = movies.id
    WHERE movies.year = 2004
)
ORDER BY birth;
```

## 子查询用 `=` 还是 `IN`

SQLite 里有个容易忽略的行为：如果 `=` 后面的标量子查询返回了多行，它不会报错，而是静默取第一行，把后面的行直接忽略掉。

```sql
-- 如果有多个同名演员，= 只会静默取第一个 id
SELECT movie_id
FROM stars
WHERE person_id = (
    SELECT id FROM people WHERE name = 'Kevin Bacon'
);
```

只有确认子查询一定只返回一行（比如按主键查，或已经确认 `name = 'Kevin Bacon' AND birth = 1958` 唯一）时才用 `=`；拿不准会不会出多行，统一写 `IN` 更踏实。

## `NOT` 遇上 `NULL` 时的三值逻辑

在 `movies.db` 里查一下 `Kevin Bacon`，会看到两条记录：

| `id`      | `name`        | `birth` |
| --------- | ------------- | ------- |
| `102`     | `Kevin Bacon` | `1958`  |
| `9323132` | `Kevin Bacon` | `NULL`  |

写 `13.sql` 排除 1958 年的 Kevin Bacon 本人时，我一开始写成 `AND NOT (name = 'Kevin Bacon' AND birth = 1958)`。跑出来的结果碰巧对了，但其实藏着一个 `NULL` 逻辑坑。

SQL 的逻辑结果除了 `TRUE` 和 `FALSE`，还有表示未知的 `NULL`。当这一行是上面 `id = 9323132`、`birth` 为 `NULL` 的同名演员时，条件会这样算：

1. `name = 'Kevin Bacon'` 是 `TRUE`
2. `birth = 1958` 拿 `NULL` 去比，结果是 `NULL`
3. `TRUE AND NULL` 的结果是 `NULL`
4. `NOT NULL` 的结果依然是 `NULL`

`WHERE` 只保留结果为 `TRUE` 的行，`FALSE` 和 `NULL` 都会被过滤掉。如果那位缺少出生年份的同名演员真的和 1958 年 Kevin Bacon 合作过，这行条件就会把他误删。

最稳妥的做法是直接按非空主键排除：

```sql
AND id != (
    SELECT id
    FROM people
    WHERE name = 'Kevin Bacon' AND birth = 1958
)
```

平时筛空值也是同理，用 `IS NULL` 或 `IS NOT NULL`，不要写 `= NULL` 或 `!= NULL`。

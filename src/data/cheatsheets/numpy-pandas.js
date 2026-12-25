const numpyPandas = {
  id: 'numpy-pandas',
  title: 'NumPy & Pandas',
  color: 'cyan',
  category: 'AI & ML',
  description: 'Arrays, broadcasting, and DataFrame selection, cleaning, grouping, and joins',
  sections: [
    {
      title: 'NumPy: Creating Arrays',
      items: [
        { label: 'Constructors', language: 'python', code: `import numpy as np

np.array([[1, 2], [3, 4]])
np.zeros((3, 4)); np.ones((3, 4)); np.full((2, 2), 7)
np.eye(3)                     # identity
np.arange(0, 10, 2)           # [0 2 4 6 8]
np.linspace(0, 1, 5)          # 5 evenly spaced points, end included` },
        { label: 'Random numbers', language: 'python', code: `rng = np.random.default_rng(42)
rng.random((2, 3))            # uniform [0, 1)
rng.normal(0, 1, size=100)
rng.integers(0, 10, size=5)   # high is exclusive
rng.choice(arr, size=3, replace=False)
rng.permutation(arr)`, note: 'default_rng is the modern API; prefer it over np.random.seed' },
        { label: 'Inspecting', language: 'python', code: `a.shape                 # (rows, cols)
a.ndim                  # number of dimensions
a.size                  # total elements
a.dtype                 # element type
a.astype(np.float32)    # convert (returns a copy)` },
      ]
    },
    {
      title: 'NumPy: Indexing & Shapes',
      items: [
        { label: 'Indexing', language: 'python', code: `a[0, 1]          # row 0, col 1
a[:, 0]          # first column
a[1:3, ::2]      # rows 1-2, every other column
a[a > 5]         # boolean mask -> 1-D array
a[[0, 2]]        # fancy indexing: rows 0 and 2
np.where(a > 0, a, 0)   # elementwise if/else`, note: 'Slices are views (edits change the original); masks and fancy indexing return copies' },
        { label: 'Reshaping', language: 'python', code: `a.reshape(2, -1)        # -1 = infer
a.ravel()               # flatten (view when possible)
a.T                     # transpose
a[:, np.newaxis]        # (n,) -> (n, 1)
np.concatenate([a, b], axis=0)
np.stack([a, b])        # new axis` },
        { label: 'Broadcasting rules', language: 'text', code: `Compare shapes right to left. Two dims are compatible if
they are equal or one of them is 1.

(3, 4)  + (4,)    -> (3, 4)   adds a row to every row
(3, 1)  + (1, 4)  -> (3, 4)   outer sum
(3, 4)  + (3,)    -> error    reshape to (3, 1) first`, note: 'Broadcasting replaces Python loops and is usually 10-100x faster' },
      ]
    },
    {
      title: 'NumPy: Math',
      items: [
        { label: 'Aggregations with axis', language: 'python', code: `a.sum()             # everything
a.sum(axis=0)       # down the rows -> one value per column
a.sum(axis=1)       # across columns -> one value per row
a.mean(); a.std(); a.min(); a.max()
a.argmax(axis=1)    # index of max in each row
np.cumsum(a)`, note: 'axis=k collapses dimension k' },
        { label: 'Linear algebra', language: 'python', code: `A @ B                     # matrix multiply
A * B                     # elementwise multiply
np.dot(u, v)              # dot product
np.linalg.norm(v)
np.linalg.inv(A)
np.linalg.solve(A, b)     # solve Ax = b (prefer over inv(A) @ b)
np.linalg.eig(A); np.linalg.svd(A)` },
        { label: 'Standardize columns', language: 'python', code: `X_std = (X - X.mean(axis=0)) / X.std(axis=0)` },
      ]
    },
    {
      title: 'Pandas: Load & Inspect',
      items: [
        { label: 'Reading data', language: 'python', code: `import pandas as pd

df = pd.read_csv('data.csv', parse_dates=['created_at'])
pd.read_parquet('data.parquet')
pd.read_json('data.json')
df.to_csv('out.csv', index=False)` },
        { label: 'First look', language: 'python', code: `df.head(); df.tail(); df.sample(5)
df.shape
df.info()              # dtypes + non-null counts
df.describe()          # numeric summary
df['city'].value_counts(normalize=True)
df.isna().sum()        # missing values per column
df.nunique()` },
      ]
    },
    {
      title: 'Pandas: Selecting',
      items: [
        { label: 'Columns and rows', language: 'python', code: `df['price']                  # Series
df[['price', 'qty']]         # DataFrame
df.loc[5, 'price']           # by label
df.iloc[0, 2]                # by position
df.loc[df['price'] > 100, ['name', 'price']]`, note: 'loc uses labels (end inclusive), iloc uses positions (end exclusive)' },
        { label: 'Filtering', language: 'python', code: `df[(df['price'] > 100) & (df['city'] == 'Lagos')]
df[df['city'].isin(['Lagos', 'Accra'])]
df[df['name'].str.contains('pro', case=False, na=False)]
df.query('price > 100 and qty < 5')`, note: 'Use & | ~ with parentheses, not and/or/not' },
        { label: 'Sorting', language: 'python', code: `df.sort_values('price', ascending=False)
df.sort_values(['city', 'price'])
df.nlargest(10, 'price')` },
      ]
    },
    {
      title: 'Pandas: Cleaning',
      items: [
        { label: 'Missing values & types', language: 'python', code: `df.dropna(subset=['price'])
df['qty'] = df['qty'].fillna(0)
df['price'] = pd.to_numeric(df['price'], errors='coerce')  # bad -> NaN
df['date'] = pd.to_datetime(df['date'])
df['city'] = df['city'].astype('category')` },
        { label: 'Columns', language: 'python', code: `df = df.rename(columns={'Price': 'price'})
df = df.drop(columns=['unused'])
df['total'] = df['price'] * df['qty']       # vectorized
df = df.assign(total=lambda d: d.price * d.qty)
df = df.drop_duplicates(subset=['order_id'])` },
        { label: 'Strings & dates', language: 'python', code: `df['name'].str.strip().str.lower()
df['email'].str.split('@').str[1]
df['date'].dt.year; df['date'].dt.dayofweek
df.set_index('date').resample('W')['sales'].sum()   # weekly totals` },
      ]
    },
    {
      title: 'Pandas: Group, Join, Reshape',
      items: [
        { label: 'groupby', language: 'python', code: `df.groupby('city')['price'].mean()
df.groupby(['city', 'plan']).agg(
    orders=('order_id', 'count'),
    revenue=('total', 'sum'),
    avg_price=('price', 'mean'),
).reset_index()
df['city_avg'] = df.groupby('city')['price'].transform('mean')`, note: 'transform returns a value for every row, handy for "compare to group average" features' },
        { label: 'merge (SQL joins)', language: 'python', code: `pd.merge(orders, users, on='user_id', how='left')
pd.merge(a, b, left_on='uid', right_on='id', how='inner')
pd.concat([df1, df2], ignore_index=True)    # stack rows`, note: "how='left' keeps every order even without a matching user. Check row counts after a merge" },
        { label: 'Pivot', language: 'python', code: `df.pivot_table(index='city', columns='month',
               values='sales', aggfunc='sum', fill_value=0)
df.melt(id_vars='city', var_name='month', value_name='sales')  # wide -> long` },
      ]
    },
    {
      title: 'Gotchas',
      items: [
        { label: 'SettingWithCopyWarning', language: 'python', code: `# Bad: may modify a temporary copy
df[df['qty'] > 0]['price'] = 0

# Good
df.loc[df['qty'] > 0, 'price'] = 0
sub = df[df['qty'] > 0].copy()` },
        { label: 'Speed', language: 'text', code: `Fastest   vectorized ops: df['a'] * df['b'], np.where, .str / .dt
OK        .map with a dict
Slow      .apply(func, axis=1)
Slowest   for i, row in df.iterrows()` },
      ]
    },
    {
      title: 'NumPy: Combine & Search',
      items: [
        { label: 'Join and split', language: 'python', code: `np.concatenate([a, b], axis=0)\nnp.stack([a, b])                    # adds a new axis\nnp.hstack([a, b]); np.vstack([a, b])\nnp.split(a, 3)` },
        { label: 'Conditions and sorting', language: 'python', code: `np.where(a > 0, a, 0)               # choose per element\nnp.clip(a, 0, 1)\na.argmax(axis=1)\norder = np.argsort(a)[::-1]         # indexes, biggest first\nnp.unique(a, return_counts=True)\nnp.isclose(0.1 + 0.2, 0.3)          # True\nnp.isnan(a).any()` },
        { label: 'Views vs copies', language: 'python', code: `b = a[1:3]            # view: changing b changes a\nc = a[[1, 2]]         # copy: a list of indexes\nd = a[a > 0]          # copy: a condition\ne = a[1:3].copy()     # be explicit\nnp.shares_memory(a, b)` },
      ]
    },
    {
      title: 'Pandas: Transform',
      items: [
        { label: 'New columns', language: 'python', code: `df = df.assign(\n    total=lambda d: d["price"] * d["qty"],\n    band=lambda d: pd.cut(d["age"], [0, 18, 65, 120], labels=["child", "adult", "senior"]),\n)\ndf["code"] = df["name"].map({"Ada": 1, "Bob": 2})\ndf["size"] = np.where(df["qty"] > 10, "big", "small")` },
        { label: 'Time series', language: 'python', code: `s = df.assign(date=pd.to_datetime(df["date"])).set_index("date")["sales"]\ns.resample("W").sum()               # weekly totals\ns.rolling(7).mean()                 # 7-row moving average\ns.shift(1); s.diff(); s.pct_change()\ns.loc["2026-01"]                    # one month` },
        { label: 'Window-style groupby', language: 'python', code: `g = df.groupby("team")["score"]\ndf["team_mean"] = g.transform("mean")        # same length as df\ndf["rank"] = g.rank(ascending=False)\ndf["running"] = g.cumsum()\ndf.sort_values("score", ascending=False).groupby("team").head(3)   # top 3 per team` },
        { label: 'Method chaining', language: 'python', code: `result = (\n    df.query("age > 18 and city == 'Lagos'")\n      .groupby("team", as_index=False)\n      .agg(people=("id", "count"), average=("score", "mean"))\n      .sort_values("average", ascending=False)\n)` },
      ]
    },
    {
      title: 'Pandas: Save & Plot',
      items: [
        { label: 'Write files', language: 'python', code: `df.to_csv("out.csv", index=False)\ndf.to_parquet("out.parquet")        # smaller, faster, keeps types\ndf.to_excel("out.xlsx", index=False)\ndf.to_json("out.json", orient="records")` },
        { label: 'Quick plots', language: 'python', code: `import matplotlib.pyplot as plt\n\ndf["score"].plot.hist(bins=30)\ndf.plot.scatter(x="age", y="score")\ndf.groupby("team")["score"].mean().plot.bar()\nplt.tight_layout()\nplt.savefig("chart.png", dpi=150)` },
      ]
    },
  ]
}

export default numpyPandas

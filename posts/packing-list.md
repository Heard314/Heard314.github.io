---
title: 用 Python 整理一份不会漏项的行李单
date: 2026-11-29
category: 学习
summary: 出门带哪几样？拿一张旅行清单练习集合与差集。
cover: /art/suitcase.webp
sample: true
---

旅行前有两张单子。一张写着准备带什么，另一张记着已经放进箱子的东西。想知道还差什么，正好可以拿来练习 Python 的集合。

```python
"""对比出发前的清单和箱中物品，列出还没装的东西。"""

# 计划带走的物品和已经放进行李箱的物品。
packing_list = {"相机", "充电器", "雨伞", "外套"}
in_suitcase = {"外套", "相机", "橘子"}

# 待装物品只出现在计划清单里。
missing_items = packing_list - in_suitcase
print(sorted(missing_items))
```

运行后，会看到 `['充电器', '雨伞']`。顺序写反，结果就只剩下一个计划外的橘子。

## 如果要带两双袜子

往集合里再写一遍“袜子”，最后还是只有一个“袜子”。这时得换个工具，试试标准库里的 `Counter`。

```python
"""按件数核对还需要装箱的衣物。"""
from collections import Counter

# 每件衣物在清单中出现一次，计数器负责合并同名项。
planned_clothes = Counter(["袜子", "袜子", "外套"])
packed_clothes = Counter(["袜子", "外套"])
print(planned_clothes - packed_clothes)
```

这次只差一双袜子。至于趴在箱子里的猫，得等它自己出来。

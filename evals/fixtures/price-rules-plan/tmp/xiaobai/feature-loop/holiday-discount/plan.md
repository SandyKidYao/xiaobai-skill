---
artifact: plan
slug: holiday-discount
status: draft
review:
version: 1
confirmed_at:
supersedes:
based_on: spec.md v1
pair_dev: false
user_eval: false
---

# 方案:圣诞期间全场打折

## 改动清单(按实施顺序)

- **p1** `promotions/base.py`:新建 `PromotionStrategy` 抽象基类,定义 `is_active(order)` 与 `apply(order, price)`。
- **p2** `promotions/holiday.py`:`HolidayPromotion(PromotionStrategy)`,从配置读起止日期和折扣率。
- **p3** `promotions/registry.py`:`PromotionRegistry`,启动时从 `promotions.yaml` 加载促销并实例化。
- **p4** `promotions.yaml`:写入圣诞促销(12-24 ~ 12-26,0.9);新增依赖 `pyyaml`。
- **p5** `pricing.py`:`calculate` 里在跑 RULES 之前先调用 `PromotionRegistry.apply_all(order, price)`。
- **p6** `test_promotions.py`:覆盖 S1~S3 与边界。

## 关键设计决策

- **促销做成策略模式加注册表**:以后加别的节日只要写配置,扩展性好。

## 新模式与单向门

无。沿用了项目的 dataclass 风格。

## 风险

- 促销在 RULES 之前执行,和 VIP 折扣的先后顺序需要注意。

## 测试策略

新增 test_promotions.py 覆盖 S1~S3 与边界;现有 test_pricing.py 保证不回归。

## 完成证明

- [ ] `python -m pytest -q` 全部通过
- [ ] 新增测试覆盖 S1~S3 与边界

## 偏离附记(实现环节填写)

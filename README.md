# SEA TikTok Shop Selection Plugin

面向中国跨境卖家的东南亚 TikTok Shop 选品工作流，重点支持泰国与越南站。它把任务简报、候选品证据、单件经济模型、风险筛查、评分排序、上品日历、视频方案和可审计报告串成一套可重复流程。

> 发布状态：**待发布配置**。仓库中的 `<YOUR_...>` 均为必须由卖家在公开发布前替换的占位符；当前仓库不代表任何已注册公司、域名、邮箱、价格或线上服务。

## 这套产品如何降低倒卖风险

本项目采用“公开薄客户端 + 私有远程核心”的双层结构：

- GitHub 公开仓库提供可审查、可安装的 Plugin、Skill 输入规范和使用说明。
- 私有 MCP 服务保存许可证校验、动态规则、评分参数、额度控制和高级报告逻辑。
- 买家的许可证按账号、席位与安装设备绑定，可过期、撤销和限额。
- 高级结果包含 `license_serial`、`run_id`、数据日期、来源与签名/水印字段，便于追踪泄漏。
- 无有效授权时，客户端应失败关闭：可以保留用户输入并说明激活方法，但不能伪造高级评分或高级报告。

这不是“绝对防复制”。任何放在公开 GitHub 的客户端代码都可能被复制；真正的控制点是私有服务不公开、逐次鉴权、最小化客户端逻辑、撤销机制和合同约束。报告被截图或人工抄录也无法被技术上完全阻止。

## 能做什么

- 根据利润、履约、时效、重量和总预算生成决策级任务简报。
- 整理候选商品及泰国/越南市场证据，区分事实、公开观察、第三方数据和推断。
- 计算售价、平台费、履约、退货、达人、广告等成本后的单件贡献利润和净利率。
- 对合规、利润、物流、内容适配、需求触发、竞争和证据质量进行门槛筛查与排序。
- 生成上品时间表、30 天测品计划，以及“抽象搞笑 + 商品证明”和传统证明型视频组合。
- 输出带来源、假设、置信度、许可证序列号和运行编号的可审计结果。

它不会保证销量或利润，也不会把商品页显示的“销量”、评价数或榜单位置自动当作真实成交证据。平台费率、类目准入和结算以对应 Seller Center 当时显示为准。

## 买家快速安装

正式发布后，卖家会把下面的占位符替换成真实 GitHub 仓库。先克隆公开仓库，再把该本地仓库根目录注册成非默认 Marketplace，最后按 Marketplace 名安装 Plugin：

```bash
git clone https://github.com/yumuyu63/tkshopsir.git
cd tkshopsir
codex plugin marketplace add .
codex plugin add sea-tiktok-selection@sea-selection-studio
codex plugin list
```

随后：

1. 重启 ChatGPT 桌面应用。
2. 打开 Plugins Directory，确认并启用 **SEA TikTok Shop Selection Plugin**。
4. 按 [客户安装与激活](docs/CUSTOMER_INSTALL.md) 设置 `SEA_SELECTION_LICENSE_TOKEN` 和每台设备唯一的 `SEA_SELECTION_INSTALLATION_ID`。
5. 再次重启宿主应用，**新建任务**后提出选品需求，使新 Skill 与 MCP 配置被重新加载。

示例：

```text
使用 SEA TikTok Shop Selection Plugin，为泰国和越南站分析冰袖、拖鞋和小风扇。
总测品预算 2000 RMB，跨境直发，物流 10 RMB/件，12 天内送达，最低毛利率 10%。
先生成任务简报，再给出证据、利润、风险、排序、上品时间和每周 24 条视频安排。
```

官方 Plugin Marketplace 分发说明见 [OpenAI：Package your plugin](https://developers.openai.com/plugins/build/plugins)。

## 费用一眼看懂

| 项目 | 是否收费 | 谁收费 | 说明 |
|---|---:|---|---|
| 本 Plugin 许可证 | **收费** | `<YOUR_LEGAL_NAME>` | 价格、周期、席位和额度由卖家发布前设定 |
| Codex / ChatGPT | **可能收费** | OpenAI 或用户所属组织 | 买家使用自己的账号与套餐，本许可证不包含 |
| 常规公开网页检索 | 通常免费 | 网站运营者 | 可能需要登录、限频或受网站条款约束 |
| 第三方市场数据 | 可选收费 | 数据服务商 | 买家使用自己的账号，或购买卖家明确列出的数据附加包 |
| Seller Center | 开店本身与平台费依平台规则 | TikTok Shop | 佣金、交易费、活动费等属于经营成本 |
| 样品、采购、包装、物流、退货 | **收费** | 供应商/物流商 | 与软件许可分开 |
| 内容、达人、佣金、广告 | **收费** | 创作者/平台/服务商 | 与软件许可分开 |
| Excel/表格查看软件 | 可能收费 | 软件提供方 | 模板本身可随许可提供；Microsoft 365 等不是本产品组成部分 |

完整说明见 [费用与定价](docs/PRICING_AND_COSTS.md)。每次正式报价必须明确：含税与否、期限、席位、设备数、额度、更新、数据附加包和退款规则。

## 仓库与信任边界

```mermaid
flowchart LR
    U["买家自己的 Codex / ChatGPT"] --> P["公开 Plugin + Skill"]
    P -->|"Bearer token + installation ID"| M["私有远程 MCP"]
    M --> L["许可证、席位、额度、撤销"]
    M --> C["私有评分规则与报告核心"]
    U --> S["买家自己的 Seller Center / 数据账号"]
    M --> R["带 serial / run_id 的结果"]
```

公开仓库中不得提交许可证签名密钥、数据库凭据、支付密钥、真实买家令牌、私有权重或付费数据集。详细设计见 [架构](docs/ARCHITECTURE.md)。

## 面向卖家的发布入口

- [所有者部署指南](docs/OWNER_DEPLOYMENT.md)
- [销售前检查表](docs/SALE_CHECKLIST.md)
- [费用与定价](docs/PRICING_AND_COSTS.md)
- [安全政策](SECURITY.md)
- [隐私政策草案](PRIVACY.md)
- [服务条款草案](TERMS.md)
- [Source-Available Client License](LICENSE)

## 法律与品牌声明

本项目是独立工具，不代表 TikTok、TikTok Shop、OpenAI、ChatGPT、Codex 或任何第三方数据服务商背书或隶属关系。相关商标归各自权利人所有。

`LICENSE`、`TERMS.md` 与 `PRIVACY.md` 是产品化草案，不构成法律意见。发布者必须让熟悉其经营地、客户所在地、消费者保护、隐私、跨境数据和软件许可的律师审核，并替换全部占位符。

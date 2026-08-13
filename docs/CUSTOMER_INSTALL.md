# 客户安装、激活与换机

购买后你应收到：许可证计划、有效期、席位/设备上限、月度或周期额度、许可证序列号、一次性展示的许可证令牌，以及真实客服渠道。不要只凭公开 GitHub 仓库向任何第三方购买“破解版”或共享令牌。

## 1. 准备条件与费用

- 自己可用的 Codex / ChatGPT 账号；该账号或组织套餐**可能收费**，不包含在 Plugin 许可证内。
- 网络访问私有 MCP 服务。
- 有效的 Plugin 许可证，**收费**，价格以卖家订单为准。
- 如需登录 TikTok Shop Seller Center、1688 或第三方市场数据服务，使用你自己的账号；平台费、数据订阅和采购经营成本与 Plugin 许可分开。

## 2. 克隆并添加 GitHub 市场源

公开仓库地址为 `yumuyu63/tkshopsir`。仓库中的 Marketplace 是一个非默认本地 Marketplace：先克隆，再注册其本地根目录，最后按清单中的 Marketplace 名安装 Plugin。

```bash
git clone https://github.com/yumuyu63/tkshopsir.git
cd tkshopsir
codex plugin marketplace add .
codex plugin add sea-tiktok-selection@sea-selection-studio
codex plugin list
```

如卖家要求固定在某个经过验证的版本，克隆后按卖家给出的已签名/已校验标签切换，再注册 Marketplace：

```bash
git checkout <YOUR_VERIFIED_RELEASE_TAG>
codex plugin marketplace add .
codex plugin add sea-tiktok-selection@sea-selection-studio
```

添加后重启 ChatGPT/Codex 桌面应用，打开 Plugins Directory，确认并启用 **SEA TikTok Shop Selection Plugin**。安装或更新后要新建任务，已有任务不保证重新加载新 Skill 与 MCP 配置。

## 3. 生成设备安装 ID

每台设备应有自己的随机 ID，不要多台设备复制同一个值。

PowerShell：

```powershell
$env:SEA_SELECTION_INSTALLATION_ID = [guid]::NewGuid().ToString()
$env:SEA_SELECTION_INSTALLATION_ID
```

macOS / Linux：

```bash
export SEA_SELECTION_INSTALLATION_ID="$(python3 -c 'import uuid; print(uuid.uuid4())')"
printf '%s\n' "$SEA_SELECTION_INSTALLATION_ID"
```

妥善记录该 ID 以便换机或解绑。安装 ID 不是许可证令牌，但仍不应公开发布。

## 4. 安全设置许可证令牌

环境变量名称必须是：

```text
SEA_SELECTION_LICENSE_TOKEN
```

PowerShell 当前会话的无明文命令行输入示例：

```powershell
$licenseSecret = Read-Host "粘贴许可证令牌" -AsSecureString
$env:SEA_SELECTION_LICENSE_TOKEN = [System.Net.NetworkCredential]::new("", $licenseSecret).Password
Remove-Variable licenseSecret
```

macOS / Linux 当前会话：

```bash
read -rsp "粘贴许可证令牌: " SEA_SELECTION_LICENSE_TOKEN; echo
export SEA_SELECTION_LICENSE_TOKEN
```

这些示例只设置当前终端及其启动的子进程。已经运行的 ChatGPT/Codex 不会自动获得新变量；设置后应完全退出并从该环境重新启动，或使用操作系统/组织批准的秘密管理方式配置后重启应用。

不要：

- 把令牌写进 GitHub、截图、公开聊天、表格、视频或客服工单标题。
- 把令牌直接写入 `.mcp.json`、Skill、Shell profile 或示例文件。
- 使用聊天中陌生人提供的“通用激活码”。
- 与超过订单席位/设备数的人共享。

如果你怀疑令牌泄漏，立刻通过真实客服渠道要求撤销与轮换。

## 5. 首次验证

重启后，新建一个任务并先要求：

```text
检查 SEA TikTok Shop Selection Plugin 的许可证状态，只返回许可证序列号、计划、到期日、设备占用和剩余额度，不要显示原始令牌。
```

验证成功后再运行：

```text
为泰国站生成选品任务简报：总预算 2000 RMB，跨境直发，物流 10 RMB/件，12 天内送达，最低毛利率 10%，候选为冰袖、拖鞋、小风扇。
```

高级结果应包含 `license_serial` 与 `run_id`。这两个字段用于审计，不是密码；但公开传播报告会让卖家追踪到许可证来源。

## 6. 换机与席位

不要通过复制旧设备安装 ID 绕过设备上限。正确流程：

1. 记录旧设备的安装 ID 和许可证序列号，**不要发送原始令牌**。
2. 请求卖家解除旧设备绑定。
3. 在新设备生成新的安装 ID。
4. 由卖家确认解绑后激活新设备。

团队席位按订单约定使用。账号、席位、设备并不一定是同一个概念；以购买页和订单中的定义为准。

## 7. 常见错误

| 现象 | 常见原因 | 处理 |
|---|---|---|
| `401` / 未授权 | 令牌缺失、错误、过期或已轮换 | 检查环境变量名称；不要把令牌发到公开 Issue |
| `403` / 无权限 | 计划不含该能力、设备超限、许可证被撤销 | 查询计划与设备占用，联系卖家 |
| `429` / 限额 | 频率或周期额度用尽 | 等待额度重置或购买明确报价的扩容 |
| 服务不可达 | 网络、DNS、证书或服务故障 | 确认使用真实 HTTPS 域名；查看服务状态渠道 |
| Plugin 不出现 | 市场源未加入、未安装、未重启、仓库配置错误 | 在仓库根目录重跑 `codex plugin marketplace add .` 与 `codex plugin add sea-tiktok-selection@sea-selection-studio`，用 `codex plugin list` 检查，然后完全重启 |
| 数据与 Seller Center 不同 | 费率/规则日期不同或类目差异 | 以当前 Seller Center 为准，并在报告中更新假设 |

远程服务不可用或未授权时，不应生成看似完整的高级结果。请保留输入，待恢复后重新运行。

## 8. 更新或移除

```bash
git pull --ff-only
codex plugin add sea-tiktok-selection@sea-selection-studio
codex plugin list
```

更新前查看发布说明和校验值，更新后新建任务。移除时使用当前 Codex 版本的 Plugins Directory；不要把删除本地仓库误认为取消订阅。移除客户端不会自动取消付费订阅或删除服务端账号，需要按订单的取消和删除流程另行申请。

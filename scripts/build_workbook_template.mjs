import { Workbook, SpreadsheetFile } from "@oai/artifact-tool";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const outputPath = path.join(root, "plugins", "sea-tiktok-selection", "skills", "run-sea-tiktok-selection", "assets", "selection-workbook-template.xlsx");
const previewDir = process.env.SEA_SELECTION_PREVIEW_DIR || path.join(root, "dist", "workbook-previews");
await mkdir(previewDir, { recursive: true });

const C = {
  navy: "#15324B", teal: "#0F766E", blue: "#2563EB", lightBlue: "#DBEAFE",
  green: "#166534", greenFill: "#DCFCE7", red: "#B91C1C", redFill: "#FEE2E2",
  amber: "#92400E", amberFill: "#FEF3C7", input: "#FFF7D6", formula: "#E8F1FF",
  gray: "#64748B", grayFill: "#F1F5F9", border: "#CBD5E1", white: "#FFFFFF",
  black: "#0F172A"
};

const wb = Workbook.create();

function title(sheet, text, subtitle, endCol) {
  sheet.getRange(`A1:${endCol}1`).merge();
  sheet.getRange("A1").values = [[text]];
  sheet.getRange(`A1:${endCol}1`).format = {
    fill: C.navy, font: { bold: true, color: C.white, size: 18 },
    verticalAlignment: "center"
  };
  sheet.getRange(`A1:${endCol}1`).format.rowHeight = 32;
  sheet.getRange(`A2:${endCol}2`).merge();
  sheet.getRange("A2").values = [[subtitle]];
  sheet.getRange(`A2:${endCol}2`).format = {
    fill: C.lightBlue, font: { color: C.navy, italic: true, size: 10 },
    wrapText: true, verticalAlignment: "center"
  };
  sheet.getRange(`A2:${endCol}2`).format.rowHeight = 31;
}

function header(range) {
  range.format = {
    fill: C.teal, font: { bold: true, color: C.white }, horizontalAlignment: "center",
    verticalAlignment: "center", wrapText: true,
    borders: { preset: "all", style: "thin", color: C.border }
  };
  range.format.rowHeight = 34;
}

function body(range) {
  range.format = {
    verticalAlignment: "top", wrapText: true, font: { color: C.black, size: 10 },
    borders: { preset: "all", style: "thin", color: C.border }
  };
}

function widths(sheet, spec) {
  for (const [col, width] of Object.entries(spec)) sheet.getRange(`${col}:${col}`).format.columnWidth = width;
}

function table(sheet, address, name, style = "TableStyleMedium2") {
  const t = sheet.tables.add(address, true, name);
  t.style = style;
  t.showFilterButton = true;
  t.showBandedRows = true;
  return t;
}

function inputStyle(range) {
  range.format = { fill: C.input, font: { color: C.blue, bold: true }, borders: { preset: "all", style: "thin", color: C.border } };
}

function formulaStyle(range) {
  range.format = { fill: C.formula, font: { color: C.navy }, borders: { preset: "all", style: "thin", color: C.border } };
}

function statusCF(range) {
  range.conditionalFormats.add("containsText", { text: "CALCULATED", format: { fill: C.greenFill, font: { bold: true, color: C.green } } });
  range.conditionalFormats.add("containsText", { text: "ELIGIBLE", format: { fill: C.greenFill, font: { bold: true, color: C.green } } });
  range.conditionalFormats.add("containsText", { text: "LAUNCH_NOW", format: { fill: C.greenFill, font: { bold: true, color: C.green } } });
  range.conditionalFormats.add("containsText", { text: "SMALL_TEST", format: { fill: C.greenFill, font: { bold: true, color: C.green } } });
  range.conditionalFormats.add("containsText", { text: "NEEDS_DATA", format: { fill: C.amberFill, font: { bold: true, color: C.amber } } });
  range.conditionalFormats.add("containsText", { text: "CONDITIONAL", format: { fill: C.amberFill, font: { bold: true, color: C.amber } } });
  range.conditionalFormats.add("containsText", { text: "BELOW_TARGET", format: { fill: C.amberFill, font: { bold: true, color: C.amber } } });
  range.conditionalFormats.add("containsText", { text: "REJECTED", format: { fill: C.redFill, font: { bold: true, color: C.red } } });
  range.conditionalFormats.add("containsText", { text: "HOLD", format: { fill: C.redFill, font: { bold: true, color: C.red } } });
  range.conditionalFormats.add("containsText", { text: "FAIL", format: { fill: C.redFill, font: { bold: true, color: C.red } } });
}

// 1. 使用说明
const guide = wb.worksheets.add("使用说明");
title(guide, "SEA TikTok Shop 选品与利润模板", "黄色=用户/业务输入；蓝色=公开公式；服务器评分与签名结果填入对应表。Seller Center 最终费率为准；不保证销量或利润。", "J");
guide.getRange("A4:J4").values = [["步骤", "做什么", "输入/输出", "关键规则", "状态/费用", "谁付费", "是否包含在Plugin", "最终检查", "常见错误", "备注"]];
header(guide.getRange("A4:J4"));
const guideRows = [
  [1, "填任务简报", "预算/利润/履约/类目/内容", "未知值留空并写原因，不得填0", "Plugin许可：PAID", "买家", "是（授权期内）", "预算子池不超总预算", "把TBD当作0", "先定义任务再研究"],
  [2, "收集候选与来源", "商品/供应商/市场观察", "一个数字必须有source_id、日期和范围", "公开网页：FREE；数据库：OPTIONAL_PAID", "买家", "不含付费数据账号", "不把单链接计数当市场总销量", "评价数=销量", "只用合法公开/授权数据"],
  [3, "计算利润", "三情景单件经济性", "一项必填成本为空则NEEDS_DATA", "私有核心：PAID", "买家", "是（配额内）", "汇率方向、固定费只换算1次", "漏广告/退货/汇损", "表格公式公开，费率要实时确认"],
  [4, "硬门槛+排名", "ELIGIBLE/NEEDS_DATA/REJECTED", "硬门槛高于任何分数", "私有权重/规则：PAID", "买家", "是（配额内）", "强需求也可因亏损被拒绝", "需求强=必赚", "分数不代表预测订单"],
  [5, "上品日历+视频", "节点倒推与A/B测试", "搞笑负责停留，真实证明负责转化", "私有核心：PAID", "买家", "是（配额内）", "来不及12天就改本地仓或放弃", "只追播放量", "每周同时测试搞笑+证明型"],
  [6, "生成报告", "Excel/JSON/CSV/Markdown", "含serial、run_id、日期、版本、签名", "模板：FREE_LOCAL；高级报告：PAID", "买家", "模板包含", "不包含token/cookie/密钥", "把水印当绝对DRM", "水印是威慑/追溯，不是绝对防复制"],
  [7, "实际测品", "样品/采购/包装/物流/达人/广告", "业务费用单独记录", "全部为BUSINESS_COST", "买家", "否", "不把经营费用说成软件费", "认为购买Plugin包含广告物流", "买家自己支付"],
  [8, "账号/软件", "Codex/ChatGPT、Excel、Seller Center", "买家用自己账号", "POSSIBLY_PAID", "买家", "否", "不共享密码/API Key/Cookie", "售卖者共享自己账号", "依各平台套餐定价"]
];
guide.getRange("A5:J12").values = guideRows;
body(guide.getRange("A5:J12"));
table(guide, "A4:J12", "GuideTable");
widths(guide, { A: 8, B: 24, C: 27, D: 43, E: 31, F: 13, G: 23, H: 42, I: 32, J: 35 });
guide.freezePanes.freezeRows(4);

// 2. 任务简报
const brief = wb.worksheets.add("任务简报");
title(brief, "卖家选品任务简报", "填黄色单元格。TBD不能用0代替；留空时在‘缺失原因’写明。", "H");
brief.getRange("A4:H4").values = [["字段", "值", "单位/枚举", "是否必填", "缺失原因", "来源", "检查", "说明"]];
header(brief.getRange("A4:H4"));
const briefRows = [
  ["分析日期", new Date(Date.UTC(2026,7,13)), "YYYY-MM-DD", "是", "", "用户/系统", "", "费率、价格、汇率的截止日"],
  ["目标市场", "TH,VN", "TH/VN", "是", "", "用户", "", "可单站或双站"],
  ["30天总预算", 2000, "CNY", "是", "", "用户", "", "所有子预算不得超过"],
  ["最低净利率", 0.10, "%", "是", "", "用户", "", "税前贡献利润口径"],
  ["最低单件贡献利润", null, "CNY", "建议", "TBD", "用户", "", "空值不作硬门槛"],
  ["目标售价区间", null, "THB/VND", "建议", "需先研究价格带", "用户/研究", "", "分市场填写"],
  ["履约方式", "CROSS_BORDER_DIRECT,HYBRID", "枚举", "是", "", "用户", "", "跨境直发/本地仓/混合"],
  ["单件物流", 10, "CNY", "建议", "", "用户/询价", "", "必须确认产品+包装后"],
  ["最大送达天数", 12, "天", "是", "", "用户", "", "不含不可控异常但要留缓冲"],
  ["最大计费重量", 2, "kg", "是", "", "用户", "", "max(实重,体积重)"],
  ["样品预算", 400, "CNY", "是", "", "用户", "", ""],
  ["内容预算", 200, "CNY", "是", "", "用户", "", ""],
  ["达人预算", 300, "CNY", "是", "", "用户", "", ""],
  ["广告预算", 500, "CNY", "是", "", "用户", "", ""],
  ["库存预算", 600, "CNY", "是", "", "用户", "", ""],
  ["首批单SKU上限", null, "件", "建议", "TBD", "用户", "", ""],
  ["偏好类目", "棉纺/衣服/日常必需", "文本", "否", "", "用户", "", ""],
  ["排除类目", "液体/需许可证类目", "文本", "是", "", "用户", "", ""],
  ["每周可做视频", 24, "条", "是", "", "用户", "", ""],
  ["达人资源", "NONE", "枚举", "否", "", "用户", "", ""],
  ["供应链状态", "NOT_CONFIRMED", "枚举", "是", "", "用户", "", ""]
];
brief.getRange("A5:H25").values = briefRows;
body(brief.getRange("A5:H25"));
inputStyle(brief.getRange("B5:B25"));
inputStyle(brief.getRange("E5:E25"));
brief.getRange("B5").setNumberFormat("yyyy-mm-dd");
brief.getRange("B8").setNumberFormat("0.0%");
for (let r = 5; r <= 25; r++) brief.getRange(`G${r}`).formulas = [[`=IF(D${r}="是",IF(B${r}="","NEEDS_DATA","OK"),IF(AND(B${r}="",E${r}=""),"NEEDS_REASON","OK"))`]];
formulaStyle(brief.getRange("G5:G25"));
statusCF(brief.getRange("G5:G25"));
brief.getRange("B6").dataValidation = { rule: { type: "list", values: ["TH", "VN", "TH,VN"] } };
brief.getRange("B11").dataValidation = { rule: { type: "list", values: ["CROSS_BORDER_DIRECT", "LOCAL_STOCK", "HYBRID", "CROSS_BORDER_DIRECT,HYBRID"] } };
brief.getRange("B24").dataValidation = { rule: { type: "list", values: ["NONE", "SOME", "ESTABLISHED"] } };
brief.getRange("B25").dataValidation = { rule: { type: "list", values: ["NOT_CONFIRMED", "QUOTED", "SAMPLED", "READY"] } };
table(brief, "A4:H25", "BriefTable");
widths(brief, { A: 31, B: 30, C: 18, D: 12, E: 31, F: 18, G: 18, H: 44 });
brief.freezePanes.freezeRows(4);

// 3. 候选商品
const cand = wb.worksheets.add("候选商品");
title(cand, "候选商品与供应商输入", "一行=一个明确SKU×一个市场。不要把‘冰丝’当纤维成分；必须记录单位是件/双/套。", "X");
const candHeaders = ["候选ID", "商品名", "市场", "明确SKU", "三级类目", "单位", "供应商ID", "货价低CNY", "货价中CNY", "货价高CNY", "MOQ", "样品费CNY", "实重kg", "长cm", "宽cm", "高cm", "体积重kg", "计费重kg", "生产天数", "物流天数", "风险标记", "证书/报告", "source_ids", "数据状态"];
cand.getRange("A4:X4").values = [candHeaders]; header(cand.getRange("A4:X4"));
cand.getRange("A5:X34").values = Array.from({length: 30}, () => Array(24).fill(null)); body(cand.getRange("A5:X34"));
cand.getRange("A5:X5").values = [["EXAMPLE-ICE-SLEEVE-TH", "冰袖两双装", "TH", "1双手背覆盖+1双直筒；成人通用", "服饰配件/手臂套", "套", "SUPPLIER-TBD", 4, 7, 12, 10, 20, 0.14, 22, 13, 3, null, null, 3, 10, "UPF/凉感报告待核", "待匹配SKU报告", "SP04;THP04", null]];
for (let r=5; r<=34; r++) {
  cand.getRange(`Q${r}`).formulas = [[`=IF(OR(N${r}="",O${r}="",P${r}=""),"",N${r}*O${r}*P${r}/6000)`]];
  cand.getRange(`R${r}`).formulas = [[`=IF(AND(M${r}="",Q${r}=""),"",MAX(M${r},Q${r}))`]];
  cand.getRange(`X${r}`).formulas = [[`=IF(B${r}="","",IF(COUNTBLANK(C${r}:W${r})>0,"NEEDS_DATA","READY"))`]];
}
inputStyle(cand.getRange("A5:P34")); inputStyle(cand.getRange("S5:W34")); formulaStyle(cand.getRange("Q5:R34")); formulaStyle(cand.getRange("X5:X34"));
cand.getRange("C5:C34").dataValidation = { rule: { type: "list", values: ["TH", "VN"] } };
cand.getRange("F5:F34").dataValidation = { rule: { type: "list", values: ["件", "双", "套", "组"] } };
statusCF(cand.getRange("X5:X34"));
cand.getRange("R5:R34").conditionalFormats.add("cellIs", { operator: "greaterThan", formula: "='任务简报'!$B$14", format: { fill: C.redFill, font: { bold:true, color:C.red } } });
table(cand, "A4:X34", "CandidateTable");
widths(cand, { A:24,B:22,C:10,D:40,E:27,F:10,G:20,H:13,I:13,J:13,K:10,L:14,M:12,N:10,O:10,P:10,Q:14,R:14,S:12,T:12,U:35,V:32,W:25,X:17 });
cand.freezePanes.freezeRows(4); cand.freezePanes.freezeColumns(4);

// 4. 费用假设
const fees = wb.worksheets.add("费用假设");
title(fees, "泰国/越南规划费用表", "这些是有版本的规划值，不是永久默认。每次上品前用当前Seller Center的店铺类型+三级类目复核。", "N");
fees.getRange("A4:N4").values = [["profile_id", "市场", "店铺类型", "类目/适用范围", "币种", "佣金率", "交易费率", "Growth/服务费率", "固定订单费", "生效日", "复核日", "source_ids", "收费状态", "备注"]]; header(fees.getRange("A4:N4"));
const feeRows = [
  ["TH-NORMAL-PLAN", "TH", "NON_MALL", "普通类规划示例", "THB", 0.107, 0.0321, 0.0803, 1.07, new Date(Date.UTC(2026,6,5)), new Date(Date.UTC(2026,8,1)), "FTH1;FTH2;FTH3;FTH4", "FREE_SOURCE+PAID_CORE", "需按三级类目确认"],
  ["TH-FASHION-PLAN", "TH", "NON_MALL", "服饰规划示例", "THB", 0.1177, 0.0321, 0.0803, 1.07, new Date(Date.UTC(2026,6,5)), new Date(Date.UTC(2026,8,1)), "FTH1;FTH2;FTH3;FTH4", "FREE_SOURCE+PAID_CORE", "需按三级类目确认"],
  ["TH-ELEC-PLAN", "TH", "NON_MALL", "电子服务费示例；佣金留空", "THB", null, 0.0321, 0.0696, 1.07, new Date(Date.UTC(2026,6,5)), new Date(Date.UTC(2026,8,1)), "FTH1;FTH2;FTH3;FTH4", "FREE_SOURCE+PAID_CORE", "含电池还需文件/物流确认"],
  ["VN-UNLISTED-FALLBACK", "VN", "NON_MALL", "未列三级类目仅作回退", "VND", 0.14, 0.06, 0, 3000, new Date(Date.UTC(2026,6,3)), new Date(Date.UTC(2026,8,1)), "FVN1;FVN2;FVN3", "FREE_SOURCE+PAID_CORE", "不能覆盖已列明的类目费率"]
];
fees.getRange("A5:N8").values = feeRows; body(fees.getRange("A5:N8"));
fees.getRange("F5:H8").setNumberFormat("0.00%"); fees.getRange("J5:K8").setNumberFormat("yyyy-mm-dd");
table(fees, "A4:N8", "FeeProfileTable"); widths(fees, {A:24,B:10,C:16,D:35,E:10,F:13,G:13,H:16,I:16,J:13,K:13,L:28,M:27,N:42});
fees.freezePanes.freezeRows(4);

// 5. 利润测算
const profit = wb.worksheets.add("利润测算");
title(profit, "单件经济性：保守 / 基准 / 乐观", "每行所有黄色输入必须显式填写，包括费率为0的情况；只要一项空缺，状态就是NEEDS_DATA，不会假定为0。", "AH");
const pHeaders = ["row_id", "商品", "市场", "情景", "币种", "挂牌价", "卖家折扣率", "1CNY=当地币", "汇率日", "货价CNY", "包装CNY", "国内段CNY", "跨境/履约CNY", "佣金率", "交易费率", "Growth/服务费", "固定订单费当地币", "达人率", "广告预留率", "退货预留率", "汇损率", "税/合规CNY", "其他CNY", "目标净利率", "折后收入当地币", "折后收入CNY", "总比例费率", "固定成本CNY", "总成本CNY", "贡献利润CNY", "贡献净利率", "保本挂牌价", "目标净利挂牌价", "状态"];
profit.getRange("A4:AH4").values = [pHeaders]; header(profit.getRange("A4:AH4"));
profit.getRange("A5:AH34").values = Array.from({length: 30}, () => Array(34).fill(null)); body(profit.getRange("A5:AH34"));
profit.getRange("A5:X5").values = [["EXAMPLE-TH-ICE-SLEEVE-BASE", "冰袖两双装", "TH", "BASE", "THB", 169, 0.05, 4.9, new Date(Date.UTC(2026,7,13)), 7, 1, 1, 10, 0.107, 0.0321, 0.0803, 1.07, 0, 0.05, 0.04, 0.02, 1, 0, 0.10]];
for (let r=5; r<=34; r++) {
  profit.getRange(`Y${r}`).formulas = [[`=IF(B${r}="","",IF(COUNTBLANK(F${r}:X${r})>0,"",F${r}*(1-G${r})))`]];
  profit.getRange(`Z${r}`).formulas = [[`=IF(Y${r}="","",Y${r}/H${r})`]];
  profit.getRange(`AA${r}`).formulas = [[`=IF(B${r}="","",IF(COUNTBLANK(N${r}:U${r})>0,"",SUM(N${r}:P${r})+SUM(R${r}:U${r})))`]];
  profit.getRange(`AB${r}`).formulas = [[`=IF(B${r}="","",IF(COUNTBLANK(H${r}:M${r})+COUNTBLANK(Q${r})+COUNTBLANK(V${r}:W${r})>0,"",SUM(J${r}:M${r})+Q${r}/H${r}+SUM(V${r}:W${r})))`]];
  profit.getRange(`AC${r}`).formulas = [[`=IF(OR(Z${r}="",AA${r}="",AB${r}=""),"",Z${r}*AA${r}+AB${r})`]];
  profit.getRange(`AD${r}`).formulas = [[`=IF(OR(Z${r}="",AC${r}=""),"",Z${r}-AC${r})`]];
  profit.getRange(`AE${r}`).formulas = [[`=IF(OR(AD${r}="",Z${r}=0),"",AD${r}/Z${r})`]];
  profit.getRange(`AF${r}`).formulas = [[`=IF(OR(AA${r}="",AB${r}=""),"",IF(OR(1-AA${r}<=0,1-G${r}<=0),"不可达",AB${r}/(1-AA${r})*H${r}/(1-G${r})))`]];
  profit.getRange(`AG${r}`).formulas = [[`=IF(OR(AA${r}="",AB${r}=""),"",IF(OR(1-AA${r}-X${r}<=0,1-G${r}<=0),"不可达",AB${r}/(1-AA${r}-X${r})*H${r}/(1-G${r})))`]];
  profit.getRange(`AH${r}`).formulas = [[`=IF(B${r}="","",IF(COUNTBLANK(F${r}:X${r})>0,"NEEDS_DATA",IF(AD${r}<0,"REJECTED",IF(AE${r}<X${r},"BELOW_TARGET","CALCULATED"))))`]];
}
inputStyle(profit.getRange("A5:X34")); formulaStyle(profit.getRange("Y5:AH34"));
profit.getRange("C5:C34").dataValidation = { rule: { type: "list", values: ["TH", "VN"] } };
profit.getRange("D5:D34").dataValidation = { rule: { type: "list", values: ["CONSERVATIVE", "BASE", "UPSIDE"] } };
profit.getRange("E5:E34").dataValidation = { rule: { type: "list", values: ["THB", "VND"] } };
profit.getRange("G5:G34").setNumberFormat("0.0%"); profit.getRange("N5:P34").setNumberFormat("0.00%"); profit.getRange("R5:X34").setNumberFormat("0.0%");
profit.getRange("I5:I34").setNumberFormat("yyyy-mm-dd");
profit.getRange("AE5:AE34").setNumberFormat("0.0%");
profit.getRange("AD5:AD34").conditionalFormats.add("cellIs", { operator: "lessThan", formula: 0, format: { fill:C.redFill, font:{bold:true,color:C.red} } });
profit.getRange("AD5:AD34").conditionalFormats.add("cellIs", { operator: "greaterThanOrEqual", formula: 0, format: { fill:C.greenFill, font:{bold:true,color:C.green} } });
statusCF(profit.getRange("AH5:AH34")); table(profit, "A4:AH34", "EconomicsTable");
for (const col of ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z","AA","AB","AC","AD","AE","AF","AG","AH"]) profit.getRange(`${col}:${col}`).format.columnWidth = ["A","B"].includes(col)?24:(col==="AH"?17:14);
profit.freezePanes.freezeRows(4); profit.freezePanes.freezeColumns(5);

// 6. 评分排行
const rank = wb.worksheets.add("评分排行");
title(rank, "服务器硬门槛与排名结果", "此表填入MCP score_candidates输出。公开模板不含私有权重；硬门槛始终覆盖分数。", "Q");
const rankHeaders = ["排名", "product_id", "商品", "市场", "资格状态", "建议", "分数", "分带", "计费重kg", "贡献利润CNY", "净利率", "硬门槛原因", "缺失数据", "风险", "source_ids", "证据置信度", "最终判断"];
rank.getRange("A4:Q4").values = [rankHeaders]; header(rank.getRange("A4:Q4"));
rank.getRange("A5:Q34").values = Array.from({length:30},()=>Array(17).fill(null)); body(rank.getRange("A5:Q34")); inputStyle(rank.getRange("A5:Q34"));
rank.getRange("E5:E34").dataValidation = { rule:{type:"list",values:["ELIGIBLE","NEEDS_DATA","REJECTED"]} };
rank.getRange("F5:F34").dataValidation = { rule:{type:"list",values:["LAUNCH_NOW","SMALL_TEST","CONDITIONAL","HOLD"]} };
rank.getRange("G5:G34").dataValidation = { rule:{type:"decimal",operator:"between",formula1:0,formula2:100} };
statusCF(rank.getRange("E5:F34")); table(rank,"A4:Q34","RankingTable");
widths(rank,{A:10,B:22,C:22,D:10,E:17,F:17,G:10,H:13,I:14,J:16,K:13,L:40,M:38,N:35,O:28,P:14,Q:38}); rank.freezePanes.freezeRows(4); rank.freezePanes.freezeColumns(4);

// 7. 上品日历
const cal = wb.worksheets.add("上品日历");
title(cal, "上品窗口与里程碑", "从主销窗口倒推样品、下单、发货、本地库存、上架和内容。错过最晚日期就不应强行跨境追节点。", "P");
const calHeaders=["product_id","商品","市场","地区/因素","需求","履约模式","主销开始","主销结束","样品最晚下单","大货最晚下单","最晚发货","本地库存就绪","最晚上架","内容开始","状态","建议动作"];
cal.getRange("A4:P4").values=[calHeaders]; header(cal.getRange("A4:P4")); cal.getRange("A5:P34").values=Array.from({length:30},()=>Array(16).fill(null)); body(cal.getRange("A5:P34")); inputStyle(cal.getRange("A5:P34"));
cal.getRange("F5:F34").dataValidation={rule:{type:"list",values:["CROSS_BORDER_DIRECT","LOCAL_STOCK","HYBRID"]}};
cal.getRange("G5:N34").setNumberFormat("yyyy-mm-dd"); statusCF(cal.getRange("O5:O34")); table(cal,"A4:P34","CalendarTable"); widths(cal,{A:22,B:22,C:10,D:30,E:38,F:21,G:13,H:13,I:17,J:17,K:14,L:17,M:14,N:14,O:22,P:42}); cal.freezePanes.freezeRows(4); cal.freezePanes.freezeColumns(3);

// 8. 视频计划
const video = wb.worksheets.add("视频计划");
title(video, "搞笑钩子 + 真实证明 / 传统证明型 A-B 计划", "搞笑是停留假设，不是出单保证。每条必须让商品与痛点、真实实验和CTA连在一起。", "R");
const vHeaders=["周","槽位","商品","市场","格式", "0-3秒钩子","3-8秒痛点","8-15秒商品出现","15-22秒真实证明","22-28秒CTA","本地字幕","禁止表述","发布日","视频ID","3秒留存","商品点击率","付款转化率","每千播放贡献利润"];
video.getRange("A4:R4").values=[vHeaders]; header(video.getRange("A4:R4")); video.getRange("A5:R100").values=Array.from({length:96},()=>Array(18).fill(null)); body(video.getRange("A5:R100")); inputStyle(video.getRange("A5:R100"));
for(let r=5;r<=100;r++){video.getRange(`A${r}`).values=[[Math.floor((r-5)/24)+1]];video.getRange(`B${r}`).values=[[(r-5)%24+1]];}
video.getRange("E5:E100").dataValidation={rule:{type:"list",values:["ABSTRACT_HOOK_PROOF","PROOF_FIRST"]}}; video.getRange("M5:M100").setNumberFormat("yyyy-mm-dd"); video.getRange("O5:Q100").setNumberFormat("0.0%");
table(video,"A4:R100","VideoPlanTable"); widths(video,{A:7,B:8,C:22,D:10,E:25,F:36,G:36,H:36,I:38,J:30,K:28,L:38,M:13,N:18,O:13,P:15,Q:15,R:20}); video.freezePanes.freezeRows(4); video.freezePanes.freezeColumns(5);

// 9. 来源证据
const src = wb.worksheets.add("来源证据");
title(src, "来源与证据账本", "一条记录只支持一个明确事实。公开列表页的显示销量/评价只属于该列表，不能写成市场总销量。", "O");
const sHeaders=["source_id","发布者/平台","URL/授权文件ID","来源类型","观察日","生效日","支持的事实","观察范围","置信度","收费状态","可再分发状态","支持source_ids","是否过期","商品/市场","备注"];
src.getRange("A4:O4").values=[sHeaders]; header(src.getRange("A4:O4")); src.getRange("A5:O104").values=Array.from({length:100},()=>Array(15).fill(null)); body(src.getRange("A5:O104")); inputStyle(src.getRange("A5:O104"));
src.getRange("D5:D104").dataValidation={rule:{type:"list",values:["OFFICIAL","USER_EXPORT","SUPPLIER_QUOTE","PUBLIC_LISTING","LICENSED_DATASET","INFERENCE"]}};
src.getRange("I5:I104").dataValidation={rule:{type:"list",values:["HIGH","MEDIUM","LOW","UNVERIFIED"]}};
src.getRange("J5:J104").dataValidation={rule:{type:"list",values:["FREE","PAID","OPTIONAL_PAID","BUSINESS_COST"]}};
src.getRange("E5:F104").setNumberFormat("yyyy-mm-dd"); statusCF(src.getRange("I5:I104")); table(src,"A4:O104","EvidenceTable"); widths(src,{A:20,B:25,C:50,D:20,E:13,F:13,G:55,H:22,I:14,J:18,K:24,L:25,M:14,N:25,O:40}); src.freezePanes.freezeRows(4); src.freezePanes.freezeColumns(3);

// 10. 报告审计
const audit = wb.worksheets.add("报告审计");
title(audit, "授权水印、版本与质量检查", "完整高级报告必须填服务器返回的serial、run_id、版本和签名。这是追溯/篡改检查，不是绝对DRM。", "H");
audit.getRange("A4:D4").values=[["审计字段","值","来源","说明"]]; header(audit.getRange("A4:D4"));
const auditRows=[
  ["license_serial","","服务器","SEA-YYYY-XXXXXXXXXX；不是live token"],
  ["run_id","","服务器","每次运行唯一"],
  ["generated_at","","服务器","ISO8601+时区"],
  ["data_as_of",new Date(Date.UTC(2026,7,13)),"服务器","费率/价格/规则截止日"],
  ["plugin_version","1.0.0","公开Plugin",""],
  ["core_version","","私有服务",""],
  ["rules_version","","私有服务",""],
  ["fee_pack_version","","私有服务",""],
  ["signature_algorithm","HMAC-SHA256","服务器","V1服务端完整性检查"],
  ["signature","","服务器","64位hex；不要自己编造"]
];
audit.getRange("A5:D14").values=auditRows; body(audit.getRange("A5:D14")); inputStyle(audit.getRange("B5:B14")); audit.getRange("B8").setNumberFormat("yyyy-mm-dd"); table(audit,"A4:D14","AuditTable");
audit.getRange("F4:H4").values=[["质量检查","结果","要求"]]; header(audit.getRange("F4:H4"));
const checks=[
  ["任务必填字段",null,"0个NEEDS_DATA"],
  ["预算子池合计",null,"≤30天总预算"],
  ["候选数据缺失",null,"0个NEEDS_DATA才可定利润"],
  ["利润计算行",null,"不得将NEEDS_DATA写成已计算"],
  ["负利润行",null,"必须拒绝/重定价"],
  ["来源数",null,"所有重要外部事实有source_id"],
  ["证据URL缺失",null,"0（授权文件ID可替代）"],
  ["报告授权字段",null,"serial/run_id/core/rules/signature均不空"],
  ["公式错误",null,"0"],
  ["结论",null,"PASS后仍需Seller Center与供应商最终确认"]
];
audit.getRange("F5:H14").values=checks; body(audit.getRange("F5:H14"));
audit.getRange("G5").formulas=[[`=COUNTIF('任务简报'!G5:G25,"NEEDS_DATA")`]];
audit.getRange("G6").formulas=[[`=SUM('任务简报'!B15:B19)-'任务简报'!B7`]];
audit.getRange("G7").formulas=[[`=COUNTIF('候选商品'!X5:X34,"NEEDS_DATA")`]];
audit.getRange("G8").formulas=[[`=COUNTIF('利润测算'!AH5:AH34,"CALCULATED")+COUNTIF('利润测算'!AH5:AH34,"BELOW_TARGET")+COUNTIF('利润测算'!AH5:AH34,"REJECTED")`]];
audit.getRange("G9").formulas=[[`=COUNTIF('利润测算'!AD5:AD34,"<0")`]];
audit.getRange("G10").formulas=[[`=COUNTA('来源证据'!A5:A104)`]];
audit.getRange("G11").formulas=[[`=COUNTIFS('来源证据'!A5:A104,"<>",'来源证据'!C5:C104,"")`]];
audit.getRange("G12").formulas=[[`=COUNTBLANK(B5:B6)+COUNTBLANK(B10:B11)+COUNTBLANK(B14)`]];
audit.getRange("G13").formulas=[[`=COUNTIF('利润测算'!A5:AH34,"#REF!")+COUNTIF('利润测算'!A5:AH34,"#DIV/0!")+COUNTIF('利润测算'!A5:AH34,"#VALUE!")+COUNTIF('利润测算'!A5:AH34,"#NAME?")+COUNTIF('利润测算'!A5:AH34,"#N/A")`]];
audit.getRange("G14").formulas=[[`=IF(AND(G5=0,G6<=0,G11=0,G12=0,G13=0),"PASS","REVIEW")`]];
formulaStyle(audit.getRange("G5:G14")); statusCF(audit.getRange("G14")); audit.getRange("G5:G13").conditionalFormats.add("cellIs",{operator:"greaterThan",formula:0,format:{fill:C.amberFill,font:{color:C.amber,bold:true}}});
widths(audit,{A:25,B:42,C:20,D:45,F:28,G:18,H:48}); audit.freezePanes.freezeRows(4);

// 检查、渲染和导出
console.log((await wb.inspect({kind:"table",sheetId:"利润测算",range:"A4:AH8",include:"values,formulas",maxChars:12000})).ndjson);
console.log((await wb.inspect({kind:"table",sheetId:"报告审计",range:"A4:H14",include:"values,formulas",maxChars:9000})).ndjson);
try {
  const errors = await wb.inspect({kind:"match",searchTerm:"^#(REF!|DIV/0!|VALUE!|NAME\\?|N/A|NUM!|SPILL!)$",options:{useRegex:true,maxResults:200},maxChars:5000});
  console.log("FORMULA_ERRORS\n" + errors.ndjson);
} catch (error) { console.log("FORMULA_ERROR_SCAN_FALLBACK=" + error.message); }

const renders = [
  ["使用说明","A1:J12","01-guide.png",0.75], ["任务简报","A1:H25","02-brief.png",0.85],
  ["候选商品","A1:X12","03-candidates.png",0.6], ["费用假设","A1:N10","04-fees.png",0.75],
  ["利润测算","A1:R10","05a-economics-input.png",0.6], ["利润测算","S1:AH10","05b-economics-output.png",0.6],
  ["评分排行","A1:Q12","06-ranking.png",0.7], ["上品日历","A1:P12","07-calendar.png",0.7],
  ["视频计划","A1:R12","08-video.png",0.65], ["来源证据","A1:O12","09-evidence.png",0.7],
  ["报告审计","A1:H14","10-audit.png",0.9]
];
for (const [sheetName, range, file, scale] of renders) {
  const image = await wb.render({sheetName, range, scale, format:"png"});
  await writeFile(`${previewDir}/${file}`, await image.bytes());
}

const xlsx = await SpreadsheetFile.exportXlsx(wb);
await xlsx.save(outputPath);
console.log(`OUTPUT=${outputPath}`);

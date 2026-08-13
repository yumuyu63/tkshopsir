import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const workbookPath = path.join(root, "plugins", "sea-tiktok-selection", "skills", "run-sea-tiktok-selection", "assets", "selection-workbook-template.xlsx");

const input = await FileBlob.load(workbookPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const sheets = await workbook.inspect({ kind: "sheet", include: "id,name", maxChars: 4000 });
const economics = await workbook.inspect({ kind: "table", sheetId: "利润测算", range: "A4:AH6", include: "values,formulas", maxChars: 12000 });
const audit = await workbook.inspect({ kind: "table", sheetId: "报告审计", range: "A4:H14", include: "values,formulas", maxChars: 9000 });
const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "^#(REF!|DIV/0!|VALUE!|NAME\\?|N/A|NUM!|SPILL!)$",
  options: { useRegex: true, maxResults: 200 },
  maxChars: 5000,
});

const expectedSheets = ["使用说明", "任务简报", "候选商品", "费用假设", "利润测算", "评分排行", "上品日历", "视频计划", "来源证据", "报告审计"];
for (const name of expectedSheets) {
  if (!sheets.ndjson.includes(`\"name\":\"${name}\"`)) throw new Error(`Missing worksheet: ${name}`);
}
if (!economics.ndjson.includes("BELOW_TARGET")) throw new Error("The example economics row did not calculate as expected.");
if (!audit.ndjson.includes("HMAC-SHA256")) throw new Error("Audit metadata is missing.");
if (!errors.ndjson.includes("matched 0 entries")) throw new Error(`Formula error scan failed: ${errors.ndjson}`);

console.log(`Workbook re-import verification passed: ${workbookPath}`);

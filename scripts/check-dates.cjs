const fs = require("fs");
const ts = require("typescript");
const vm = require("vm");

let source = fs.readFileSync("lib/dates.ts", "utf8");

source = source.replace(
  /^import.*$/m,
  'const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]; const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];'
);
source = source.replace(/export function /g, "function ");
source +=
  "\nexports.getISTNow = getISTNow; exports.getMondayOfWeek = getMondayOfWeek; exports.getActiveWeekStart = getActiveWeekStart; exports.getActiveWeekDays = getActiveWeekDays;";
source = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020
  }
}).outputText;

const context = { exports: {}, Date, Intl };
vm.createContext(context);
vm.runInContext(source, context);

const cases = [
  ["Friday before cutoff", "2026-07-03T06:30:00.000Z", "2026-06-29"],
  ["Saturday 8:59 PM IST", "2026-07-04T15:29:00.000Z", "2026-06-29"],
  ["Saturday 9:00 PM IST", "2026-07-04T15:30:00.000Z", "2026-07-06"],
  ["Sunday after cutoff", "2026-07-05T06:30:00.000Z", "2026-07-06"],
  ["Monday after cutoff", "2026-07-06T06:30:00.000Z", "2026-07-06"]
];

for (const [name, iso, expected] of cases) {
  const actual = context.exports.getActiveWeekStart(new Date(iso));
  console.log(`${name}: ${actual} expected ${expected}`);

  if (actual !== expected) {
    process.exitCode = 1;
  }
}

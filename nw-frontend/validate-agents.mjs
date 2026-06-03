import ts from 'typescript';
import path from 'path';
import fs from 'fs';
const configPath = path.resolve('tsconfig.json');
const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
if (configFile.error) {
  console.error('Config load error:', configFile.error.messageText || configFile.error);
  process.exit(1);
}
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.dirname(configPath));
const files = [
  path.resolve('src/pages/analytics/AnalyticsPage.tsx'),
  path.resolve('src/hooks/useAnalytics.ts'),
];
const program = ts.createProgram(files, { ...parsed.options, noEmit: true });
const diagnostics = ts.getPreEmitDiagnostics(program);
const targets = new Set(files.map((f) => path.normalize(f)));
let hasErrors = false;
for (const diag of diagnostics) {
  if (!diag.file) continue;
  const fileName = path.normalize(diag.file.fileName);
  if (!targets.has(fileName)) continue;
  hasErrors = true;
  const message = ts.flattenDiagnosticMessageText(diag.messageText, '\n');
  if (diag.file && diag.start !== undefined) {
    const { line, character } = diag.file.getLineAndCharacterOfPosition(diag.start);
    console.error(`${path.relative(process.cwd(), diag.file.fileName)}:${line + 1}:${character + 1} - ${message}`);
  } else {
    console.error(message);
  }
}
if (!hasErrors) {
  console.log('NO_ERRORS');
  process.exit(0);
}
process.exit(1);

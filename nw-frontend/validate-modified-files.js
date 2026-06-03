const ts = require('./node_modules/typescript');
const path = require('path');
const configPath = path.resolve('tsconfig.json');
const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
if (configFile.error) {
  console.error('Config load error:', configFile.error);
  process.exit(1);
}
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.dirname(configPath));
const files = [
  path.resolve('src/components/layout/AiGenerateModal.tsx'),
  path.resolve('src/hooks/useContent.ts'),
  path.resolve('src/pages/content/ContentCreatePage.tsx'),
];
const program = ts.createProgram(files, parsed.options);
const diagnostics = ts.getPreEmitDiagnostics(program);
if (diagnostics.length === 0) {
  console.log('NO_ERRORS');
  process.exit(0);
}
for (const diag of diagnostics) {
  const message = ts.flattenDiagnosticMessageText(diag.messageText, '\n');
  if (diag.file && diag.start !== undefined) {
    const { line, character } = diag.file.getLineAndCharacterOfPosition(diag.start);
    console.error(`${diag.file.fileName}:${line + 1}:${character + 1} - ${message}`);
  } else {
    console.error(message);
  }
}
process.exit(1);

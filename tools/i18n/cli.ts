// Validates the translation catalogs and regenerates the message schema.
// Usage: node tools/i18n/cli.ts   (yarn i18n)
import { compileProject, writeIfChanged } from "./project.ts";

const dir = "app/i18n/locales";
const schemaFile = "app/i18n/messages.generated.ts";

try {
  const { schema, warnings, files } = compileProject(dir);
  warnings.forEach((warning) => console.warn(`warning: ${warning}`));
  const changed = writeIfChanged(schemaFile, schema);
  console.log(
    `i18n: ${files.length} catalogs OK${changed ? `, updated ${schemaFile}` : ""}`
  );
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

import { resolve } from "node:path";
import { normalizePath, type Plugin } from "vite";
import { compileProject, writeIfChanged, type CompiledProject } from "./project.ts";

interface Options {
  /** Directory holding <locale>.po files, relative to the Vite root. */
  dir: string;
  /** Generated TypeScript schema, relative to the Vite root. */
  schemaFile: string;
}

/**
 * Turns `import catalog from "./locales/en.po"` into a precompiled message
 * catalog, validates all catalogs together, and keeps the generated schema up
 * to date. Invalid catalogs fail the build; in dev they show in the overlay.
 */
export function poCatalogs(options: Options): Plugin {
  let dir = "";
  let schemaFile = "";
  let isBuild = false;
  let project: CompiledProject | undefined;

  const compile = () => {
    if (!project) {
      project = compileProject(dir);
      writeIfChanged(schemaFile, project.schema);
      project.warnings.forEach((warning) => console.warn(`[i18n] ${warning}`));
    }
    return project;
  };

  return {
    name: "po-catalogs",
    enforce: "pre",

    configResolved(config) {
      dir = normalizePath(resolve(config.root, options.dir));
      schemaFile = normalizePath(resolve(config.root, options.schemaFile));
      isBuild = config.command === "build";
    },

    buildStart() {
      try {
        compile();
      } catch (error) {
        // Fail the build; in dev keep the server up and report on load.
        if (isBuild) throw error;
        console.error(`[i18n] ${(error as Error).message}`);
      }
    },

    load(id) {
      const file = id.split("?", 1)[0];
      if (!file.endsWith(".po") || !file.startsWith(dir)) return;
      let compiled: CompiledProject;
      try {
        compiled = compile();
      } catch (error) {
        return this.error((error as Error).message);
      }
      // Every catalog is validated against the others, so any of them changing
      // invalidates all of them.
      compiled.files.forEach((po) => this.addWatchFile(po));
      const locale = file.slice(dir.length + 1, -".po".length);
      return `export default ${JSON.stringify(compiled.catalogs[locale])};`;
    },

    watchChange(id) {
      if (id.endsWith(".po")) project = undefined;
    },

    handleHotUpdate({ file, server }) {
      if (!file.endsWith(".po")) return;
      project = undefined;
      const { moduleGraph } = server;
      for (const module of moduleGraph.idToModuleMap.values()) {
        if (module.file?.endsWith(".po")) moduleGraph.invalidateModule(module);
      }
    },
  };
}

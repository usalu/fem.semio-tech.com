import { K as dependsOnToPluginDependencies, O as pluginDescriptorUrl, b as blake3Hex } from "./chunk-DN23-ghb.js";
class PluginModuleUnavailableError extends Error {
  name = "PluginModuleUnavailableError";
  sourceId;
  pluginId;
  constructor(sourceId, pluginId, detail) {
    super(`plugin module ${pluginId} is unavailable from source ${sourceId}: ${detail}`);
    this.sourceId = sourceId;
    this.pluginId = pluginId;
  }
}
async function requireServedPluginModule(sourceId, pluginId, moduleUrl, signal) {
  const response = await fetch(pluginDescriptorUrl(moduleUrl), { method: "HEAD", signal, cache: "no-store" });
  await response.arrayBuffer();
  if (!response.ok) throw new PluginModuleUnavailableError(sourceId, pluginId, `descriptor answered HTTP ${response.status}`);
}
function createBundledPluginSource(registry) {
  const byId = new Map(registry.map((entry) => [entry.pluginId, entry]));
  const bootVersion = Date.now();
  const snapshot = { kind: "snapshot", plugins: registry.map((entry) => ({ pluginId: entry.pluginId, rebuiltAt: void 0 })) };
  return {
    id: "bundled",
    async list() {
      return registry;
    },
    async acquireModule(pluginId, rebuiltAt, acquisition) {
      const entry = byId.get(pluginId);
      if (!entry) throw new PluginModuleUnavailableError("bundled", pluginId, "no registry entry");
      await requireServedPluginModule("bundled", pluginId, entry.moduleUrl, acquisition.signal);
      const separator = entry.moduleUrl.includes("?") ? "&" : "?";
      const stamp = rebuiltAt ?? bootVersion;
      return { moduleUrl: `${entry.moduleUrl}${separator}v=${stamp}`, rebuiltAt: stamp };
    },
    subscribe(listener) {
      queueMicrotask(() => listener(snapshot));
      return () => {
      };
    }
  };
}
function extensionRegistryFromCatalog(catalog) {
  return catalog.extensions.map((target) => ({
    pluginId: target.pluginId,
    moduleUrl: catalog.extensionModuleUrl(target.pluginId),
    contributes: target.contributes,
    consumes: target.consumes,
    activationEvents: target.activationEvents,
    dependencies: dependsOnToPluginDependencies(target.dependsOn)
  }));
}
function multiplexPluginSources(...sources) {
  if (sources.length === 0) throw new Error("multiplexPluginSources requires at least one source");
  if (sources.length === 1) {
    const source = sources[0];
    if (!source) throw new Error("multiplexPluginSources requires an occupied source");
    return source;
  }
  return {
    id: sources.map((source) => source.id).join("+"),
    async list() {
      const merged = /* @__PURE__ */ new Map();
      for (const entries of await Promise.all(sources.map((source) => source.list()))) {
        for (const entry of entries) merged.set(entry.pluginId, entry);
      }
      return [...merged.values()];
    },
    async acquireModule(pluginId, rebuiltAt, acquisition) {
      const refusals = [];
      for (const source of sources) {
        try {
          return await source.acquireModule(pluginId, rebuiltAt, acquisition);
        } catch (error) {
          if (!(error instanceof PluginModuleUnavailableError)) throw error;
          refusals.push(error.message);
        }
      }
      throw new PluginModuleUnavailableError(sources.map((source) => source.id).join("+"), pluginId, refusals.join("; "));
    },
    subscribe(listener) {
      const unsubscribes = sources.map((source) => source.subscribe(listener));
      return () => {
        for (const unsubscribe of unsubscribes) unsubscribe();
      };
    }
  };
}
const $defs = { "HubProgramIdV1": { "maxLength": 321, "pattern": "^\\S(?:.*\\S)?@[0-9a-f]{64}$" }, "PluginModuleStoreRecordV1": { "required": ["schema", "generationId", "entry", "installedAtMs"], "properties": { "schema": { "const": "semio.os.plugin-module-store-record/v1" }, "installedAtMs": { "maximum": 9007199254740991 } } } };
const document = {
  $defs,
  "x-semio-constants": { "name": "semio-plugin-module-store-v1", "storeRoot": "/_semio/plugin-module-store/v1", "serveRoute": "/_semio/plugin-modules", "lockPrefix": "semio.plugin-module:", "storeLock": "semio.plugin-module-store", "programSeparator": "@" },
  "x-semio-transfer-retry": { "transientStatuses": [502, 503, 504], "maxAttempts": 4, "backoffInitialMs": 500, "backoffMaxMs": 8e3 }
};
const PLUGIN_MODULE_STORE_V1 = Object.freeze({ ...document["x-semio-constants"] });
const PLUGIN_MODULE_TRANSFER_RETRY_V1 = Object.freeze({ ...document["x-semio-transfer-retry"] });
const HUB_PROGRAM_ID_PATTERN = new RegExp(document.$defs.HubProgramIdV1.pattern, "u");
const HUB_PROGRAM_ID_MAX_CHARS = document.$defs.HubProgramIdV1.maxLength;
const utf8 = new TextEncoder();
class TrustedPluginModuleRefusalV1 extends Error {
  name = "TrustedPluginModuleRefusalV1";
}
function utf8OrderV1(left, right) {
  const a = utf8.encode(left), b = utf8.encode(right);
  for (let index = 0; index < Math.min(a.length, b.length); index++) if (a[index] !== b[index]) return a[index] - b[index];
  return a.length - b.length;
}
function trustedPluginModuleSourceOfEntryV1(entry) {
  return { pluginId: entry.pluginId, packageId: entry.packageId, version: entry.version, componentSha256: entry.componentSha256, descriptorByteSha256: entry.descriptorByteSha256, receiptSha256: entry.receiptSha256 };
}
async function sha256Hex(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function verifyTrustedPluginModuleFileV1(file, bytes) {
  return bytes.byteLength === file.byteLength && await sha256Hex(bytes) === file.sha256 && blake3Hex(bytes) === file.blake3;
}
function trustedPluginModuleBundleSha256V1(bytes) {
  return sha256Hex(bytes);
}
function hubProgramReuseMatchesV1(loaded, requested) {
  if (loaded === void 0 || loaded.pluginId !== requested.pluginId || loaded.generationId !== requested.generationId || loaded.bundleSha256 !== requested.bundleSha256) return false;
  const peers = Object.entries(requested.peers);
  return Object.keys(loaded.peers).length === peers.length && peers.every(([id, program]) => Object.hasOwn(loaded.peers, id) && loaded.peers[id] === program);
}
function hubProgramIdV1(pluginId, bundleSha256) {
  const programId = `${pluginId}${PLUGIN_MODULE_STORE_V1.programSeparator}${bundleSha256}`;
  if (programId.length > HUB_PROGRAM_ID_MAX_CHARS || !HUB_PROGRAM_ID_PATTERN.test(programId)) throw new Error(`hub program id for ${pluginId} is invalid`);
  return programId;
}
function parseHubProgramIdV1(programId) {
  if (programId.length > HUB_PROGRAM_ID_MAX_CHARS || !HUB_PROGRAM_ID_PATTERN.test(programId)) return null;
  const separator = programId.lastIndexOf(PLUGIN_MODULE_STORE_V1.programSeparator);
  return Object.freeze({ pluginId: programId.slice(0, separator), bundleSha256: programId.slice(separator + 1) });
}
function localPluginModuleRootV1(localModuleUrl, bundleEntry) {
  const base = localModuleUrl.split(/[?#]/u)[0];
  let path;
  try {
    path = decodeURI(base);
  } catch {
    return null;
  }
  if (!path.endsWith(`/${bundleEntry}`)) return null;
  return path.slice(0, path.length - bundleEntry.length);
}
async function resolvePluginModuleSourceV1(input) {
  if (input.storedComplete) return { source: "store" };
  if (input.readLocal === null) return { source: "hub" };
  const own = `${input.bundle.moduleDirectory}/`;
  const ordered = [...input.bundle.files.filter((file) => file.path.startsWith(own)), ...input.bundle.files.filter((file) => !file.path.startsWith(own))];
  const files = [];
  for (const file of ordered) {
    input.signal.throwIfAborted();
    const bytes = await input.readLocal(file);
    input.signal.throwIfAborted();
    if (bytes === null || !await verifyTrustedPluginModuleFileV1(file, bytes)) return { source: "hub" };
    input.onVerified?.(bytes.byteLength);
    files.push([file, bytes]);
  }
  return { source: "local", files };
}
function hubCatalogOwnerOfDialectV1(index, artifactKind) {
  const owners = index.modules.filter((entry) => entry.dialectArtifactKinds.includes(artifactKind));
  return owners.length === 1 ? owners[0] : null;
}
function hubCatalogClosureV1(index, pluginId) {
  const byId = new Map(index.modules.map((entry) => [entry.pluginId, entry]));
  const members = /* @__PURE__ */ new Set();
  const visiting = /* @__PURE__ */ new Set();
  const order = [];
  const visit = (id) => {
    if (members.has(id)) return true;
    const entry = byId.get(id);
    if (entry === void 0 || visiting.has(id)) return false;
    visiting.add(id);
    if (!entry.dependencies.every(visit)) return false;
    visiting.delete(id);
    members.add(id);
    order.push(entry);
    return true;
  };
  if (!visit(pluginId)) return null;
  for (let grew = true; grew; ) {
    grew = false;
    for (const entry of index.modules) {
      if (entry.extendsPluginId === null || !members.has(entry.extendsPluginId) || members.has(entry.pluginId)) continue;
      if (!visit(entry.pluginId)) return null;
      grew = true;
    }
  }
  return order;
}
export {
  PLUGIN_MODULE_STORE_V1 as P,
  TrustedPluginModuleRefusalV1 as T,
  hubCatalogOwnerOfDialectV1 as a,
  hubCatalogClosureV1 as b,
  createBundledPluginSource as c,
  hubProgramReuseMatchesV1 as d,
  extensionRegistryFromCatalog as e,
  document as f,
  trustedPluginModuleSourceOfEntryV1 as g,
  hubProgramIdV1 as h,
  PluginModuleUnavailableError as i,
  PLUGIN_MODULE_TRANSFER_RETRY_V1 as j,
  localPluginModuleRootV1 as l,
  multiplexPluginSources as m,
  parseHubProgramIdV1 as p,
  resolvePluginModuleSourceV1 as r,
  trustedPluginModuleBundleSha256V1 as t,
  utf8OrderV1 as u,
  verifyTrustedPluginModuleFileV1 as v
};

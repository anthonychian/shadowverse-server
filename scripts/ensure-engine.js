const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const vendorRoot = path.join(__dirname, "../vendor/shadowverse-client");
const engineDir = path.join(vendorRoot, "packages/sve-engine");
const engineDist = path.join(engineDir, "dist/index.js");
const siblingClient = path.resolve(
  __dirname,
  "../../shadowverse-client",
);

function run(cmd, cwd) {
  execSync(cmd, { cwd, stdio: "inherit" });
}

function linkSiblingClientIfPresent() {
  const siblingEngine = path.join(
    siblingClient,
    "packages/sve-engine/package.json",
  );
  if (!fs.existsSync(siblingEngine) || fs.existsSync(vendorRoot)) return;
  fs.mkdirSync(path.dirname(vendorRoot), { recursive: true });
  const type = process.platform === "win32" ? "junction" : "dir";
  fs.symlinkSync(siblingClient, vendorRoot, type);
  console.log("[ensure-engine] Linked local shadowverse-client checkout");
}

linkSiblingClientIfPresent();

if (fs.existsSync(engineDist)) {
  console.log("[ensure-engine] sve-engine already built");
  process.exit(0);
}

if (!fs.existsSync(path.join(engineDir, "package.json"))) {
  const repo =
    process.env.SVE_CLIENT_REPO ||
    "https://github.com/anthonychian/shadowverse-client.git";
  const branch = process.env.SVE_CLIENT_BRANCH || "automate_cards";
  const vendorDir = path.join(__dirname, "../vendor");
  fs.mkdirSync(vendorDir, { recursive: true });
  console.log(`[ensure-engine] Cloning ${repo} (${branch})...`);
  run(
    `git clone --depth 1 --branch ${branch} --filter=blob:none --sparse "${repo}" shadowverse-client`,
    vendorDir,
  );
  run("git sparse-checkout set packages/sve-engine", vendorRoot);
  console.log("[ensure-engine] Installing sve-engine dependencies...");
  run("npm install", engineDir);
}

console.log("[ensure-engine] Building sve-engine...");
run("npm run build", engineDir);
console.log("[ensure-engine] Done");

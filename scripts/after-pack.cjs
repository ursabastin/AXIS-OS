const fs = require("node:fs");
const path = require("node:path");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else if (entry.isSymbolicLink()) {
      const target = fs.readlinkSync(s);
      fs.symlinkSync(target, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

exports.default = async function afterPack(context) {
  const projectDir = context.packager.projectDir;
  const srcNodeModules = path.join(projectDir, ".next", "standalone", "node_modules");
  const destNodeModules = path.join(
    context.appOutDir,
    "resources",
    "standalone",
    "node_modules"
  );

  if (!fs.existsSync(srcNodeModules)) {
    throw new Error(`Missing Next.js standalone node_modules at ${srcNodeModules}`);
  }

  console.log(`Copying standalone node_modules into ${destNodeModules}...`);
  copyDir(srcNodeModules, destNodeModules);

  // Bundle local node.exe so packaged AxisOS.exe runs Next.js standalone cleanly without Electron execPath conflicts
  const runtimeDir = path.join(context.appOutDir, "resources", "runtime");
  fs.mkdirSync(runtimeDir, { recursive: true });
  const destNode = path.join(runtimeDir, process.platform === "win32" ? "node.exe" : "node");
  fs.copyFileSync(process.execPath, destNode);
  console.log(`Bundled Node runtime into ${destNode}`);
};

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  detectInstalledUe58,
  inspectUeProjectForModule,
  resolveSafeProjectRoot,
} from "../local-verifier/ue-inspector";

const tempDirs: string[] = [];

function createTempFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "axis-ue58-test-"));
  tempDirs.push(root);
  const engineDir = path.join(root, "UE_5.8");
  const projectsRoot = path.join(root, "Unreal Projects");
  const demoProj = path.join(projectsRoot, "MySoloGame");

  fs.mkdirSync(path.join(engineDir, "Engine", "Build"), { recursive: true });
  fs.writeFileSync(
    path.join(engineDir, "Engine", "Build", "Build.version"),
    JSON.stringify({ MajorVersion: 5, MinorVersion: 8, PatchVersion: 4 })
  );

  fs.mkdirSync(path.join(demoProj, "Content", "Maps"), { recursive: true });
  fs.mkdirSync(path.join(demoProj, "Content", "Blueprints"), { recursive: true });
  fs.writeFileSync(
    path.join(demoProj, "MySoloGame.uproject"),
    JSON.stringify({ FileVersion: 3, EngineAssociation: "5.8" })
  );
  fs.writeFileSync(path.join(demoProj, "Content", "Maps", "StarterLevel.umap"), "mock-umap");
  fs.writeFileSync(path.join(demoProj, "Content", "Blueprints", "BP_Door.uasset"), "mock-bp");

  return { engineDir, projectsRoot };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("Windows Local UE 5.8 Verifier Inspector", () => {
  it("detects installed UE 5.8.4 version and verifies .uproject + assets", () => {
    const { engineDir, projectsRoot } = createTempFixture();
    const engine = detectInstalledUe58(engineDir);
    expect(engine.found).toBe(true);
    expect(engine.versionString).toBe("5.8.4");

    const report = inspectUeProjectForModule(
      {
        moduleId: "L1-M1",
        projectFolderName: "MySoloGame",
        requiresUe58: true,
        requiredAssetPatterns: ["Content/**/*.umap", "Content/**/BP_*.uasset"],
      },
      { engineDir, projectsRoot, sharedSecret: "test-secret" }
    );

    expect(report.passed).toBe(true);
    expect(report.projectEngineAssociation).toBe("5.8");
    expect(report.matchedAssets.length).toBe(2);
    expect(report.receiptHash).toHaveLength(64);
  });

  it("blocks path traversal outside UE_PROJECTS_ROOT", () => {
    const { projectsRoot } = createTempFixture();
    expect(() => resolveSafeProjectRoot(projectsRoot, "../../Windows/System32")).toThrow(
      /Path traversal blocked/
    );
  });
});

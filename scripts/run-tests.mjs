import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const tmpDir = path.join(process.cwd(), ".tmp-test");
fs.rmSync(tmpDir, { recursive: true, force: true });

try {
  execSync(
    'npx tsc src/lib/cambodia.ts src/lib/store-rules.ts src/lib/types.ts --outDir .tmp-test --module commonjs --target es2020 --esModuleInterop --skipLibCheck',
    { stdio: "inherit" },
  );
  execSync("node --test tests/*.test.mjs", { stdio: "inherit" });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

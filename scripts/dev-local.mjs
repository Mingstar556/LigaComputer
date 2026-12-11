import { spawn } from "node:child_process";

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const store = spawn(npmCmd, ["run", "dev"], { stdio: "inherit", shell: isWin });
const dash = spawn(npmCmd, ["--prefix", "Liga-dashbored", "run", "dev"], {
  stdio: "inherit",
  shell: isWin,
});

function shutdown() {
  store.kill("SIGINT");
  dash.kill("SIGINT");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

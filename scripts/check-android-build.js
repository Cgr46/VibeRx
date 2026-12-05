const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const log = path.join(
  process.env.TEMP || process.env.LOCALAPPDATA,
  "VibeRx-Gradle-build.log",
);
const apk = path.join(
  "C:\\Rx\\Aurora",
  "android",
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "app-debug.apk",
);

try {
  console.log(
    execFileSync(
      "C:\\Windows\\System32\\tasklist.exe",
      ["/FI", "IMAGENAME eq java.exe", "/FO", "LIST"],
      { encoding: "utf8" },
    ),
  );
} catch (error) {
  console.log(`Could not query Java processes: ${error.message}`);
}

try {
  console.log(
    execFileSync(
      "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
      [
        "-NoProfile",
        "-Command",
        "Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'java|cmd|gradle' } | Select-Object ProcessId,Name,CommandLine | Format-List",
      ],
      { encoding: "utf8" },
    ),
  );
} catch (error) {
  console.log(`Could not query process command lines: ${error.message}`);
}

if (fs.existsSync(log)) {
  const contents = fs.readFileSync(log, "utf8");
  console.log(`Build log bytes: ${Buffer.byteLength(contents)}`);
  console.log(contents.slice(-12000));
} else {
  console.log(`Build log not found: ${log}`);
}

if (fs.existsSync(apk)) {
  const stat = fs.statSync(apk);
  const hash = require("node:crypto")
    .createHash("sha256")
    .update(fs.readFileSync(apk))
    .digest("hex");
  console.log(`APK: ${apk} (${stat.size} bytes), SHA-256 ${hash}`);
} else {
  console.log("APK not created yet.");
}

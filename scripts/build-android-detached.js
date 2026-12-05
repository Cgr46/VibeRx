const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const local = process.env.LOCALAPPDATA;
const jdk = path.join(
  local,
  "VibeRx-Android-Toolchain",
  "jdk",
  "jdk-17.0.21+9",
);
const sdk = path.join(local, "Android", "Sdk");
const java = path.join(jdk, "bin", "java.exe");
const wrapper = path.join(
  "C:\\Rx\\Aurora",
  "android",
  "gradle",
  "wrapper",
  "gradle-wrapper.jar",
);
const log = path.join(process.env.TEMP || local, "VibeRx-Gradle-build.log");

if (!fs.existsSync(java)) {
  throw new Error(`Verified JDK 17 was not found at ${jdk}`);
}

const output = fs.openSync(log, "w");
const env = {
  ...process.env,
  JAVA_HOME: jdk,
  ANDROID_HOME: sdk,
  ANDROID_SDK_ROOT: sdk,
  PATH: `C:\\Windows\\System32;${path.join(jdk, "bin")};${process.env.PATH || ""}`,
};
const child = spawn(
  java,
  [
    "-Dorg.gradle.appname=gradlew",
    "-classpath",
    wrapper,
    "org.gradle.wrapper.GradleWrapperMain",
    "-p",
    "android",
    "assembleDebug",
    "--console=plain",
  ],
  {
    cwd: "C:\\Rx\\Aurora",
    detached: true,
    env,
    stdio: ["ignore", output, output],
    windowsHide: true,
  },
);

child.on("error", (error) => {
  const message = `Could not launch Gradle: ${error.message}\n`;
  fs.appendFileSync(log, message);
  console.error(message);
});
child.unref();
fs.closeSync(output);
console.log(`Started detached Gradle build, PID ${child.pid}`);
console.log(`Build log: ${log}`);

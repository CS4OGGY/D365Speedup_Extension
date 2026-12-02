const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const OUT = "../D365SpeedUp-v1.2.4.zip";
const OUT_EDGE = "../D365SpeedUp-Edge-v1.2.4.zip";

// Files and folders to include in the store zip
const include = [
  "manifest.json",
  "speedup.html",
  "sidepanel-empty.html",
  "sidepanel-empty.js",
  "background.js",
  "style.css",
  "config.json",
  "assets",
  "libs",
  "dist",
];

const pathArgs = include.map(i => `"./${i}"`).join(",");

// Chrome
if (fs.existsSync(OUT)) fs.unlinkSync(OUT);
execSync(`powershell Compress-Archive -Path ${pathArgs} -DestinationPath "${OUT}"`, { stdio: "inherit" });
console.log(`Created: ${OUT}`);

// Edge (same content, separate zip for Edge Add-ons submission)
if (fs.existsSync(OUT_EDGE)) fs.unlinkSync(OUT_EDGE);
execSync(`powershell Compress-Archive -Path ${pathArgs} -DestinationPath "${OUT_EDGE}"`, { stdio: "inherit" });
console.log(`Created: ${OUT_EDGE}`);

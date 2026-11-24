import fs from "node:fs";
import path from "node:path";
import JavaScriptObfuscator from "javascript-obfuscator";

const distDir = path.resolve("dist");
const inputPath = path.join(distDir, "tribos-hub.user.js");
const outputPath = path.join(distDir, "tribos-hub.protected.user.js");

if (!fs.existsSync(inputPath)) {
    console.error("Erro: dist/tribos-hub.user.js não encontrado. Corre `npm run build` primeiro.");
    process.exit(1);
}

const raw = fs.readFileSync(inputPath, "utf8");
const headerEndToken = "// ==/UserScript==";
const headerEndIdx = raw.indexOf(headerEndToken);

if (headerEndIdx === -1) {
    console.error("Erro: cabeçalho // ==UserScript== não encontrado.");
    process.exit(1);
}

const splitPos = headerEndIdx + headerEndToken.length;
const header = raw.slice(0, splitPos);
const code = raw.slice(splitPos).trim();

const obfuscated = JavaScriptObfuscator.obfuscate(code, {
    compact: true,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    identifierNamesGenerator: "hexadecimal",
    renameGlobals: false,
    rotateStringArray: true,
    selfDefending: false,
    shuffleStringArray: true,
    simplify: true,
    splitStrings: true,
    splitStringsChunkLength: 10,
    stringArray: true,
    stringArrayEncoding: ["base64"],
    stringArrayIndexShift: true,
    stringArrayThreshold: 0.75,
    unicodeEscapeSequence: false
}).getObfuscatedCode();

const finalOutput = `${header}\n\n${obfuscated}\n`;
fs.writeFileSync(outputPath, finalOutput, "utf8");

const inKb = (Buffer.byteLength(raw, "utf8") / 1024).toFixed(1);
const outKb = (Buffer.byteLength(finalOutput, "utf8") / 1024).toFixed(1);
console.log(`✓ Build protegida criada: dist/tribos-hub.protected.user.js (${inKb} kB → ${outKb} kB)`);

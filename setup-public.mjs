/**
 * 既存の「ドパ勉」静的アプリ群（コアファイルのみ・動画除外）を Astro の public/ フォルダへコピーする補助スクリプト
 *
 * 使い方:
 *   node setup-public.mjs ../dopaben-all-in-one-cloudflare-pagesV1.0
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sourceArg = process.argv[2] || '../dopaben-all-in-one-cloudflare-pagesV1.0';
const sourceRoot = path.resolve(__dirname, sourceArg);
const publicDir = path.resolve(__dirname, 'public');

const TARGET_DIRS = ['dopatan', 'dopabun', 'dopasuu', 'doparika', 'dopashakai', 'dopakoku', 'js', 'assets', 'icons'];
const TARGET_FILES = ['index.html', 'battle.html', 'mock-exam.html', 'manifest.webmanifest', 'manifest.json', 'sw.js', 'favicon.ico', 'robots.txt', '_headers', '_redirects'];

if (!fs.existsSync(sourceRoot)) {
  console.error(`[ERROR] コピー元フォルダが見つかりません: ${sourceRoot}`);
  process.exit(1);
}

fs.mkdirSync(publicDir, { recursive: true });

let copiedCount = 0;

for (const dirName of TARGET_DIRS) {
  const src = path.join(sourceRoot, dirName);
  const dest = path.join(publicDir, dirName);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, {
      recursive: true,
      force: true,
      filter: (p) => {
        const norm = p.replace(/\\/g, '/');
        if (norm.includes('/video/') || norm.endsWith('/video')) return false;
        return true;
      }
    });
    console.log(`[OK] フォルダをコピーしました（動画除外）: ${dirName}/ -> public/${dirName}/`);
    copiedCount++;
  }
}

for (const fileName of TARGET_FILES) {
  const src = path.join(sourceRoot, fileName);
  const dest = path.join(publicDir, fileName);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`[OK] ファイルをコピーしました: ${fileName} -> public/${fileName}`);
    copiedCount++;
  }
}

const srcFunctions = path.join(sourceRoot, 'functions');
const destFunctions = path.join(__dirname, 'functions');
if (fs.existsSync(srcFunctions)) {
  if (fs.existsSync(destFunctions)) fs.rmSync(destFunctions, { recursive: true, force: true });
  fs.cpSync(srcFunctions, destFunctions, { recursive: true, force: true });
  console.log('[OK] Cloudflare Pages Functions をコピーしました: functions/ -> ./functions/');
}

console.log(`\n完了しました（${copiedCount} 項目を public/ へ配置）。`);

/**
 * 既存の「ドパ勉」静的アプリ群を Astro の public/ フォルダへコピーする補助スクリプト
 *
 * 使い方:
 *   node setup-public.mjs ../dopaben-all-in-one-cloudflare-pagesV1.0
 *
 * ※ public/ に配置されたファイルはビルド時にそのまま dist/ のルートへ出力されます。
 *    例: public/doparika/index.html -> https://dopaben.pages.dev/doparika/
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sourceArg = process.argv[2] || '../dopaben-all-in-one-cloudflare-pagesV1.0';
const sourceRoot = path.resolve(__dirname, sourceArg);
const publicDir = path.resolve(__dirname, 'public');

// コピー対象のアプリフォルダ・ルートファイル
const TARGET_DIRS = ['dopatan', 'dopabun', 'dopasuu', 'doparika', 'dopashakai', 'assets', 'icons'];
const TARGET_FILES = ['index.html', 'manifest.json', 'sw.js', 'favicon.ico', 'robots.txt', '_headers', '_redirects'];

if (!fs.existsSync(sourceRoot)) {
  console.error(`[ERROR] コピー元フォルダが見つかりません: ${sourceRoot}`);
  console.error('使い方: node setup-public.mjs <既存のドパ勉フォルダへのパス>');
  process.exit(1);
}

fs.mkdirSync(publicDir, { recursive: true });

let copiedCount = 0;

for (const dirName of TARGET_DIRS) {
  const src = path.join(sourceRoot, dirName);
  const dest = path.join(publicDir, dirName);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true, force: true });
    console.log(`[OK] フォルダをコピーしました: ${dirName}/ -> public/${dirName}/`);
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

// Cloudflare Pages Functions がある場合はプロジェクトルートへコピー
const srcFunctions = path.join(sourceRoot, 'functions');
const destFunctions = path.join(__dirname, 'functions');
if (fs.existsSync(srcFunctions)) {
  fs.cpSync(srcFunctions, destFunctions, { recursive: true, force: true });
  console.log('[OK] Cloudflare Pages Functions をコピーしました: functions/ -> ./functions/');
}

console.log(`\n完了しました（${copiedCount} 項目を public/ へ配置）。`);
console.log('次に `npm run check:units` で96単元の読み込みを確認し、`npm run dev` でプレビューしてください。');

#!/usr/bin/env node
/**
 * ドパシャカイ (DOPASHAKAI) - VAPID鍵ペア生成スクリプト（依存パッケージ不要・Node.js 18+）
 * 使い方: node scripts/generate-vapid-keys.mjs
 */

import { webcrypto } from 'node:crypto';

const subtle = webcrypto.subtle;

function toBase64Url(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

const keyPair = await subtle.generateKey(
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['sign', 'verify']
);

const rawPublic = new Uint8Array(await subtle.exportKey('raw', keyPair.publicKey));
const jwkPrivate = await subtle.exportKey('jwk', keyPair.privateKey);

const vapidPublicKey = toBase64Url(rawPublic);
const vapidPrivateKey = jwkPrivate.d;

console.log('=== ドパシャカイ (DOPASHAKAI) Web Push 用 VAPID 鍵ペア ===\n');
console.log(`VAPID_PUBLIC_KEY=${vapidPublicKey}`);
console.log(`VAPID_PRIVATE_KEY=${vapidPrivateKey}`);
console.log('VAPID_SUBJECT=mailto:your-email@example.com\n');
console.log('--- 設定手順 ---');
console.log('1. Cloudflare Pages > Settings > Environment variables (Production) に上記3つを追加');
console.log('2. worker-push-cron フォルダで以下を実行して Cron Worker にも同じ3つを登録:');
console.log('   cd worker-push-cron');
console.log('   npx wrangler secret put VAPID_PUBLIC_KEY');
console.log('   npx wrangler secret put VAPID_PRIVATE_KEY');
console.log('   npx wrangler secret put VAPID_SUBJECT');
console.log('   npx wrangler deploy');

/**
 * ドパ勉 Astro版 Cloudflare Workers エントリポイント (V1.7)
 * - /api/* リクエストを functions/api/* ハンドラ（D1ランキング・教師用モニター・AI添削等）へルーティング
 * - それ以外のすべてのリクエストを Astro ビルド済み静的アセット (env.ASSETS) へフォールバック
 */
import * as hubRanking from './functions/api/hub/ranking.js';
import * as hubTeacher from './functions/api/hub/teacher.js';
import * as dopabunCorrect from './functions/api/dopabun/correct.js';
import * as dopabunPush from './functions/api/dopabun/push.js';
import * as dopasuuGrade from './functions/api/dopasuu/grade.js';
import * as dopasuuPush from './functions/api/dopasuu/push.js';
import * as doparikaPush from './functions/api/doparika/push.js';
import * as dopashakaiPush from './functions/api/dopashakai/push.js';
import * as dopatanPush from './functions/api/dopatan/push.js';

const API_ROUTES = {
  '/api/hub/ranking': hubRanking,
  '/api/hub/teacher': hubTeacher,
  '/api/dopabun/correct': dopabunCorrect,
  '/api/dopabun/push': dopabunPush,
  '/api/dopasuu/grade': dopasuuGrade,
  '/api/dopasuu/push': dopasuuPush,
  '/api/doparika/push': doparikaPush,
  '/api/dopashakai/push': dopashakaiPush,
  '/api/dopatan/push': dopatanPush
};

function resolveHandler(mod, method) {
  const m = String(method || 'GET').toUpperCase();
  const specificName = 'onRequest' + m.charAt(0) + m.slice(1).toLowerCase();
  if (typeof mod[specificName] === 'function') return mod[specificName];
  if (typeof mod.onRequest === 'function') return mod.onRequest;
  return null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const normPath = url.pathname.replace(/\/+$/, '') || '/';
    const mod = API_ROUTES[normPath];

    if (mod) {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
          }
        });
      }
      const handler = resolveHandler(mod, request.method);
      if (!handler) {
        return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }
      return handler({
        request,
        env,
        ctx,
        waitUntil: (p) => (ctx && typeof ctx.waitUntil === 'function' ? ctx.waitUntil(p) : undefined),
        next: () => (env && env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not Found', { status: 404 }))
      });
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};

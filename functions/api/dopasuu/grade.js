/**
 * ドパスウ (DOPASUU) - 写真に写した手書き答案のAI添削 Cloudflare Pages Function
 * エンドポイント:
 *   GET  /api/grade : Cloudflare 環境変数 GEMINI_API_KEY の設定有無を返す
 *   POST /api/grade : 手書き答案画像＋問題情報を Gemini Vision API へ送り、途中式・証明まで赤ペン添削した JSON を返す
 *
 * 環境変数 (Cloudflare Pages Settings -> Environment variables):
 *   GEMINI_API_KEY : Google AI Studio の Gemini API キー (Secret)
 *   GEMINI_MODEL   : 省略時は "gemini-3.8-flash"（失敗時は自動で代替Flashモデルへフォールバック）
 */

const DEFAULT_MODEL_CHAIN = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-flash-latest'
];

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
}

function buildModelList(env) {
  const rawCustom = env && env.GEMINI_MODEL ? String(env.GEMINI_MODEL).trim().replace(/^models\//i, '') : '';
  const custom = /(tts|audio|imagen|veo|embedding|robotics|aqa)/i.test(rawCustom) ? '' : rawCustom;
  const list = custom ? [custom, ...DEFAULT_MODEL_CHAIN] : [...DEFAULT_MODEL_CHAIN];
  return [...new Set(list.filter(Boolean))];
}

function extractJsonObject(rawText) {
  let s = String(rawText || '').trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const first = s.indexOf('{');
  const last = s.lastIndexOf('}');
  if (first !== -1 && last !== -1 && last > first) {
    s = s.slice(first, last + 1);
  }
  return JSON.parse(s);
}

export async function onRequestGet(context) {
  const { env } = context;
  const configured = Boolean(env && env.GEMINI_API_KEY && String(env.GEMINI_API_KEY).trim());
  const models = buildModelList(env);
  return jsonResponse({
    ok: true,
    configured,
    serverConfigured: configured,
    model: models[0]
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const apiKey = env && env.GEMINI_API_KEY ? String(env.GEMINI_API_KEY).trim() : '';
  if (!apiKey) {
    return jsonResponse({
      ok: false,
      error: 'server_key_missing',
      message: 'Cloudflare Pages の環境変数 GEMINI_API_KEY が未設定です。Pages の Settings → Environment variables に設定して再デプロイしてください。'
    }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ ok: false, error: 'invalid_json', message: 'リクエスト形式が不正です。' }, 400);
  }

  const imageBase64 = String(body.imageBase64 || '').replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  const mimeType = /^image\/(jpeg|jpg|png|webp)$/i.test(String(body.mimeType || ''))
    ? String(body.mimeType).toLowerCase().replace('image/jpg', 'image/jpeg')
    : 'image/jpeg';

  if (!imageBase64 || imageBase64.length < 100) {
    return jsonResponse({ ok: false, error: 'missing_image', message: '答案の写真を選択してください。' }, 400);
  }
  if (imageBase64.length > 5_500_000) {
    return jsonResponse({ ok: false, error: 'image_too_large', message: '画像サイズが大きすぎます（4MB以下にしてください）。' }, 413);
  }

  const problem = String(body.problem || '').slice(0, 1500);
  const modelAnswer = String(body.modelAnswer || '').slice(0, 1000);
  const explanation = String(body.explanation || body.explain || '').slice(0, 1500);
  const unitTitle = String(body.unitTitle || '中学数学').slice(0, 200);
  const userNote = String(body.userNote || '').slice(0, 500);
  const rubric = Array.isArray(body.rubric) ? body.rubric.slice(0, 10).map(s => String(s)) : [];

  const systemPrompt = [
    'あなたは日本の高校入試を指導する、温かく的確な中学数学の添削講師（赤ペン先生）です。',
    '生徒がノートに手書きで書いた数学の答案写真を丁寧に読み取り、途中式・符号・立式・図形の根拠・証明の論理展開まで具体的に添削してください。',
    '以下の JSON 形式のみで厳密に回答してください（Markdown のコードフェンスや余分な前置きは不要）。',
    '{',
    '  "verdict": "正解" | "部分点あり" | "惜しい" | "要復習",',
    '  "score": 0から100の整数,',
    '  "transcribedSteps": ["写真から読み取った手書きの途中式・記述を1行ずつ"],',
    '  "goodPoints": ["正しく書けている点・良い着眼点"],',
    '  "mistakes": [{"step": "該当する式や行", "issue": "どこが誤り・減点ポイントか", "fix": "正しい直し方"}],',
    '  "advice": "生徒を励ましつつ本質を伝える具体的な赤ペンコメント（2〜4文）",',
    '  "nextAction": "次にノートで確認すべき公式・練習ポイント（1文）"',
    '}',
    '文字が不鮮明で読めない箇所がある場合は、推測で断定せず mistakes や advice に「撮影を明るくはっきり写すヒント」を添えてください。',
    '別解（模範解答と違うが数学的に正しい解き方）が書かれている場合は、しっかり正解として評価してください。'
  ].join('\n');

  const userPrompt = [
    `【単元】${unitTitle}`,
    problem ? `【問題文】\n${problem}` : '【問題文】自由添削モード（写真に写っている問題と答案を読み取って添削してください）',
    modelAnswer ? `【模範解答】${modelAnswer}` : '',
    explanation ? `【解説の要点】${explanation}` : '',
    rubric.length ? `【採点基準】\n- ${rubric.join('\n- ')}` : '',
    userNote ? `【生徒からのメモ・質問】${userNote}` : ''
  ].filter(Boolean).join('\n\n');

  const requestBody = JSON.stringify({
    contents: [
      {
        role: 'user',
        parts: [
          { text: `${systemPrompt}\n\n${userPrompt}` },
          { inlineData: { mimeType, data: imageBase64 } }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json'
    }
  });

  const models = buildModelList(env);
  let lastStatus = 502;
  let lastDetail = '';
  let lastModel = models[0];

  for (const model of models) {
    lastModel = model;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    try {
      const geminiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: requestBody
      });

      if (!geminiRes.ok) {
        lastStatus = geminiRes.status;
        const errText = await geminiRes.text();
        let errMsg = errText.slice(0, 240);
        try {
          const parsedErr = JSON.parse(errText);
          if (parsedErr?.error?.message) errMsg = parsedErr.error.message;
        } catch (e) {}
        lastDetail = errMsg;
        // 404(モデル不在)・429(枠超過)・503(一時過負荷)は次の代替モデルを試す
        if (geminiRes.status === 404 || geminiRes.status === 429 || geminiRes.status === 503 || geminiRes.status === 500) {
          continue;
        }
        // 400/401/403 などキーや権限のエラーは即座に返す
        break;
      }

      const payload = await geminiRes.json();
      const parts = payload?.candidates?.[0]?.content?.parts || [];
      const rawText = parts.map(p => (p && typeof p.text === 'string' && !p.thought ? p.text : '')).join('\n').trim()
        || (parts[0] && parts[0].text) || '';
      const result = extractJsonObject(rawText);

      return jsonResponse({
        ok: true,
        mode: 'server-gemini',
        model,
        result: {
          verdict: result.verdict || '確認完了',
          score: Number.isFinite(Number(result.score)) ? Math.max(0, Math.min(100, Math.round(Number(result.score)))) : 0,
          transcribedSteps: Array.isArray(result.transcribedSteps) ? result.transcribedSteps : [],
          goodPoints: Array.isArray(result.goodPoints) ? result.goodPoints : [],
          mistakes: Array.isArray(result.mistakes) ? result.mistakes : [],
          advice: String(result.advice || ''),
          nextAction: String(result.nextAction || '')
        }
      });
    } catch (e) {
      lastStatus = 500;
      lastDetail = e && e.message ? e.message : 'network_or_parse_error';
    }
  }

  let friendly = 'AI添削APIの呼び出しに失敗しました。';
  if (lastStatus === 401 || lastStatus === 403) {
    friendly = 'GEMINI_API_KEY の認証に失敗しました（キーの値または権限をご確認ください）。';
  } else if (lastStatus === 429) {
    friendly = 'Gemini API の利用上限（レート制限）に達しました。少し時間をおいて再試行してください。';
  } else if (lastStatus === 404) {
    friendly = '指定された Gemini モデルが見つかりませんでした。Cloudflare の環境変数 GEMINI_MODEL を確認してください。';
  }

  return jsonResponse({
    ok: false,
    error: 'gemini_api_error',
    status: lastStatus,
    model: lastModel,
    message: friendly,
    detail: lastDetail
  }, 502);
}

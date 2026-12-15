/**
 * ドパブン (DOPABUN) - AI英文添削 Cloudflare Pages Function
 * エンドポイント: GET / POST /api/dopabun/correct (or /api/correct)
 *
 * 環境変数 (Cloudflare Pages > Settings > Variables and Secrets):
 * - GEMINI_API_KEY (Secret): Google AI Studio で取得した Gemini API キー
 * - GEMINI_MODEL (任意・Text): 指定がない場合は利用可能な最新 Flash モデルを自動検出
 */

const UNIT_CATALOG = [
  ['g1_u1', '中1 Unit 1', 'be動詞(am/are)・一般動詞・can'],
  ['g1_u2', '中1 Unit 2', '疑問文（Are you / Do you / Can you）と答え方'],
  ['g1_u3', '中1 Unit 3', 'What / How / like ~ing / want to'],
  ['g1_u4', '中1 Unit 4', '3人称の be動詞 is・Who・this/that'],
  ['g1_u5', '中1 Unit 5', 'Where / When / Whose・命令文・Let\'s'],
  ['g1_u6', '中1 Unit 6', '三人称単数現在（三単現の -s / does / doesn\'t）'],
  ['g1_u7', '中1 Unit 7', '過去形（一般動詞・be動詞 was/were）'],
  ['g1_u8', '中1 Unit 8', '現在進行形・過去進行形'],
  ['g2_u1', '中2 Unit 1', '接続詞 when・look ＋ 形容詞・過去進行形の復習'],
  ['g2_u2', '中2 Unit 2', '動名詞（~ing）・不定詞の名詞的用法・接続詞 that'],
  ['g2_u3', '中2 Unit 3', '未来表現（be going to / will）・接続詞 if'],
  ['g2_u4', '中2 Unit 4', 'There is/are・SVOO（人＋モノ）・不定詞の形容詞的用法'],
  ['g2_u5', '中2 Unit 5', 'must / have to / should・It is ~ (for 人) to V'],
  ['g2_u6', '中2 Unit 6', '不定詞の副詞的用法（目的・感情の原因）・接続詞 because'],
  ['g2_u7', '中2 Unit 7', '比較級・最上級・as ~ as'],
  ['g2_u8', '中2 Unit 8', '受動態（be ＋ 過去分詞）・SVOC（call/make/want 人 to）'],
  ['g3_u1', '中3 Unit 1', '助動詞＋受動態・let/help ＋ 人 ＋ 原形・tell ＋ 人 ＋ that'],
  ['g3_u2', '中3 Unit 2', '現在完了（完了・結果／経験・have been to / yet / already）'],
  ['g3_u3', '中3 Unit 3', '現在完了（継続 for/since）・現在完了進行形・疑問詞＋to'],
  ['g3_u4', '中3 Unit 4', '関係代名詞（主格 who / which / that）'],
  ['g3_u5', '中3 Unit 5', '関係代名詞（目的格）・接触節（省略）'],
  ['g3_u6', '中3 Unit 6', '分詞の後置修飾（現在分詞・過去分詞）・間接疑問文'],
  ['g3_u7', '中3 Unit 7', '仮定法過去（If I were / had ...・I wish ...）'],
  ['g3_u8', '中3 Unit 8', '中学3年間総まとめ']
];

const VALID_UNIT_IDS = new Set(UNIT_CATALOG.map((u) => u[0]));

let cachedWorkingModel = '';

function cleanModelName(name) {
  return String(name || '')
    .trim()
    .replace(/^models\//i, '')
    .replace(/[^a-zA-Z0-9._-]/g, '');
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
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

async function discoverAvailableModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`,
      { method: 'GET' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data && data.models) ? data.models : [];

    const candidates = list
      .filter((m) => {
        const methods = Array.isArray(m && m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
        if (!methods.includes('generateContent')) return false;
        const n = cleanModelName(m && m.name).toLowerCase();
        if (!n.startsWith('gemini-')) return false;
        if (/(embedding|imagen|veo|tts|audio|image|robotics|computer-use|aqa|bisociative|gemma)/.test(n)) return false;
        return true;
      })
      .map((m) => cleanModelName(m.name));

    candidates.sort((a, b) => {
      const score = (name) => {
        const low = name.toLowerCase();
        let s = 0;
        if (low.includes('flash')) s += 100;
        if (!low.includes('lite')) s += 10;
        if (low.includes('2.5')) s += 30;
        else if (low.includes('3.')) s += 25;
        else if (low.includes('2.0')) s += 15;
        if (!low.includes('exp') && !low.includes('preview')) s += 5;
        return s;
      };
      return score(b) - score(a);
    });

    return candidates.slice(0, 6);
  } catch (e) {
    return [];
  }
}

async function postToGemini(endpoint, payload) {
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) {
    let detail = '';
    try {
      const errObj = await resp.json();
      detail = String((errObj && errObj.error && errObj.error.message) || '').slice(0, 220);
    } catch (e) {}
    const isKeyError = resp.status === 401 || resp.status === 403 || /api[\s_-]*key/i.test(detail);
    return { ok: false, status: resp.status, reason: `gemini_http_${resp.status}`, detail, isKeyError };
  }
  const data = await resp.json();
  const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
  const rawText = Array.isArray(parts) ? parts.map((p) => (p && p.text) || '').join('\n').trim() : '';
  if (!rawText) {
    return { ok: false, status: 502, reason: 'empty_ai_response', detail: '', isKeyError: false };
  }
  return { ok: true, rawText };
}

async function callGeminiModel(apiKey, model, systemPrompt, userPrompt, imagePart) {
  const cleanName = cleanModelName(model);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanName)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  // 1st try: standard systemInstruction + JSON mode
  const userParts = imagePart ? [{ text: userPrompt }, { inlineData: imagePart }] : [{ text: userPrompt }];
  let res = await postToGemini(endpoint, {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: userParts }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json'
    }
  });

  // 2nd try on 400 (non-key error): fallback without systemInstruction/responseMimeType for maximum compatibility
  if (!res.ok && res.status === 400 && !res.isKeyError) {
    const mergedText = systemPrompt + '\n\n---\n' + userPrompt;
    const compatParts = imagePart ? [{ text: mergedText }, { inlineData: imagePart }] : [{ text: mergedText }];
    res = await postToGemini(endpoint, {
      contents: [{ role: 'user', parts: compatParts }],
      generationConfig: { temperature: 0.1 }
    });
  }

  if (!res.ok) return res;

  try {
    const parsed = extractJsonObject(res.rawText);
    return { ok: true, model: cleanName, parsed };
  } catch (e) {
    return { ok: false, status: 502, reason: 'gemini_json_parse_error', detail: String(e && e.message || ''), isKeyError: false };
  }
}

export async function onRequestGet(context) {
  const { env } = context;
  const hasKey = !!(env && env.GEMINI_API_KEY && String(env.GEMINI_API_KEY).trim());
  const configured = cleanModelName(env && env.GEMINI_MODEL) || cachedWorkingModel || 'auto';
  return jsonResponse({ ok: true, aiEnabled: hasKey, model: configured });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const apiKey = env && env.GEMINI_API_KEY ? String(env.GEMINI_API_KEY).trim() : '';
  const rawPreferred = cleanModelName(env && env.GEMINI_MODEL);
  const preferredModel = /(tts|audio|imagen|veo|embedding|robotics|aqa)/i.test(rawPreferred) ? '' : rawPreferred;

  let body = {};
  try {
    const raw = await request.text();
    if (raw) body = JSON.parse(raw);
  } catch (e) {
    return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
  }

  const text = String(body.text || '').trim();
  const rawImg = String(body.imageBase64 || '')
    .trim()
    .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/i, '')
    .replace(/\s+/g, '');
  const rawMime = String(body.imageMimeType || body.mimeType || 'image/jpeg').trim().toLowerCase();
  const imageMimeType = /^image\/(jpeg|jpg|png|webp)$/.test(rawMime)
    ? rawMime.replace('image/jpg', 'image/jpeg')
    : 'image/jpeg';
  const imagePart = (rawImg.length >= 100 && rawImg.length <= 6000000) ? { mimeType: imageMimeType, data: rawImg } : null;
  const jaIntent = String(body.jaIntent || '').trim().slice(0, 200);
  const grade = String(body.grade || 'all').trim();

  if (!text && !imagePart) {
    return jsonResponse({ ok: false, error: 'empty_input' }, 400);
  }
  if (text.length > 600) {
    return jsonResponse({ ok: false, error: 'text_too_long', message: '600文字以内で入力してください。' }, 400);
  }

  if (!apiKey) {
    return jsonResponse({ ok: false, fallback: true, reason: 'api_key_not_configured' }, 200);
  }

  const catalogText = UNIT_CATALOG.map(([id, label, desc]) => `- ${id} (${label}): ${desc}`).join('\n');
  const systemPrompt = [
    'あなたは日本の中学生向けの正確でやさしい英語教師（光村図書『Here We Go!』準拠）です。',
    '生徒が書いた英文を厳密に文法チェック・添削し、以下のJSONスキーマに厳密に従って日本語でフィードバックしてください。',
    '',
    '【厳守する採点・添削ルール】',
    '1. 三単現の-s抜け、be動詞と一般動詞の混同、主語と動詞の一致ミス、時制ミス、冠詞(a/an/the)抜け、複数形抜け、前置詞ミス、語順ミス、スペルミス、大文字・ピリオド忘れを1つも見逃さずすべて issues に列挙すること。',
    '2. 文法ミスがある文に甘い高得点をつけてはいけません。スコア基準：ミス0件=95〜100点、軽微なミス1件=78〜85点、明確な文法ミス1件=65〜75点、ミス2件=50〜64点、ミス3件以上または意味が通じない=20〜49点。',
    '3. 各指摘（issues）には、必ず下記リストから最も当てはまる unitId を1つ選ぶこと。',
    '4. 生徒が言いたい日本語（jaIntent）が入力されている場合は、その意味と合っているかも必ず判定すること。',
    '',
    '【単元IDリスト】',
    catalogText,
    '',
    '【出力JSON形式（純粋なJSONのみ出力）】',
    '{',
    '  "transcribedText": "画像が添付された場合、写真に書かれた英文を正確に書き起こしたテキスト（テキストのみなら空文字）",',
    '  "isCorrect": boolean,',
    '  "score": number (0〜100の整数),',
    '  "corrected": "添削後の正しい英文",',
    '  "naturalAlt": "より自然な別表現（元の文とほぼ同じなら空文字）",',
    '  "japaneseTranslation": "添削後の英文の自然な日本語訳",',
    '  "praise": "生徒のがんばりや良い点を褒める一言（日本語）",',
    '  "issues": [',
    '    {',
    '      "before": "元の誤り箇所",',
    '      "after": "正しい表現",',
    '      "reason": "中学生にもわかるやさしい解説（日本語・1〜2文）",',
    '      "unitId": "上記単元IDリストのいずれか (例: g1_u6)"',
    '    }',
    '  ],',
    '  "recommendedUnits": ["復習すべき単元IDの配列（重複なし・最大4件）"]',
    '}'
  ].join('\n');

  const userPrompt = [
    `生徒の学年目安: ${grade === 'g1' ? '中1' : grade === 'g2' ? '中2' : grade === 'g3' ? '中3' : '指定なし（中学1〜3年）'}`,
    jaIntent ? `生徒が言いたい日本語: ${jaIntent}` : '生徒が言いたい日本語: （未入力）',
    text ? `生徒が書いた英文: ${text}` : '生徒が書いた英文: （添付されたノート・プリントの写真から手書きまたは印刷の英文を読み取って添削してください）'
  ].join('\n');

  const staticCandidates = [
    cachedWorkingModel,
    preferredModel,
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-flash-latest'
  ].filter(Boolean);

  const tried = new Set();
  let lastReason = 'gemini_request_error';
  let lastDetail = '';
  let keyErrorAbort = false;
  let success = null;

  const tryList = async (list) => {
    for (const model of list) {
      const m = cleanModelName(model);
      if (!m || tried.has(m)) continue;
      tried.add(m);
      try {
        const r = await callGeminiModel(apiKey, m, systemPrompt, userPrompt, imagePart);
        if (r.ok) {
          cachedWorkingModel = r.model;
          return r;
        }
        lastReason = r.reason;
        lastDetail = r.detail || '';
        if (r.isKeyError) {
          keyErrorAbort = true;
          return null;
        }
      } catch (e) {
        lastReason = 'gemini_parse_or_network_error';
      }
    }
    return null;
  };

  success = await tryList(staticCandidates);

  if (!success && !keyErrorAbort) {
    const discovered = await discoverAvailableModels(apiKey);
    if (discovered.length > 0) {
      success = await tryList(discovered);
    }
  }

  if (!success) {
    return jsonResponse({ ok: false, fallback: true, reason: lastReason, detail: lastDetail }, 200);
  }

  const parsed = success.parsed;
  const issues = Array.isArray(parsed.issues)
    ? parsed.issues.slice(0, 8).map((iss) => ({
        before: String(iss && iss.before || '').slice(0, 120),
        after: String(iss && iss.after || '').slice(0, 120),
        reason: String(iss && iss.reason || '').slice(0, 260),
        unitId: VALID_UNIT_IDS.has(iss && iss.unitId) ? iss.unitId : ''
      }))
    : [];

  const recSet = new Set();
  issues.forEach((i) => { if (i.unitId) recSet.add(i.unitId); });
  if (Array.isArray(parsed.recommendedUnits)) {
    parsed.recommendedUnits.forEach((id) => {
      if (VALID_UNIT_IDS.has(id)) recSet.add(id);
    });
  }

  let scoreNum = Number(parsed.score);
  if (!Number.isFinite(scoreNum)) scoreNum = issues.length === 0 ? 100 : Math.max(30, 85 - issues.length * 15);
  if (issues.length >= 1) scoreNum = Math.min(scoreNum, Math.max(35, 90 - issues.length * 12));
  scoreNum = Math.max(0, Math.min(100, Math.round(scoreNum)));

  const result = {
    transcribedText: String(parsed.transcribedText || text || '').trim(),
    isCorrect: Boolean(parsed.isCorrect) && issues.length === 0,
    score: scoreNum,
    corrected: String(parsed.corrected || text).trim(),
    naturalAlt: String(parsed.naturalAlt || '').trim(),
    japaneseTranslation: String(parsed.japaneseTranslation || '').trim(),
    praise: String(parsed.praise || (issues.length === 0 ? 'とても自然な英文です！' : '英文に挑戦できて素晴らしいです！')).trim(),
    issues,
    recommendedUnits: Array.from(recSet).slice(0, 4)
  };

  return jsonResponse({ ok: true, engine: 'gemini', model: success.model, result });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

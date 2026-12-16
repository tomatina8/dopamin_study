/**
 * 既存のドパ勉 JS データ（理科24・数学24・社会24・英文法24・国語18 = 計114単元）を
 * Astro のビルド時（SSG）に読み込み、SEO解説ページ用の統一オブジェクトへ変換します。
 * データを二重管理せず、アプリ本体の修正がそのままSEOページへ反映されます。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '../..');

export const SUBJECT_META = {
  doparika: {
    slug: 'doparika',
    name: '中学理科（ドパリカ）',
    shortName: '理科',
    accent: '#0ea5e9',
    appUrl: '/doparika/',
    description: '物理・化学・生物・地学の全24単元を、原理のつながりと頻出ミス対策で整理した中学理科の要点解説。',
    files: [
      { file: 'js/data-phy.js', globalName: 'DoparikaPhy', fieldLabel: '物理' },
      { file: 'js/data-che.js', globalName: 'DoparikaChe', fieldLabel: '化学' },
      { file: 'js/data-bio.js', globalName: 'DoparikaBio', fieldLabel: '生物' },
      { file: 'js/data-ear.js', globalName: 'DoparikaEar', fieldLabel: '地学' },
    ],
  },
  dopasuu: {
    slug: 'dopasuu',
    name: '中学数学（ドパスウ）',
    shortName: '数学',
    accent: '#6366f1',
    appUrl: '/dopasuu/',
    description: '数と式・関数・図形・データと確率の全24単元を、公式の意味と典型ミスから学ぶ中学数学の要点解説。',
    files: [
      { file: 'js/data-num.js', globalName: 'DopasugakuNum', fieldLabel: '数と式' },
      { file: 'js/data-func.js', globalName: 'DopasugakuFunc', fieldLabel: '関数' },
      { file: 'js/data-geo.js', globalName: 'DopasugakuGeo', fieldLabel: '図形' },
      { file: 'js/data-stat.js', globalName: 'DopasugakuStat', fieldLabel: 'データと確率' },
    ],
  },
  dopashakai: {
    slug: 'dopashakai',
    name: '中学社会（ドパシャカイ）',
    shortName: '社会',
    accent: '#f59e0b',
    appUrl: '/dopashakai/',
    description: '地理・歴史・公民の全24単元を、因果関係と重要語句の対比で整理した中学社会の要点解説。',
    files: [
      { file: 'js/data-geo.js', globalName: 'DopashakaiGeo', fieldLabel: '地理' },
      { file: 'js/data-his.js', globalName: 'DopashakaiHis', fieldLabel: '歴史' },
      { file: 'js/data-civ.js', globalName: 'DopashakaiCiv', fieldLabel: '公民' },
    ],
  },
  dopabun: {
    slug: 'dopabun',
    name: '中学英文法（ドパブン）',
    shortName: '英語',
    accent: '#10b981',
    appUrl: '/dopabun/',
    description: '中1〜中3の英文法全24単元を、語順のルールと例文比較でスッキリ整理した中学英語の要点解説。',
    files: [
      { file: 'js/data-g1.js', globalName: 'DopabunG1', fieldLabel: '中1文法' },
      { file: 'js/data-g2.js', globalName: 'DopabunG2', fieldLabel: '中2文法' },
      { file: 'js/data-g3.js', globalName: 'DopabunG3', fieldLabel: '中3文法' },
    ],
  },
  dopakoku: {
    slug: 'dopakoku',
    name: '中学国語（ドパコク）',
    shortName: '国語',
    accent: '#e11d48',
    appUrl: '/dopakoku/',
    description: '文法・現代文・古文漢文の全18単元を、短文読解の型・接続詞の働き・頻出ミス対策で整理した中学国語の要点解説。',
    files: [
      { file: 'js/data-grammar.js', globalName: 'DOPAKOKU_GRAMMAR', fieldLabel: '文法' },
      { file: 'js/data-modern.js', globalName: 'DOPAKOKU_MODERN', fieldLabel: '現代文' },
      { file: 'js/data-classic.js', globalName: 'DOPAKOKU_CLASSIC', fieldLabel: '古文・漢文' },
    ],
  },
};

export function resolveDataRoot() {
  const candidates = [
    process.env.DOPABEN_DATA_ROOT,
    path.join(process.cwd(), 'public'),
    path.join(PROJECT_ROOT, 'public'),
    path.resolve(PROJECT_ROOT, '../dopaben-all-in-one-cloudflare-pagesV1.0'),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'doparika/js/data-phy.js'))) {
      return dir;
    }
  }
  return null;
}

function normalizeUnit(raw, subjectSlug, fieldLabel) {
  const meta = SUBJECT_META[subjectSlug];
  const isKokugo = subjectSlug === 'dopakoku';
  const lesson = raw.lesson || {};
  const rawGrade = raw.grade ? String(raw.grade) : '';
  const grade = rawGrade ? (rawGrade.startsWith('中') ? rawGrade : `中${rawGrade}`) : '';

  return {
    subject: subjectSlug,
    subjectName: meta.name,
    subjectShort: meta.shortName,
    accent: meta.accent,
    appUrl: meta.appUrl,
    isHtml: isKokugo,
    id: String(raw.id || ''),
    unitLabel: String(raw.unitLabel || raw.num || ''),
    grade,
    fieldLabel: fieldLabel || String(raw.field || raw.domainLabel || ''),
    title: String(raw.title || ''),
    subtitle: String(raw.subtitle || ''),
    summary: String(isKokugo ? (raw.summary || '') : (lesson.summary || '')),
    points: Array.isArray(isKokugo ? raw.keyPoints : lesson.points)
      ? (isKokugo ? raw.keyPoints : lesson.points).map(String)
      : [],
    formulas: Array.isArray(lesson.formulas) ? lesson.formulas : [],
    sections: Array.isArray(isKokugo ? raw.sections : lesson.sections)
      ? (isKokugo ? raw.sections : lesson.sections)
      : [],
    table: lesson.table && Array.isArray(lesson.table.headers) && Array.isArray(lesson.table.rows)
      ? lesson.table
      : null,
    pitfall: lesson.pitfall && (lesson.pitfall.bad || lesson.pitfall.good) ? lesson.pitfall : null,
    mistakes: Array.isArray(raw.mistakes) ? raw.mistakes.map(String) : [],
    examDesc: lesson.examDesc ? String(lesson.examDesc) : '',
    prevUnit: raw.prevUnit || null,
    nextUnit: raw.nextUnit || null,
  };
}

let _cache = null;

export function loadAllUnits() {
  if (_cache) return _cache;

  const dataRoot = resolveDataRoot();
  if (!dataRoot) {
    throw new Error(
      'ドパ勉のデータファイルが見つかりません。まず `node setup-public.mjs <既存フォルダパス>` を実行して public/ へデータを配置してください。'
    );
  }

  const allUnits = [];

  for (const [subjectSlug, meta] of Object.entries(SUBJECT_META)) {
    const context = { window: {} };
    vm.createContext(context);

    for (const entry of meta.files) {
      const fullPath = path.join(dataRoot, subjectSlug, entry.file);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`必要なデータファイルが見つかりません: ${fullPath}`);
      }
      const code = fs.readFileSync(fullPath, 'utf8');
      vm.runInContext(code, context, { filename: fullPath });
      const exported = context.window[entry.globalName] ?? context[entry.globalName];
      const list = Array.isArray(exported) ? exported : (exported && Array.isArray(exported.units) ? exported.units : []);

      for (const raw of list) {
        allUnits.push(normalizeUnit(raw, subjectSlug, entry.fieldLabel));
      }
    }
  }

  _cache = allUnits;
  return allUnits;
}

export function loadUnitsBySubject(subjectSlug) {
  return loadAllUnits().filter((u) => u.subject === subjectSlug);
}

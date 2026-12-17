# ドパ勉 Astro版 スターター＆Cloudflare D1設定ガイド (V1.7)

既存の学習アプリ6教科（`dopatan` / `dopabun` / `dopasuu` / `doparika` / `dopashakai` / `dopakoku`）を **広告なしのまま `public/` に収容** しつつ、同じJSデータから **全114単元のSEO解説ページ** と **保護者向け教材ガイド** を自動生成し、**Cloudflare D1 (`DOPABEN_DB`)** で全6教科の詳細進捗・離脱時自動送信・教師用モニター（CSV出力対応）を動かせるテンプレートです。

## 1. ローカルでの確認手順
```bash
cd dopaben-astro-starter
npm install
npm run check:units   # 114単元が読み込まれることを確認
npm run build         # dist/ に静的サイトを生成
npm run dev           # http://localhost:4321 でプレビュー
```

## 2. Cloudflare Workers でのデプロイ＆D1設定手順（推奨）
1. **GitHubへプッシュ**
   このフォルダの中身を GitHub リポジトリへプッシュします（動画ファイルは含まれていません）。
2. **Cloudflare Workers のビルド設定**
   Cloudflare ダッシュボード → **Workers & Pages** → 対象Worker（例：`dopamin-study`）→ **Settings** → **Build**：
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
   - **Node.js バージョン**: `NODE_VERSION = 20`（環境変数）
3. **Cloudflare D1 データベース作成**
   左メニュー **Storage & Databases** → **D1 SQL Database** → **Create**：
   - データベース名：例 `dopaben-db`（既存のD1を流用してもOKです）
   - テーブル作成SQLは不要です（初回アクセス時に自動作成・V1.14からの自動マイグレーションまで行われます）。
4. **D1 バインディングの紐づけ（2通りから選択）**
   - **方法A（管理画面・かんたん）**：対象Workerの **Settings** → **Bindings** → **Add** → **D1 database** を選び、
     - **Variable name**: `DOPABEN_DB`
     - **D1 database**: 作成した `dopaben-db` を選択して保存
   - **方法B（`wrangler.jsonc` に直接書く）**：`wrangler.jsonc` 内の `d1_databases` のコメントを外し、D1画面にある `Database ID` を貼り付けて再プッシュ。
5. **（任意）環境変数の設定**
   - `TEACHER_PASSWORD`: 教師用モニターのパスワード（未設定時は初期値 `19781007`）
   - `GEMINI_API_KEY`: ドパブンの英作文AI添削・ドパスウの写真採点を使う場合に設定

## 3. Cloudflare Pages で運用する場合
Pages プロジェクトでも `functions/api/*` がそのまま動作します。
- **Framework preset**: `Astro` / **Build command**: `npm run build` / **Build output directory**: `dist`
- **Settings** → **Bindings** → **Add** → **D1 database** で Variable name に `DOPABEN_DB` を設定して再デプロイしてください。

## 4. 動画ファイル（MP4）について
配布コアZIPは容量を抑えるため `*/video/` フォルダを除外しています。解説動画を含める場合は、お手元の動画フォルダを `public/dopabun/video/`・`public/dopasuu/video/`・`public/doparika/video/`・`public/dopashakai/video/`・`public/dopakoku/video/` に配置してからデプロイしてください。

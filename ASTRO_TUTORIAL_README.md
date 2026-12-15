# ドパ勉 Astro スターターガイド（初心者向け）

既存の学習アプリ（`dopatan` / `dopabun` / `dopasuu` / `doparika` / `dopashakai`）を **広告なしのまま `public/` に収容** しつつ、同じJSデータから **全96単元のSEO解説ページ** と **保護者向け教材ガイド（アフィリエイト・法的表記対応）** を自動生成するスターターテンプレートです。

## 1. 事前準備（初回のみ）
- **Node.js（LTS版 v18.20以上 または v20/v22）** をインストールしてください（無料）。
- ターミナルで `node -v` と入力し、バージョンが表示されれば準備OKです。

## 2. セットアップ手順
```bash
# 1. このフォルダへ移動
cd dopaben-astro-starter

# 2. Astro本体とサイトマップ機能（無料）をインストール
npm install

# 3. 既存のドパ勉フォルダからアプリ本体を public/ へコピー
# （パスはご自身の既存フォルダの場所に合わせて書き換えてください）
node setup-public.mjs ../dopaben-all-in-one-cloudflare-pagesV1.0

# 4. 96単元のデータが正しく読み込まれるかチェック
npm run check:units

# 5. ローカルでプレビュー起動（ブラウザで http://localhost:4321 を開く）
npm run dev
```

## 3. 確認できるURL（ローカル環境）
- `http://localhost:4321/` — 既存のドパ勉トップページ（広告なし）
- `http://localhost:4321/doparika/` — 既存の理科アプリ（広告なし）
- `http://localhost:4321/study/` — 自動生成された全96単元の一覧ページ
- `http://localhost:4321/study/doparika/phy_g1_u1/` — 自動生成された個別単元のSEO解説ページ
- `http://localhost:4321/guide/best-workbooks/` — 保護者向け比較・アフィリエイト記事テンプレート
- `http://localhost:4321/legal/privacy/` — プライバシーポリシー・外部送信規律ページ
- `http://localhost:4321/legal/disclaimer/` — 免責事項・PR表記ページ

## 4. Cloudflare Pages へのデプロイ設定
GitHub にプッシュして Cloudflare Pages と連携する際、以下を設定します。
- **Framework preset**: `Astro`
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Node.js バージョン環境変数（推奨）**: `NODE_VERSION` = `20`

## 5. 公開前チェックリスト（法令遵守）
- [ ] `src/pages/legal/privacy.astro` の `[運営者名・屋号]`・`[お問い合わせメールアドレス]`・`[制定日]` を書き換えた
- [ ] 実際に導入したASP名・アクセス解析ツール名のみを外部送信規律の表に記載した
- [ ] アフィリエイトリンクを貼る全ページ上部に `<PrNotice />`（PR表記）が入っている
- [ ] `src/pages/guide/best-workbooks.astro` の仮リンク（`example.com`）をASP承認済みの正規リンクへ差し替えた

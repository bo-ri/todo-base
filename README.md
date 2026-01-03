# TODO with SDD

サンプルのフルスタック TODO アプリです。React Router をフルスタックフレームワーク（Framework Mode）として使い、Prisma で MySQL に接続します。

## スタック
- フロント/バック: React Router（Framework Mode）
- ORM: Prisma
- DB: MySQL
- ローカル開発: Docker Compose

## ディレクトリ
- `app`: ルートモジュール（`root.tsx`）とルート（`routes/*`）
- `app/routes.ts`: ルート定義（Framework Mode の設定）
- `prisma`: Prisma スキーマ/シード
- `docker-compose.yml`: MySQL を立ち上げる Compose ファイル

## セットアップ
### Docker（推奨）
```bash
docker compose up --build
# http://localhost:3000
```

### 本番イメージ（最小構成）
`Dockerfile` は本番向けのマルチステージビルドで、`build/` と本番依存のみを含むようにしています（Prisma CLI は含めません）。

```bash
docker build -t todo-sample:prod .
docker run --rm -p 3000:3000 \
  -e DATABASE_URL='mysql://root:password@<db-host>:3306/todo_sample' \
  todo-sample:prod
```

本番のマイグレーションはアプリ起動時に実行せず、別ジョブ/別コンテナで `pnpm db:migrate` を実行する運用を推奨します。

### ローカル（Node 直実行）
1. 依存インストール
   ```bash
   pnpm install
   ```
2. DB 起動（MySQL）
   ```bash
   docker compose up -d db
   ```
3. 環境変数の用意
   ```bash
   cp .env.example .env
   cp prisma/.env.example prisma/.env
   # 必要に応じて DATABASE_URL を変更
   ```
4. Prisma 反映とシード
   ```bash
   pnpm prisma:generate
   pnpm db:migrate
   pnpm seed
   ```
5. サーバー起動（開発）
   ```bash
   pnpm dev
   # http://localhost:3000
   ```

## 仕組み概要
- `app/routes/_index.tsx` の `loader`/`action` で Prisma を呼び出し、`<Form>` からの投稿で CRUD を行います。
- Framework Mode により、SSR/ルーティング/データ再検証が統合された形で動作します。

## 主なコマンド
- `pnpm dev` : 開発サーバー起動（Framework Mode）
- `pnpm build` : 本番ビルド
- `pnpm start` : 本番サーバー起動（ビルド後）
- `pnpm seed` : 初期 TODO データ投入
- `pnpm prisma:generate` : Prisma クライアント生成

# webapp-boilerplate

WSL 2 の Ubuntu 26.04 で開発し、Cloudflare Workers にデプロイできる TypeScript アプリです。fate の公式 Void・React テンプレートを使っています。

## 初回セットアップ

WSL の Bash でリポジトリを開き、次のコマンドを実行します。mise が必要です。

```bash
mise trust
mise install
mise exec -- pnpm install --frozen-lockfile
mise exec -- pnpm dev:setup
mise exec -- pnpm exec playwright install chromium
```

`dev:setup` は翻訳、Void の型、fate クライアントを生成し、ローカル D1 に未適用のマイグレーションを適用します。Bash で mise を有効にすると、次回からはプロジェクト内で直接 `pnpm` を実行できます。

## 起動と操作

```bash
pnpm dev
```

http://localhost:6001/ で投稿一覧を開けます。投稿、カテゴリ、イベントの取得には fate を使っています。この PC の開発用 DB にはサンプルデータを投入済みです。ログイン画面で `alex@example.com` と `password-alex` を入力すると、サンプル利用者として操作できます。新しい環境でサンプルデータが必要な場合は `pnpm db:seed` を実行してください。このコマンドはローカル DB を初期化します。

ログイン後、ヘッダーの Jobs からラベルを送信すると、Void の Hono ハンドラーが Valibot で入力を検証して Queue に送ります。コンシューマーは Drizzle で D1 に結果を書き込みます。画面には React Aria の入力欄とボタン、Astryx のステータス表示、Tailwind CSS を使っています。

## 検証

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

Playwright はポート 6101 で開発サーバーを起動し、テスト利用者の登録、未認証リクエストと不正な入力の拒否、ジョブの送信から結果表示までを検証します。テスト利用者と結果はローカル D1 に保存されます。

## Cloudflare へのデプロイ

```bash
pnpm exec cf auth login
pnpm exec cf auth whoami
pnpm deploy
```

デプロイ先のアカウントを確認してください。`pnpm deploy` は Void を通じて Workers、D1、Queue、ライブ更新用の Durable Object を構成し、リポジトリ内のマイグレーションを適用します。サンプルアカウントの作成はローカルの seed コマンドに限られます。デプロイ後は Void が書き込んだリソース ID の差分を確認してください。

## バージョン管理

Node.js と pnpm は `mise.toml`、アプリの依存関係は `package.json` と `pnpm-lock.yaml` で固定しています。cf CLI は RC 版です。React コンパイラーの変換パッケージは Vite プラグインの対応範囲に合わせています。Void の型付きルートは、fate が生成するライブ接続クライアントと URL の型が合わないため無効にしています。

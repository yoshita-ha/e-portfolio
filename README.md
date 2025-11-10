# eポートフォリオシステム（カルテシステム）

学生の学習活動を記録・可視化し、教員との対話を支援する電子ポートフォリオシステムです。

## 主な機能

### 学生向け機能
- **日々の記録**: 出席状況、活動内容、気分、振り返りを記録
- **ポートフォリオ管理**: 作品のアップロード、外部リンクの登録
- **授業チャンネル**: 授業ごとのディスカッションや情報共有
- **プロジェクト配属**: 未来創造PJなどのプロジェクトへの配属状況確認
- **メッセージング**: 教員との1対1のコミュニケーション

### 教員向け機能
- **学生情報閲覧**: 全学生の日々の記録とポートフォリオを閲覧
- **チャンネル管理**: 授業チャンネルの作成と管理
- **プロジェクト管理**: プロジェクトの作成と学生の配属
- **メッセージング**: 学生との個別対話

## 技術スタック

### フロントエンド
- React 18
- TypeScript
- Vite
- React Router

### バックエンド
- Node.js
- Express
- TypeScript
- Better-SQLite3

### 認証
- JWT (JSON Web Tokens)
- bcryptjs

## セットアップ手順

### 前提条件
- Node.js 18以上
- npm または yarn

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example`をコピーして`.env`ファイルを作成し、必要な値を設定します：

```bash
cp .env.example .env
```

`.env`ファイルの内容を編集：

```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-very-secure-secret-key-here
DATABASE_PATH=./database.sqlite
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

**重要**: 本番環境では必ず`JWT_SECRET`を安全なランダム文字列に変更してください。

### 3. データベースの初期化

```bash
npm run db:migrate
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

このコマンドで以下が同時に起動します：
- フロントエンド開発サーバー: http://localhost:3000
- バックエンドAPIサーバー: http://localhost:3001

## 初期ユーザーの作成

システムには初期ユーザーが登録されていないため、最初にユーザーを作成する必要があります。

### 方法1: APIを直接呼び出す

```bash
# 教員ユーザーを作成
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "teacher1",
    "password": "password123",
    "email": "teacher@example.com",
    "fullName": "山田太郎",
    "role": "teacher"
  }'

# 学生ユーザーを作成
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "password": "password123",
    "email": "student1@example.com",
    "fullName": "佐藤花子",
    "role": "student",
    "studentId": "20240001"
  }'
```

### 方法2: ブラウザの開発者ツールを使用

1. ブラウザで http://localhost:3000 にアクセス
2. 開発者ツール（F12）を開く
3. コンソールタブで以下を実行：

```javascript
// 教員ユーザーを作成
fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'teacher1',
    password: 'password123',
    email: 'teacher@example.com',
    fullName: '山田太郎',
    role: 'teacher'
  })
}).then(r => r.json()).then(console.log)

// 学生ユーザーを作成
fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'student1',
    password: 'password123',
    email: 'student1@example.com',
    fullName: '佐藤花子',
    role: 'student',
    studentId: '20240001'
  })
}).then(r => r.json()).then(console.log)
```

## 本番環境へのデプロイ

### 1. ビルド

```bash
npm run build
```

### 2. 本番サーバーの起動

```bash
NODE_ENV=production npm start
```

## プロジェクト構造

```
e-portfolio/
├── server/                 # バックエンド
│   ├── database/          # データベース関連
│   │   ├── db.ts         # DB接続
│   │   ├── schema.sql    # テーブル定義
│   │   └── migrate.ts    # マイグレーション
│   ├── middleware/        # ミドルウェア
│   │   └── auth.ts       # 認証ミドルウェア
│   ├── routes/           # APIルート
│   │   ├── auth.ts       # 認証
│   │   ├── records.ts    # 日々の記録
│   │   ├── channels.ts   # チャンネル
│   │   ├── projects.ts   # プロジェクト
│   │   ├── portfolios.ts # ポートフォリオ
│   │   ├── messages.ts   # メッセージ
│   │   └── students.ts   # 学生情報
│   └── index.ts          # サーバーエントリーポイント
├── src/                   # フロントエンド
│   ├── components/       # Reactコンポーネント
│   │   ├── student/     # 学生用コンポーネント
│   │   └── teacher/     # 教員用コンポーネント
│   ├── context/         # React Context
│   │   └── AuthContext.tsx
│   ├── pages/           # ページコンポーネント
│   │   ├── Login.tsx
│   │   ├── StudentDashboard.tsx
│   │   └── TeacherDashboard.tsx
│   ├── utils/           # ユーティリティ
│   │   └── api.ts       # API呼び出し
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── uploads/              # アップロードファイル
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## API エンドポイント

### 認証
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン

### 日々の記録
- `GET /api/records/daily` - 自分の記録を取得
- `POST /api/records/daily` - 記録を作成/更新
- `GET /api/records/daily/:studentId` - 学生の記録を取得（教員のみ）

### チャンネル
- `GET /api/channels` - チャンネル一覧
- `POST /api/channels` - チャンネル作成（教員のみ）
- `GET /api/channels/:channelId/posts` - 投稿一覧
- `POST /api/channels/:channelId/posts` - 投稿作成

### プロジェクト
- `GET /api/projects` - プロジェクト一覧
- `POST /api/projects` - プロジェクト作成（教員のみ）
- `GET /api/projects/:projectId/assignments` - 配属一覧
- `POST /api/projects/:projectId/assignments` - 学生を配属（教員のみ）
- `GET /api/projects/my-assignments` - 自分の配属を取得

### ポートフォリオ
- `GET /api/portfolios` - 自分のポートフォリオ一覧
- `GET /api/portfolios/student/:studentId` - 学生のポートフォリオ（教員のみ）
- `POST /api/portfolios` - ポートフォリオ作成
- `POST /api/portfolios/upload` - ファイルアップロード
- `PUT /api/portfolios/:id` - ポートフォリオ更新
- `DELETE /api/portfolios/:id` - ポートフォリオ削除

### メッセージ
- `GET /api/messages/inbox` - 受信メッセージ
- `GET /api/messages/sent` - 送信メッセージ
- `POST /api/messages` - メッセージ送信
- `PATCH /api/messages/:id/read` - 既読にする
- `GET /api/messages/unread-count` - 未読数取得

### 学生（教員のみ）
- `GET /api/students` - 学生一覧
- `GET /api/students/:studentId` - 学生詳細

## セキュリティ

- パスワードは bcryptjs でハッシュ化
- JWT による認証
- ロールベースのアクセス制御
- SQL インジェクション対策（prepared statements）
- ファイルアップロードのサイズ制限

## 今後の拡張案

- [ ] リアルタイムチャット機能
- [ ] 通知機能
- [ ] データのエクスポート機能
- [ ] 統計・分析ダッシュボード
- [ ] 保護者向けビュー
- [ ] モバイルアプリ対応
- [ ] 多言語対応

## ライセンス

MIT License

## サポート

問題が発生した場合は、GitHubのIssuesで報告してください。

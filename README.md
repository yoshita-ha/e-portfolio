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

### バックエンド
- **Flask** 3.0 - Pythonウェブフレームワーク
- **SQLAlchemy** - ORM (Object-Relational Mapping)
- **Flask-Login** - セッションベース認証
- **Flask-WTF** - フォーム処理とCSRF保護
- **Werkzeug** - パスワードハッシュ化
- **SQLite** - データベース

### フロントエンド
- HTML5
- CSS3
- JavaScript (Vanilla)
- Jinja2 テンプレートエンジン

## セットアップ手順

### 前提条件
- Python 3.8以上
- pip

### 1. 依存パッケージのインストール

```bash
pip install -r requirements.txt
```

### 2. 環境変数の設定

`.env.example`をコピーして`.env`ファイルを作成し、必要な値を設定します：

```bash
cp .env.example .env
```

`.env`ファイルの内容を編集：

```env
SECRET_KEY=your-secret-key-here
FLASK_APP=run.py
FLASK_ENV=development
DATABASE_URL=sqlite:///eportfolio.db
```

**重要**: 本番環境では必ず`SECRET_KEY`を安全なランダム文字列に変更してください。

### 3. データベースの初期化

アプリケーションを起動すると自動的にデータベースが作成されます：

```bash
python run.py
```

または、Pythonシェルから手動で初期化：

```bash
python
>>> from app import create_app, db
>>> app = create_app()
>>> with app.app_context():
...     db.create_all()
```

### 4. 開発サーバーの起動

```bash
python run.py
```

または

```bash
flask run --host=0.0.0.0 --port=5000
```

アプリケーションは http://localhost:5000 で起動します。

## 初期ユーザーの作成

ブラウザで http://localhost:5000 にアクセスし、「新規登録」から教員または学生アカウントを作成できます。

または、Pythonシェルから直接作成：

```python
from app import create_app, db
from app.models import User

app = create_app()
with app.app_context():
    # 教員ユーザーを作成
    teacher = User(
        username='teacher1',
        email='teacher@example.com',
        full_name='山田太郎',
        role='teacher'
    )
    teacher.set_password('password123')
    db.session.add(teacher)

    # 学生ユーザーを作成
    student = User(
        username='student1',
        email='student1@example.com',
        full_name='佐藤花子',
        role='student',
        student_id='20240001'
    )
    student.set_password('password123')
    db.session.add(student)

    db.session.commit()
    print('ユーザーを作成しました')
```

## 本番環境へのデプロイ

### 1. 環境変数の設定

```bash
export FLASK_ENV=production
export SECRET_KEY=your-very-secure-random-secret-key
```

### 2. Gunicornで起動（推奨）

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 run:app
```

### 3. Nginxリバースプロキシの設定例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /static {
        alias /path/to/e-portfolio/app/static;
    }
}
```

## プロジェクト構造

```
e-portfolio/
├── app/
│   ├── __init__.py           # Flaskアプリケーションファクトリ
│   ├── models.py             # SQLAlchemyモデル定義
│   ├── forms.py              # Flask-WTFフォーム定義
│   ├── routes/               # ルート（Blueprint）
│   │   ├── __init__.py
│   │   ├── auth.py           # 認証ルート
│   │   ├── student.py        # 学生用ルート
│   │   ├── teacher.py        # 教員用ルート
│   │   └── common.py         # 共通ルート
│   ├── templates/            # Jinja2テンプレート
│   │   ├── base.html
│   │   ├── auth/             # 認証関連
│   │   ├── student/          # 学生用ページ
│   │   └── teacher/          # 教員用ページ
│   └── static/               # 静的ファイル
│       ├── css/
│       │   └── style.css
│       └── js/
│           └── script.js
├── uploads/                  # アップロードファイル
├── config.py                 # 設定ファイル
├── run.py                    # アプリケーションエントリーポイント
├── requirements.txt          # Python依存パッケージ
├── .env                      # 環境変数
├── .env.example              # 環境変数テンプレート
└── README.md
```

## 主なルート

### 認証
- `GET/POST /login` - ログイン
- `GET/POST /register` - ユーザー登録
- `GET /logout` - ログアウト

### 学生用
- `GET /student/dashboard` - ダッシュボード
- `GET/POST /student/records` - 日々の記録
- `GET /student/portfolio` - ポートフォリオ一覧
- `GET/POST /student/portfolio/create/*` - ポートフォリオ作成
- `GET /student/channels` - チャンネル一覧
- `GET /student/projects` - プロジェクト配属
- `GET /student/messages` - メッセージ

### 教員用
- `GET /teacher/dashboard` - ダッシュボード
- `GET /teacher/students` - 学生一覧
- `GET /teacher/students/<id>` - 学生詳細
- `GET/POST /teacher/channels/create` - チャンネル作成
- `GET/POST /teacher/projects/create` - プロジェクト作成
- `GET /teacher/messages` - メッセージ

## セキュリティ

- **パスワードハッシュ化**: Werkzeugのgenerate_password_hash/check_password_hash
- **セッション管理**: Flask-Loginによるセッションベース認証
- **CSRF保護**: Flask-WTFによる自動CSRF トークン検証
- **ロールベースアクセス制御**: デコレータによる権限チェック
- **SQLインジェクション対策**: SQLAlchemy ORMによる自動エスケープ
- **ファイルアップロード制限**: サイズと拡張子の制限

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

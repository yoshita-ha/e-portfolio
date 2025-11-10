import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './database/db.js';

// ルートのインポート
import authRoutes from './routes/auth.js';
import recordsRoutes from './routes/records.js';
import channelsRoutes from './routes/channels.js';
import projectsRoutes from './routes/projects.js';
import portfoliosRoutes from './routes/portfolios.js';
import messagesRoutes from './routes/messages.js';
import studentsRoutes from './routes/students.js';

// 環境変数の読み込み
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ミドルウェア
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静的ファイルの提供（アップロードされたファイル）
app.use('/uploads', express.static('uploads'));

// データベースの初期化
initDatabase();

// ルート
app.use('/api/auth', authRoutes);
app.use('/api/records', recordsRoutes);
app.use('/api/channels', channelsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/portfolios', portfoliosRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/students', studentsRoutes);

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'eポートフォリオシステムが稼働中です' });
});

// エラーハンドリング
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || '内部サーバーエラーが発生しました'
  });
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`サーバーがポート${PORT}で起動しました`);
  console.log(`http://localhost:${PORT}`);
});

import express from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import db from '../database/db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

// アップロードディレクトリの設定
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer設定
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB
  }
});

router.use(authenticateToken);

// ポートフォリオ一覧を取得
router.get('/', (req: AuthRequest, res) => {
  const userId = req.user!.id;

  try {
    const portfolios = db.prepare(
      'SELECT * FROM portfolios WHERE student_id = ? ORDER BY created_at DESC'
    ).all(userId);

    res.json({ portfolios });
  } catch (error) {
    console.error('Get portfolios error:', error);
    res.status(500).json({ error: 'ポートフォリオの取得に失敗しました' });
  }
});

// 特定の学生のポートフォリオを取得（教員用）
router.get('/student/:studentId', (req: AuthRequest, res) => {
  if (req.user!.role !== 'teacher') {
    return res.status(403).json({ error: 'アクセス権限がありません' });
  }

  const { studentId } = req.params;

  try {
    const portfolios = db.prepare(
      'SELECT * FROM portfolios WHERE student_id = ? ORDER BY created_at DESC'
    ).all(studentId);

    res.json({ portfolios });
  } catch (error) {
    console.error('Get student portfolios error:', error);
    res.status(500).json({ error: 'ポートフォリオの取得に失敗しました' });
  }
});

// テキスト/リンク型のポートフォリオを作成
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('タイトルを入力してください'),
    body('description').optional().isString(),
    body('portfolioType').isIn(['link', 'text']).withMessage('typeはlinkまたはtextである必要があります'),
    body('externalUrl').if(body('portfolioType').equals('link')).isURL().withMessage('有効なURLを入力してください'),
    body('content').if(body('portfolioType').equals('text')).notEmpty().withMessage('内容を入力してください'),
    body('tags').optional().isString(),
  ],
  (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, portfolioType, externalUrl, content, tags } = req.body;
    const studentId = req.user!.id;

    try {
      const result = db.prepare(
        `INSERT INTO portfolios (student_id, title, description, portfolio_type, external_url, content, tags)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(studentId, title, description, portfolioType, externalUrl, content, tags);

      const portfolio = db.prepare('SELECT * FROM portfolios WHERE id = ?').get(result.lastInsertRowid);
      res.status(201).json({ message: 'ポートフォリオを作成しました', portfolio });
    } catch (error) {
      console.error('Create portfolio error:', error);
      res.status(500).json({ error: 'ポートフォリオの作成に失敗しました' });
    }
  }
);

// ファイル型のポートフォリオを作成
router.post(
  '/upload',
  upload.single('file'),
  [
    body('title').trim().notEmpty().withMessage('タイトルを入力してください'),
    body('description').optional().isString(),
    body('tags').optional().isString(),
  ],
  (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'ファイルをアップロードしてください' });
    }

    const { title, description, tags } = req.body;
    const studentId = req.user!.id;
    const filePath = req.file.filename;

    try {
      const result = db.prepare(
        `INSERT INTO portfolios (student_id, title, description, portfolio_type, file_path, tags)
         VALUES (?, ?, ?, 'file', ?, ?)`
      ).run(studentId, title, description, filePath, tags);

      const portfolio = db.prepare('SELECT * FROM portfolios WHERE id = ?').get(result.lastInsertRowid);
      res.status(201).json({ message: 'ファイルをアップロードしました', portfolio });
    } catch (error) {
      console.error('Upload portfolio error:', error);
      // エラー時はファイルを削除
      fs.unlinkSync(path.join(uploadDir, filePath));
      res.status(500).json({ error: 'ファイルのアップロードに失敗しました' });
    }
  }
);

// ポートフォリオを更新
router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty(),
    body('description').optional().isString(),
    body('externalUrl').optional().isURL(),
    body('content').optional().isString(),
    body('tags').optional().isString(),
  ],
  (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { title, description, externalUrl, content, tags } = req.body;
    const userId = req.user!.id;

    try {
      // 所有権を確認
      const portfolio = db.prepare('SELECT * FROM portfolios WHERE id = ?').get(id) as any;
      if (!portfolio) {
        return res.status(404).json({ error: 'ポートフォリオが見つかりません' });
      }
      if (portfolio.student_id !== userId) {
        return res.status(403).json({ error: 'アクセス権限がありません' });
      }

      db.prepare(
        `UPDATE portfolios
         SET title = COALESCE(?, title),
             description = COALESCE(?, description),
             external_url = COALESCE(?, external_url),
             content = COALESCE(?, content),
             tags = COALESCE(?, tags),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).run(title, description, externalUrl, content, tags, id);

      const updated = db.prepare('SELECT * FROM portfolios WHERE id = ?').get(id);
      res.json({ message: 'ポートフォリオを更新しました', portfolio: updated });
    } catch (error) {
      console.error('Update portfolio error:', error);
      res.status(500).json({ error: 'ポートフォリオの更新に失敗しました' });
    }
  }
);

// ポートフォリオを削除
router.delete('/:id', (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user!.id;

  try {
    const portfolio = db.prepare('SELECT * FROM portfolios WHERE id = ?').get(id) as any;
    if (!portfolio) {
      return res.status(404).json({ error: 'ポートフォリオが見つかりません' });
    }
    if (portfolio.student_id !== userId) {
      return res.status(403).json({ error: 'アクセス権限がありません' });
    }

    // ファイルを削除
    if (portfolio.file_path) {
      const filePath = path.join(uploadDir, portfolio.file_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    db.prepare('DELETE FROM portfolios WHERE id = ?').run(id);
    res.json({ message: 'ポートフォリオを削除しました' });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    res.status(500).json({ error: 'ポートフォリオの削除に失敗しました' });
  }
});

export default router;

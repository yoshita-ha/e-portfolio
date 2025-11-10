import express from 'express';
import { body, validationResult } from 'express-validator';
import db from '../database/db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// チャンネル一覧を取得
router.get('/', (req: AuthRequest, res) => {
  try {
    const channels = db.prepare(
      `SELECT c.*, u.full_name as creator_name
       FROM class_channels c
       LEFT JOIN users u ON c.created_by = u.id
       ORDER BY c.created_at DESC`
    ).all();
    res.json({ channels });
  } catch (error) {
    console.error('Get channels error:', error);
    res.status(500).json({ error: 'チャンネルの取得に失敗しました' });
  }
});

// チャンネルを作成（教員のみ）
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('チャンネル名を入力してください'),
    body('description').optional().isString(),
  ],
  (req: AuthRequest, res) => {
    if (req.user!.role !== 'teacher') {
      return res.status(403).json({ error: '教員のみチャンネルを作成できます' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description } = req.body;
    const createdBy = req.user!.id;

    try {
      const result = db.prepare(
        'INSERT INTO class_channels (name, description, created_by) VALUES (?, ?, ?)'
      ).run(name, description, createdBy);

      const channel = db.prepare('SELECT * FROM class_channels WHERE id = ?').get(result.lastInsertRowid);
      res.status(201).json({ message: 'チャンネルを作成しました', channel });
    } catch (error) {
      console.error('Create channel error:', error);
      res.status(500).json({ error: 'チャンネルの作成に失敗しました' });
    }
  }
);

// チャンネルの投稿を取得
router.get('/:channelId/posts', (req: AuthRequest, res) => {
  const { channelId } = req.params;

  try {
    const posts = db.prepare(
      `SELECT p.*, u.full_name, u.role
       FROM channel_posts p
       LEFT JOIN users u ON p.user_id = u.id
       WHERE p.channel_id = ?
       ORDER BY p.created_at DESC`
    ).all(channelId);

    res.json({ posts });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: '投稿の取得に失敗しました' });
  }
});

// チャンネルに投稿
router.post(
  '/:channelId/posts',
  [body('content').trim().notEmpty().withMessage('内容を入力してください')],
  (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { channelId } = req.params;
    const { content } = req.body;
    const userId = req.user!.id;

    try {
      const result = db.prepare(
        'INSERT INTO channel_posts (channel_id, user_id, content) VALUES (?, ?, ?)'
      ).run(channelId, userId, content);

      const post = db.prepare(
        `SELECT p.*, u.full_name, u.role
         FROM channel_posts p
         LEFT JOIN users u ON p.user_id = u.id
         WHERE p.id = ?`
      ).get(result.lastInsertRowid);

      res.status(201).json({ message: '投稿しました', post });
    } catch (error) {
      console.error('Create post error:', error);
      res.status(500).json({ error: '投稿に失敗しました' });
    }
  }
);

export default router;

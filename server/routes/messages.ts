import express from 'express';
import { body, validationResult } from 'express-validator';
import db from '../database/db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// 受信メッセージを取得
router.get('/inbox', (req: AuthRequest, res) => {
  const userId = req.user!.id;

  try {
    const messages = db.prepare(
      `SELECT m.*, u.full_name as sender_name, u.role as sender_role
       FROM messages m
       LEFT JOIN users u ON m.sender_id = u.id
       WHERE m.recipient_id = ?
       ORDER BY m.created_at DESC`
    ).all(userId);

    res.json({ messages });
  } catch (error) {
    console.error('Get inbox error:', error);
    res.status(500).json({ error: 'メッセージの取得に失敗しました' });
  }
});

// 送信メッセージを取得
router.get('/sent', (req: AuthRequest, res) => {
  const userId = req.user!.id;

  try {
    const messages = db.prepare(
      `SELECT m.*, u.full_name as recipient_name, u.role as recipient_role
       FROM messages m
       LEFT JOIN users u ON m.recipient_id = u.id
       WHERE m.sender_id = ?
       ORDER BY m.created_at DESC`
    ).all(userId);

    res.json({ messages });
  } catch (error) {
    console.error('Get sent messages error:', error);
    res.status(500).json({ error: 'メッセージの取得に失敗しました' });
  }
});

// メッセージを送信
router.post(
  '/',
  [
    body('recipientId').isInt().withMessage('受信者IDを指定してください'),
    body('subject').optional().trim(),
    body('content').trim().notEmpty().withMessage('内容を入力してください'),
  ],
  (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { recipientId, subject, content } = req.body;
    const senderId = req.user!.id;

    try {
      // 受信者が存在するか確認
      const recipient = db.prepare('SELECT id, role FROM users WHERE id = ?').get(recipientId) as any;
      if (!recipient) {
        return res.status(404).json({ error: '受信者が見つかりません' });
      }

      // 学生は教員にのみ、教員は学生にのみメッセージを送信可能
      if (req.user!.role === 'student' && recipient.role !== 'teacher') {
        return res.status(403).json({ error: '学生は教員にのみメッセージを送信できます' });
      }
      if (req.user!.role === 'teacher' && recipient.role !== 'student') {
        return res.status(403).json({ error: '教員は学生にのみメッセージを送信できます' });
      }

      const result = db.prepare(
        'INSERT INTO messages (sender_id, recipient_id, subject, content) VALUES (?, ?, ?, ?)'
      ).run(senderId, recipientId, subject, content);

      const message = db.prepare(
        `SELECT m.*, u.full_name as recipient_name
         FROM messages m
         LEFT JOIN users u ON m.recipient_id = u.id
         WHERE m.id = ?`
      ).get(result.lastInsertRowid);

      res.status(201).json({ message: 'メッセージを送信しました', data: message });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({ error: 'メッセージの送信に失敗しました' });
    }
  }
);

// メッセージを既読にする
router.patch('/:id/read', (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user!.id;

  try {
    const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(id) as any;
    if (!message) {
      return res.status(404).json({ error: 'メッセージが見つかりません' });
    }

    if (message.recipient_id !== userId) {
      return res.status(403).json({ error: 'アクセス権限がありません' });
    }

    db.prepare('UPDATE messages SET is_read = 1 WHERE id = ?').run(id);

    res.json({ message: 'メッセージを既読にしました' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'メッセージの更新に失敗しました' });
  }
});

// 未読メッセージ数を取得
router.get('/unread-count', (req: AuthRequest, res) => {
  const userId = req.user!.id;

  try {
    const result = db.prepare(
      'SELECT COUNT(*) as count FROM messages WHERE recipient_id = ? AND is_read = 0'
    ).get(userId) as any;

    res.json({ count: result.count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: '未読数の取得に失敗しました' });
  }
});

export default router;

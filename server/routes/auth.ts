import express from 'express';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import db from '../database/db.js';
import { generateToken } from '../middleware/auth.js';

const router = express.Router();

// ユーザー登録
router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 3 }).withMessage('ユーザー名は3文字以上必要です'),
    body('password').isLength({ min: 6 }).withMessage('パスワードは6文字以上必要です'),
    body('email').isEmail().withMessage('有効なメールアドレスを入力してください'),
    body('fullName').trim().notEmpty().withMessage('氏名を入力してください'),
    body('role').isIn(['student', 'teacher']).withMessage('roleはstudentまたはteacherである必要があります'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password, email, fullName, role, studentId } = req.body;

    try {
      // ユーザーが既に存在するかチェック
      const existingUser = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(username, email);
      if (existingUser) {
        return res.status(400).json({ error: 'ユーザー名またはメールアドレスは既に使用されています' });
      }

      // パスワードのハッシュ化
      const passwordHash = await bcrypt.hash(password, 10);

      // ユーザーの作成
      const result = db.prepare(
        'INSERT INTO users (username, password_hash, email, full_name, role, student_id) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(username, passwordHash, email, fullName, role, studentId || null);

      const user = db.prepare('SELECT id, username, email, full_name, role FROM users WHERE id = ?').get(result.lastInsertRowid);

      res.status(201).json({
        message: 'ユーザーが正常に作成されました',
        user
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'ユーザー登録に失敗しました' });
    }
  }
);

// ログイン
router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('ユーザー名を入力してください'),
    body('password').notEmpty().withMessage('パスワードを入力してください'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    try {
      const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;

      if (!user) {
        return res.status(401).json({ error: 'ユーザー名またはパスワードが正しくありません' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password_hash);

      if (!isValidPassword) {
        return res.status(401).json({ error: 'ユーザー名またはパスワードが正しくありません' });
      }

      const token = generateToken({
        id: user.id,
        username: user.username,
        role: user.role
      });

      res.json({
        message: 'ログインに成功しました',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          studentId: user.student_id
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'ログインに失敗しました' });
    }
  }
);

export default router;

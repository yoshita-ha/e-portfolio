import express from 'express';
import db from '../database/db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// 学生一覧を取得（教員のみ）
router.get('/', (req: AuthRequest, res) => {
  if (req.user!.role !== 'teacher') {
    return res.status(403).json({ error: 'アクセス権限がありません' });
  }

  try {
    const students = db.prepare(
      `SELECT id, username, email, full_name, student_id, created_at
       FROM users
       WHERE role = 'student'
       ORDER BY full_name`
    ).all();

    res.json({ students });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ error: '学生一覧の取得に失敗しました' });
  }
});

// 特定の学生の詳細情報を取得（教員のみ）
router.get('/:studentId', (req: AuthRequest, res) => {
  if (req.user!.role !== 'teacher') {
    return res.status(403).json({ error: 'アクセス権限がありません' });
  }

  const { studentId } = req.params;

  try {
    const student = db.prepare(
      `SELECT id, username, email, full_name, student_id, created_at
       FROM users
       WHERE id = ? AND role = 'student'`
    ).get(studentId);

    if (!student) {
      return res.status(404).json({ error: '学生が見つかりません' });
    }

    res.json({ student });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ error: '学生情報の取得に失敗しました' });
  }
});

export default router;

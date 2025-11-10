import express from 'express';
import { body, validationResult } from 'express-validator';
import db from '../database/db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

// 全てのルートで認証を要求
router.use(authenticateToken);

// 日々の記録を作成
router.post(
  '/daily',
  [
    body('date').isDate().withMessage('有効な日付を入力してください'),
    body('attendanceStatus').optional().isIn(['present', 'absent', 'late', 'excused']),
    body('activityNote').optional().isString(),
    body('mood').optional().isString(),
    body('reflection').optional().isString(),
  ],
  (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { date, attendanceStatus, activityNote, mood, reflection } = req.body;
    const studentId = req.user!.id;

    try {
      // 既存の記録があるかチェック
      const existing = db.prepare('SELECT id FROM daily_records WHERE student_id = ? AND date = ?').get(studentId, date);

      if (existing) {
        // 更新
        db.prepare(
          `UPDATE daily_records
           SET attendance_status = ?, activity_note = ?, mood = ?, reflection = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`
        ).run(attendanceStatus, activityNote, mood, reflection, (existing as any).id);

        const record = db.prepare('SELECT * FROM daily_records WHERE id = ?').get((existing as any).id);
        return res.json({ message: '記録を更新しました', record });
      } else {
        // 新規作成
        const result = db.prepare(
          `INSERT INTO daily_records (student_id, date, attendance_status, activity_note, mood, reflection)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(studentId, date, attendanceStatus, activityNote, mood, reflection);

        const record = db.prepare('SELECT * FROM daily_records WHERE id = ?').get(result.lastInsertRowid);
        return res.status(201).json({ message: '記録を作成しました', record });
      }
    } catch (error) {
      console.error('Daily record error:', error);
      res.status(500).json({ error: '記録の保存に失敗しました' });
    }
  }
);

// 自分の日々の記録を取得
router.get('/daily', (req: AuthRequest, res) => {
  const studentId = req.user!.id;
  const { startDate, endDate } = req.query;

  try {
    let query = 'SELECT * FROM daily_records WHERE student_id = ?';
    const params: any[] = [studentId];

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY date DESC';

    const records = db.prepare(query).all(...params);
    res.json({ records });
  } catch (error) {
    console.error('Get daily records error:', error);
    res.status(500).json({ error: '記録の取得に失敗しました' });
  }
});

// 特定の学生の記録を取得（教員用）
router.get('/daily/:studentId', (req: AuthRequest, res) => {
  if (req.user!.role !== 'teacher') {
    return res.status(403).json({ error: 'アクセス権限がありません' });
  }

  const { studentId } = req.params;
  const { startDate, endDate } = req.query;

  try {
    let query = 'SELECT * FROM daily_records WHERE student_id = ?';
    const params: any[] = [studentId];

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY date DESC';

    const records = db.prepare(query).all(...params);
    res.json({ records });
  } catch (error) {
    console.error('Get student records error:', error);
    res.status(500).json({ error: '記録の取得に失敗しました' });
  }
});

export default router;

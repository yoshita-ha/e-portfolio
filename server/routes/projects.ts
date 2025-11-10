import express from 'express';
import { body, validationResult } from 'express-validator';
import db from '../database/db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// プロジェクト一覧を取得
router.get('/', (req: AuthRequest, res) => {
  try {
    const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
    res.json({ projects });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'プロジェクトの取得に失敗しました' });
  }
});

// プロジェクトを作成（教員のみ）
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('プロジェクト名を入力してください'),
    body('description').optional().isString(),
    body('startDate').optional().isDate(),
    body('endDate').optional().isDate(),
  ],
  (req: AuthRequest, res) => {
    if (req.user!.role !== 'teacher') {
      return res.status(403).json({ error: '教員のみプロジェクトを作成できます' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, startDate, endDate } = req.body;

    try {
      const result = db.prepare(
        'INSERT INTO projects (name, description, start_date, end_date) VALUES (?, ?, ?, ?)'
      ).run(name, description, startDate, endDate);

      const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
      res.status(201).json({ message: 'プロジェクトを作成しました', project });
    } catch (error) {
      console.error('Create project error:', error);
      res.status(500).json({ error: 'プロジェクトの作成に失敗しました' });
    }
  }
);

// プロジェクト配属を取得
router.get('/:projectId/assignments', (req: AuthRequest, res) => {
  const { projectId } = req.params;

  try {
    const assignments = db.prepare(
      `SELECT a.*, u.full_name, u.student_id
       FROM project_assignments a
       LEFT JOIN users u ON a.student_id = u.id
       WHERE a.project_id = ?
       ORDER BY a.assigned_at DESC`
    ).all(projectId);

    res.json({ assignments });
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ error: '配属情報の取得に失敗しました' });
  }
});

// 学生をプロジェクトに配属（教員のみ）
router.post(
  '/:projectId/assignments',
  [
    body('studentId').isInt().withMessage('学生IDを指定してください'),
    body('role').optional().isString(),
    body('notes').optional().isString(),
  ],
  (req: AuthRequest, res) => {
    if (req.user!.role !== 'teacher') {
      return res.status(403).json({ error: '教員のみ配属できます' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { projectId } = req.params;
    const { studentId, role, notes } = req.body;

    try {
      const result = db.prepare(
        'INSERT INTO project_assignments (project_id, student_id, role, notes) VALUES (?, ?, ?, ?)'
      ).run(projectId, studentId, role, notes);

      const assignment = db.prepare(
        `SELECT a.*, u.full_name, u.student_id
         FROM project_assignments a
         LEFT JOIN users u ON a.student_id = u.id
         WHERE a.id = ?`
      ).get(result.lastInsertRowid);

      res.status(201).json({ message: '学生を配属しました', assignment });
    } catch (error) {
      console.error('Create assignment error:', error);
      res.status(500).json({ error: '配属に失敗しました' });
    }
  }
);

// 自分の配属プロジェクトを取得（学生用）
router.get('/my-assignments', (req: AuthRequest, res) => {
  const userId = req.user!.id;

  try {
    const assignments = db.prepare(
      `SELECT a.*, p.name as project_name, p.description, p.start_date, p.end_date
       FROM project_assignments a
       LEFT JOIN projects p ON a.project_id = p.id
       WHERE a.student_id = ?
       ORDER BY a.assigned_at DESC`
    ).all(userId);

    res.json({ assignments });
  } catch (error) {
    console.error('Get my assignments error:', error);
    res.status(500).json({ error: '配属情報の取得に失敗しました' });
  }
});

export default router;

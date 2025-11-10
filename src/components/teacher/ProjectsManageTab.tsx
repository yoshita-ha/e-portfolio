import React, { useState, useEffect } from 'react';
import { projectsApi, studentsApi } from '../../utils/api';

const ProjectsManageTab: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [projectFormData, setProjectFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
  });
  const [assignFormData, setAssignFormData] = useState({
    studentId: '',
    role: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProjects();
    loadStudents();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      loadAssignments(selectedProject.id);
    }
  }, [selectedProject]);

  const loadProjects = async () => {
    try {
      const data = await projectsApi.getProjects();
      setProjects(data.projects);
    } catch (error: any) {
      console.error('Failed to load projects:', error);
    }
  };

  const loadStudents = async () => {
    try {
      const data = await studentsApi.getStudents();
      setStudents(data.students);
    } catch (error: any) {
      console.error('Failed to load students:', error);
    }
  };

  const loadAssignments = async (projectId: number) => {
    try {
      const data = await projectsApi.getAssignments(projectId);
      setAssignments(data.assignments);
    } catch (error: any) {
      console.error('Failed to load assignments:', error);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await projectsApi.createProject(projectFormData);
      setMessage('プロジェクトを作成しました');
      setShowProjectForm(false);
      setProjectFormData({ name: '', description: '', startDate: '', endDate: '' });
      loadProjects();
    } catch (error: any) {
      setMessage('エラー: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    setLoading(true);
    setMessage('');

    try {
      await projectsApi.createAssignment(selectedProject.id, assignFormData);
      setMessage('学生を配属しました');
      setShowAssignForm(false);
      setAssignFormData({ studentId: '', role: '', notes: '' });
      loadAssignments(selectedProject.id);
    } catch (error: any) {
      setMessage('エラー: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>プロジェクト管理</h2>
        <button className="primary" onClick={() => setShowProjectForm(!showProjectForm)}>
          {showProjectForm ? 'キャンセル' : '新規プロジェクト'}
        </button>
      </div>

      {message && <div className={message.includes('エラー') ? 'error' : 'success'}>{message}</div>}

      {showProjectForm && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3>新しいプロジェクトを作成</h3>
          <form onSubmit={handleCreateProject}>
            <div style={{ marginBottom: '16px' }}>
              <label>プロジェクト名 *</label>
              <input
                type="text"
                value={projectFormData.name}
                onChange={(e) => setProjectFormData({ ...projectFormData, name: e.target.value })}
                required
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>説明</label>
              <textarea
                value={projectFormData.description}
                onChange={(e) => setProjectFormData({ ...projectFormData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>開始日</label>
                <input
                  type="date"
                  value={projectFormData.startDate}
                  onChange={(e) => setProjectFormData({ ...projectFormData, startDate: e.target.value })}
                />
              </div>
              <div>
                <label>終了日</label>
                <input
                  type="date"
                  value={projectFormData.endDate}
                  onChange={(e) => setProjectFormData({ ...projectFormData, endDate: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" className="primary" disabled={loading}>
              {loading ? '作成中...' : '作成'}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px' }}>
        <div>
          <h3>プロジェクト一覧</h3>
          <div style={{ display: 'grid', gap: '8px' }}>
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className={selectedProject?.id === project.id ? 'primary' : 'secondary'}
                style={{ textAlign: 'left', fontSize: '14px' }}
              >
                {project.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          {selectedProject ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3>{selectedProject.name}</h3>
                <button className="primary" onClick={() => setShowAssignForm(!showAssignForm)}>
                  {showAssignForm ? 'キャンセル' : '学生を配属'}
                </button>
              </div>

              {selectedProject.description && <p style={{ marginBottom: '16px' }}>{selectedProject.description}</p>}

              {showAssignForm && (
                <div className="card" style={{ marginBottom: '24px' }}>
                  <h4>学生を配属</h4>
                  <form onSubmit={handleAssignStudent}>
                    <div style={{ marginBottom: '16px' }}>
                      <label>学生 *</label>
                      <select
                        value={assignFormData.studentId}
                        onChange={(e) => setAssignFormData({ ...assignFormData, studentId: e.target.value })}
                        required
                      >
                        <option value="">選択してください</option>
                        {students.map((student) => (
                          <option key={student.id} value={student.id}>
                            {student.full_name} ({student.student_id})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label>役割</label>
                      <input
                        type="text"
                        value={assignFormData.role}
                        onChange={(e) => setAssignFormData({ ...assignFormData, role: e.target.value })}
                        placeholder="例: リーダー、デザイナー"
                      />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label>メモ</label>
                      <textarea
                        value={assignFormData.notes}
                        onChange={(e) => setAssignFormData({ ...assignFormData, notes: e.target.value })}
                        rows={2}
                      />
                    </div>

                    <button type="submit" className="primary" disabled={loading}>
                      {loading ? '配属中...' : '配属'}
                    </button>
                  </form>
                </div>
              )}

              <h4>配属済み学生</h4>
              <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
                {assignments.length === 0 ? (
                  <p style={{ color: '#666' }}>まだ配属されている学生はいません</p>
                ) : (
                  assignments.map((assignment) => (
                    <div key={assignment.id} className="card">
                      <strong>{assignment.full_name}</strong>
                      <div style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>
                        {assignment.student_id && <div>学生ID: {assignment.student_id}</div>}
                        {assignment.role && <div>役割: {assignment.role}</div>}
                        {assignment.notes && <div>メモ: {assignment.notes}</div>}
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                          配属日: {new Date(assignment.assigned_at).toLocaleDateString('ja-JP')}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <p style={{ color: '#666' }}>左側からプロジェクトを選択してください</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectsManageTab;

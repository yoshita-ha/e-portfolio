import React, { useState, useEffect } from 'react';
import { projectsApi } from '../../utils/api';

const ProjectsTab: React.FC = () => {
  const [assignments, setAssignments] = useState<any[]>([]);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const data = await projectsApi.getMyAssignments();
      setAssignments(data.assignments);
    } catch (error: any) {
      console.error('Failed to load assignments:', error);
    }
  };

  return (
    <div>
      <h2>プロジェクト配属</h2>
      {assignments.length === 0 ? (
        <p>現在配属されているプロジェクトはありません</p>
      ) : (
        <div style={{ display: 'grid', gap: '16px', marginTop: '24px' }}>
          {assignments.map((assignment) => (
            <div key={assignment.id} className="card">
              <h3>{assignment.project_name}</h3>
              {assignment.description && <p>{assignment.description}</p>}
              <div style={{ marginTop: '12px', color: '#666', fontSize: '14px' }}>
                {assignment.role && <div>役割: {assignment.role}</div>}
                {assignment.start_date && <div>開始日: {assignment.start_date}</div>}
                {assignment.end_date && <div>終了日: {assignment.end_date}</div>}
                {assignment.notes && (
                  <div style={{ marginTop: '8px', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                    メモ: {assignment.notes}
                  </div>
                )}
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#999' }}>
                  配属日: {new Date(assignment.assigned_at).toLocaleDateString('ja-JP')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsTab;

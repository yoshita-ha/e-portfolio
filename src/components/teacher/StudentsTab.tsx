import React, { useState, useEffect } from 'react';
import { studentsApi, recordsApi, portfoliosApi } from '../../utils/api';

const StudentsTab: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [view, setView] = useState<'records' | 'portfolios'>('records');

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      loadStudentData(selectedStudent.id);
    }
  }, [selectedStudent, view]);

  const loadStudents = async () => {
    try {
      const data = await studentsApi.getStudents();
      setStudents(data.students);
    } catch (error: any) {
      console.error('Failed to load students:', error);
    }
  };

  const loadStudentData = async (studentId: number) => {
    try {
      if (view === 'records') {
        const data = await recordsApi.getStudentRecords(studentId);
        setRecords(data.records);
      } else {
        const data = await portfoliosApi.getStudentPortfolios(studentId);
        setPortfolios(data.portfolios);
      }
    } catch (error: any) {
      console.error('Failed to load student data:', error);
    }
  };

  return (
    <div>
      <h2>学生一覧</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px', marginTop: '24px' }}>
        <div>
          <h3>学生</h3>
          <div style={{ display: 'grid', gap: '8px' }}>
            {students.map((student) => (
              <button
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className={selectedStudent?.id === student.id ? 'primary' : 'secondary'}
                style={{ textAlign: 'left', fontSize: '14px' }}
              >
                <div>{student.full_name}</div>
                {student.student_id && (
                  <div style={{ fontSize: '12px', opacity: 0.8 }}>{student.student_id}</div>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          {selectedStudent ? (
            <>
              <h3>{selectedStudent.full_name} の情報</h3>
              <div style={{ marginBottom: '16px', color: '#666' }}>
                <div>学生ID: {selectedStudent.student_id || '未設定'}</div>
                <div>メール: {selectedStudent.email}</div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <button
                  className={view === 'records' ? 'primary' : 'secondary'}
                  onClick={() => setView('records')}
                  style={{ marginRight: '8px' }}
                >
                  日々の記録
                </button>
                <button
                  className={view === 'portfolios' ? 'primary' : 'secondary'}
                  onClick={() => setView('portfolios')}
                >
                  ポートフォリオ
                </button>
              </div>

              {view === 'records' ? (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {records.length === 0 ? (
                    <p>記録がありません</p>
                  ) : (
                    records.map((record) => (
                      <div key={record.id} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <strong>{record.date}</strong>
                          <span>
                            出席:{' '}
                            {record.attendance_status === 'present'
                              ? '出席'
                              : record.attendance_status === 'late'
                              ? '遅刻'
                              : record.attendance_status === 'absent'
                              ? '欠席'
                              : '公欠'}
                          </span>
                        </div>
                        {record.activity_note && <p><strong>活動:</strong> {record.activity_note}</p>}
                        {record.mood && <p><strong>気分:</strong> {record.mood}</p>}
                        {record.reflection && <p><strong>振り返り:</strong> {record.reflection}</p>}
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {portfolios.length === 0 ? (
                    <p>ポートフォリオがありません</p>
                  ) : (
                    portfolios.map((portfolio) => (
                      <div key={portfolio.id} className="card">
                        <h4>{portfolio.title}</h4>
                        {portfolio.description && <p>{portfolio.description}</p>}
                        <div style={{ marginTop: '12px', color: '#666', fontSize: '14px' }}>
                          <div>
                            種類:{' '}
                            {portfolio.portfolio_type === 'link'
                              ? '外部リンク'
                              : portfolio.portfolio_type === 'file'
                              ? 'ファイル'
                              : 'テキスト'}
                          </div>
                          {portfolio.external_url && (
                            <div>
                              <a href={portfolio.external_url} target="_blank" rel="noopener noreferrer">
                                {portfolio.external_url}
                              </a>
                            </div>
                          )}
                          {portfolio.tags && <div>タグ: {portfolio.tags}</div>}
                          <div style={{ marginTop: '8px', fontSize: '12px', color: '#999' }}>
                            作成日: {new Date(portfolio.created_at).toLocaleDateString('ja-JP')}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          ) : (
            <p style={{ color: '#666' }}>左側から学生を選択してください</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentsTab;

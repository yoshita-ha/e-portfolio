import React, { useState, useEffect } from 'react';
import { recordsApi } from '../../utils/api';

const DailyRecordTab: React.FC = () => {
  const [records, setRecords] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    attendanceStatus: 'present',
    activityNote: '',
    mood: '',
    reflection: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const data = await recordsApi.getDailyRecords();
      setRecords(data.records);
    } catch (error: any) {
      console.error('Failed to load records:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await recordsApi.createOrUpdateDailyRecord(formData);
      setMessage('記録を保存しました');
      loadRecords();
    } catch (error: any) {
      setMessage('エラー: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>日々の記録</h2>
      {message && <div className={message.includes('エラー') ? 'error' : 'success'}>{message}</div>}

      <form onSubmit={handleSubmit} style={{ marginBottom: '32px' }}>
        <div style={{ marginBottom: '16px' }}>
          <label>日付</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label>出席状況</label>
          <select
            value={formData.attendanceStatus}
            onChange={(e) => setFormData({ ...formData, attendanceStatus: e.target.value })}
          >
            <option value="present">出席</option>
            <option value="late">遅刻</option>
            <option value="absent">欠席</option>
            <option value="excused">公欠</option>
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label>活動内容</label>
          <textarea
            value={formData.activityNote}
            onChange={(e) => setFormData({ ...formData, activityNote: e.target.value })}
            rows={3}
            placeholder="今日の活動内容を記録..."
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label>気分・体調</label>
          <input
            type="text"
            value={formData.mood}
            onChange={(e) => setFormData({ ...formData, mood: e.target.value })}
            placeholder="例: 良好、やや疲れている"
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label>振り返り</label>
          <textarea
            value={formData.reflection}
            onChange={(e) => setFormData({ ...formData, reflection: e.target.value })}
            rows={3}
            placeholder="学んだこと、感じたことを記録..."
          />
        </div>

        <button type="submit" className="primary" disabled={loading}>
          {loading ? '保存中...' : '保存'}
        </button>
      </form>

      <h3>過去の記録</h3>
      {records.length === 0 ? (
        <p>記録がありません</p>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {records.map((record) => (
            <div key={record.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong>{record.date}</strong>
                <span>出席: {
                  record.attendance_status === 'present' ? '出席' :
                  record.attendance_status === 'late' ? '遅刻' :
                  record.attendance_status === 'absent' ? '欠席' : '公欠'
                }</span>
              </div>
              {record.activity_note && <p><strong>活動:</strong> {record.activity_note}</p>}
              {record.mood && <p><strong>気分:</strong> {record.mood}</p>}
              {record.reflection && <p><strong>振り返り:</strong> {record.reflection}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DailyRecordTab;

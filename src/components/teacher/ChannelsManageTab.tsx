import React, { useState, useEffect } from 'react';
import { channelsApi } from '../../utils/api';

const ChannelsManageTab: React.FC = () => {
  const [channels, setChannels] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadChannels();
  }, []);

  const loadChannels = async () => {
    try {
      const data = await channelsApi.getChannels();
      setChannels(data.channels);
    } catch (error: any) {
      console.error('Failed to load channels:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await channelsApi.createChannel(formData);
      setMessage('チャンネルを作成しました');
      setShowForm(false);
      setFormData({ name: '', description: '' });
      loadChannels();
    } catch (error: any) {
      setMessage('エラー: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>チャンネル管理</h2>
        <button className="primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'キャンセル' : '新規作成'}
        </button>
      </div>

      {message && <div className={message.includes('エラー') ? 'error' : 'success'}>{message}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3>新しいチャンネルを作成</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label>チャンネル名 *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>説明</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <button type="submit" className="primary" disabled={loading}>
              {loading ? '作成中...' : '作成'}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: '16px' }}>
        {channels.map((channel) => (
          <div key={channel.id} className="card">
            <h3>{channel.name}</h3>
            {channel.description && <p>{channel.description}</p>}
            <div style={{ marginTop: '12px', color: '#666', fontSize: '14px' }}>
              <div>作成者: {channel.creator_name}</div>
              <div style={{ fontSize: '12px', color: '#999' }}>
                作成日: {new Date(channel.created_at).toLocaleDateString('ja-JP')}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChannelsManageTab;

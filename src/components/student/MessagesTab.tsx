import React, { useState, useEffect } from 'react';
import { messagesApi, studentsApi } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const MessagesTab: React.FC = () => {
  const { user } = useAuth();
  const [view, setView] = useState<'inbox' | 'sent'>('inbox');
  const [messages, setMessages] = useState<any[]>([]);
  const [showCompose, setShowCompose] = useState(false);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    recipientId: '',
    subject: '',
    content: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMessages();
  }, [view]);

  const loadMessages = async () => {
    try {
      const data = view === 'inbox'
        ? await messagesApi.getInbox()
        : await messagesApi.getSent();
      setMessages(data.messages);
    } catch (error: any) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await messagesApi.sendMessage(formData);
      alert('メッセージを送信しました');
      setShowCompose(false);
      setFormData({ recipientId: '', subject: '', content: '' });
      if (view === 'sent') loadMessages();
    } catch (error: any) {
      alert('送信に失敗しました: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (messageId: number) => {
    try {
      await messagesApi.markAsRead(messageId);
      loadMessages();
    } catch (error: any) {
      console.error('Failed to mark as read:', error);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>メッセージ</h2>
        <button className="primary" onClick={() => setShowCompose(!showCompose)}>
          {showCompose ? 'キャンセル' : '新規作成'}
        </button>
      </div>

      {showCompose && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3>教員にメッセージを送信</h3>
          <form onSubmit={handleSendMessage}>
            <div style={{ marginBottom: '16px' }}>
              <label>教員ID *</label>
              <input
                type="number"
                value={formData.recipientId}
                onChange={(e) => setFormData({ ...formData, recipientId: e.target.value })}
                required
                placeholder="教員のユーザーIDを入力"
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>件名</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="件名（任意）"
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>内容 *</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={6}
                required
                placeholder="メッセージ内容を入力..."
              />
            </div>

            <button type="submit" className="primary" disabled={loading}>
              {loading ? '送信中...' : '送信'}
            </button>
          </form>
        </div>
      )}

      <div style={{ marginBottom: '16px' }}>
        <button
          className={view === 'inbox' ? 'primary' : 'secondary'}
          onClick={() => setView('inbox')}
          style={{ marginRight: '8px' }}
        >
          受信箱
        </button>
        <button
          className={view === 'sent' ? 'primary' : 'secondary'}
          onClick={() => setView('sent')}
        >
          送信済み
        </button>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        {messages.map((message) => (
          <div
            key={message.id}
            className="card"
            style={{ background: message.is_read ? 'white' : '#f0f7ff' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <strong>
                {view === 'inbox' ? `送信者: ${message.sender_name}` : `宛先: ${message.recipient_name}`}
              </strong>
              <span style={{ color: '#999', fontSize: '12px' }}>
                {new Date(message.created_at).toLocaleString('ja-JP')}
              </span>
            </div>
            {message.subject && <div style={{ color: '#666', marginBottom: '4px' }}>件名: {message.subject}</div>}
            <p>{message.content}</p>
            {view === 'inbox' && !message.is_read && (
              <button
                onClick={() => handleMarkAsRead(message.id)}
                className="secondary"
                style={{ marginTop: '8px', fontSize: '12px' }}
              >
                既読にする
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MessagesTab;

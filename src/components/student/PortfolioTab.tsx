import React, { useState, useEffect } from 'react';
import { portfoliosApi } from '../../utils/api';

const PortfolioTab: React.FC = () => {
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [portfolioType, setPortfolioType] = useState<'link' | 'text' | 'file'>('link');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    externalUrl: '',
    content: '',
    tags: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadPortfolios();
  }, []);

  const loadPortfolios = async () => {
    try {
      const data = await portfoliosApi.getPortfolios();
      setPortfolios(data.portfolios);
    } catch (error: any) {
      console.error('Failed to load portfolios:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (portfolioType === 'file' && file) {
        const formDataObj = new FormData();
        formDataObj.append('file', file);
        formDataObj.append('title', formData.title);
        formDataObj.append('description', formData.description);
        formDataObj.append('tags', formData.tags);
        await portfoliosApi.uploadPortfolio(formDataObj);
      } else {
        await portfoliosApi.createPortfolio({ ...formData, portfolioType });
      }

      setMessage('ポートフォリオを追加しました');
      setShowForm(false);
      resetForm();
      loadPortfolios();
    } catch (error: any) {
      setMessage('エラー: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', externalUrl: '', content: '', tags: '' });
    setFile(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>ポートフォリオ</h2>
        <button className="primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'キャンセル' : '新規作成'}
        </button>
      </div>

      {message && <div className={message.includes('エラー') ? 'error' : 'success'}>{message}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3>新しい作品を追加</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label>種類</label>
              <select value={portfolioType} onChange={(e) => setPortfolioType(e.target.value as any)}>
                <option value="link">外部リンク</option>
                <option value="text">テキスト</option>
                <option value="file">ファイル</option>
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>タイトル *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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

            {portfolioType === 'link' && (
              <div style={{ marginBottom: '16px' }}>
                <label>URL *</label>
                <input
                  type="url"
                  value={formData.externalUrl}
                  onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value })}
                  required
                  placeholder="https://..."
                />
              </div>
            )}

            {portfolioType === 'text' && (
              <div style={{ marginBottom: '16px' }}>
                <label>内容 *</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={6}
                  required
                />
              </div>
            )}

            {portfolioType === 'file' && (
              <div style={{ marginBottom: '16px' }}>
                <label>ファイル *</label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label>タグ (カンマ区切り)</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="例: プログラミング, Web開発"
              />
            </div>

            <button type="submit" className="primary" disabled={loading}>
              {loading ? '追加中...' : '追加'}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: '16px' }}>
        {portfolios.map((portfolio) => (
          <div key={portfolio.id} className="card">
            <h3>{portfolio.title}</h3>
            {portfolio.description && <p>{portfolio.description}</p>}
            <div style={{ marginTop: '12px', color: '#666', fontSize: '14px' }}>
              <div>種類: {portfolio.portfolio_type === 'link' ? '外部リンク' : portfolio.portfolio_type === 'file' ? 'ファイル' : 'テキスト'}</div>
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
        ))}
      </div>
    </div>
  );
};

export default PortfolioTab;

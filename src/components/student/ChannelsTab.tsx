import React, { useState, useEffect } from 'react';
import { channelsApi } from '../../utils/api';

const ChannelsTab: React.FC = () => {
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<number | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadChannels();
  }, []);

  useEffect(() => {
    if (selectedChannel) {
      loadPosts(selectedChannel);
    }
  }, [selectedChannel]);

  const loadChannels = async () => {
    try {
      const data = await channelsApi.getChannels();
      setChannels(data.channels);
      if (data.channels.length > 0 && !selectedChannel) {
        setSelectedChannel(data.channels[0].id);
      }
    } catch (error: any) {
      console.error('Failed to load channels:', error);
    }
  };

  const loadPosts = async (channelId: number) => {
    try {
      const data = await channelsApi.getPosts(channelId);
      setPosts(data.posts);
    } catch (error: any) {
      console.error('Failed to load posts:', error);
    }
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChannel || !newPost.trim()) return;

    setLoading(true);
    try {
      await channelsApi.createPost(selectedChannel, newPost);
      setNewPost('');
      loadPosts(selectedChannel);
    } catch (error: any) {
      alert('投稿に失敗しました: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>授業チャンネル</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '24px', marginTop: '24px' }}>
        <div>
          <h3>チャンネル一覧</h3>
          <div style={{ display: 'grid', gap: '8px' }}>
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setSelectedChannel(channel.id)}
                className={selectedChannel === channel.id ? 'primary' : 'secondary'}
                style={{ textAlign: 'left' }}
              >
                {channel.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          {selectedChannel && (
            <>
              <h3>{channels.find((c) => c.id === selectedChannel)?.name}</h3>
              <p style={{ color: '#666', marginBottom: '16px' }}>
                {channels.find((c) => c.id === selectedChannel)?.description}
              </p>

              <form onSubmit={handleSubmitPost} style={{ marginBottom: '24px' }}>
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  rows={3}
                  placeholder="投稿内容を入力..."
                  required
                />
                <button type="submit" className="primary" disabled={loading} style={{ marginTop: '8px' }}>
                  {loading ? '投稿中...' : '投稿'}
                </button>
              </form>

              <div style={{ display: 'grid', gap: '12px' }}>
                {posts.map((post) => (
                  <div key={post.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong>{post.full_name}</strong>
                      <span style={{ color: '#999', fontSize: '12px' }}>
                        {new Date(post.created_at).toLocaleString('ja-JP')}
                      </span>
                    </div>
                    <p>{post.content}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChannelsTab;

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DailyRecordTab from '../components/student/DailyRecordTab';
import PortfolioTab from '../components/student/PortfolioTab';
import ChannelsTab from '../components/student/ChannelsTab';
import ProjectsTab from '../components/student/ProjectsTab';
import MessagesTab from '../components/student/MessagesTab';
import './Dashboard.css';

const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('daily');

  const tabs = [
    { id: 'daily', label: '日々の記録' },
    { id: 'portfolio', label: 'ポートフォリオ' },
    { id: 'channels', label: '授業チャンネル' },
    { id: 'projects', label: 'プロジェクト配属' },
    { id: 'messages', label: 'メッセージ' },
  ];

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>eポートフォリオシステム</h1>
        <div className="user-info">
          <span>{user?.fullName} ({user?.role === 'student' ? '学生' : '教員'})</span>
          <button onClick={logout} className="secondary">ログアウト</button>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={activeTab === tab.id ? 'active' : ''}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="tab-content">
          {activeTab === 'daily' && <DailyRecordTab />}
          {activeTab === 'portfolio' && <PortfolioTab />}
          {activeTab === 'channels' && <ChannelsTab />}
          {activeTab === 'projects' && <ProjectsTab />}
          {activeTab === 'messages' && <MessagesTab />}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

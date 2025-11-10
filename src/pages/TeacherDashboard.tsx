import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import StudentsTab from '../components/teacher/StudentsTab';
import ChannelsManageTab from '../components/teacher/ChannelsManageTab';
import ProjectsManageTab from '../components/teacher/ProjectsManageTab';
import MessagesTab from '../components/student/MessagesTab';
import './Dashboard.css';

const TeacherDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('students');

  const tabs = [
    { id: 'students', label: '学生一覧' },
    { id: 'channels', label: 'チャンネル管理' },
    { id: 'projects', label: 'プロジェクト管理' },
    { id: 'messages', label: 'メッセージ' },
  ];

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>eポートフォリオシステム - 教員用</h1>
        <div className="user-info">
          <span>{user?.fullName} (教員)</span>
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
          {activeTab === 'students' && <StudentsTab />}
          {activeTab === 'channels' && <ChannelsManageTab />}
          {activeTab === 'projects' && <ProjectsManageTab />}
          {activeTab === 'messages' && <MessagesTab />}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;

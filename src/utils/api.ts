const API_BASE_URL = '/api';

interface ApiOptions extends RequestInit {
  requiresAuth?: boolean;
}

async function fetchApi(endpoint: string, options: ApiOptions = {}) {
  const { requiresAuth = true, ...fetchOptions } = options;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  if (requiresAuth) {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'リクエストに失敗しました');
  }

  return data;
}

// 認証関連
export const authApi = {
  login: (username: string, password: string) =>
    fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
      requiresAuth: false,
    }),

  register: (userData: any) =>
    fetchApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
      requiresAuth: false,
    }),
};

// 日々の記録
export const recordsApi = {
  getDailyRecords: (params?: { startDate?: string; endDate?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return fetchApi(`/records/daily${query ? `?${query}` : ''}`);
  },

  createOrUpdateDailyRecord: (data: any) =>
    fetchApi('/records/daily', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getStudentRecords: (studentId: number, params?: any) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/records/daily/${studentId}${query ? `?${query}` : ''}`);
  },
};

// チャンネル
export const channelsApi = {
  getChannels: () => fetchApi('/channels'),
  createChannel: (data: any) => fetchApi('/channels', { method: 'POST', body: JSON.stringify(data) }),
  getPosts: (channelId: number) => fetchApi(`/channels/${channelId}/posts`),
  createPost: (channelId: number, content: string) =>
    fetchApi(`/channels/${channelId}/posts`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};

// プロジェクト
export const projectsApi = {
  getProjects: () => fetchApi('/projects'),
  createProject: (data: any) => fetchApi('/projects', { method: 'POST', body: JSON.stringify(data) }),
  getAssignments: (projectId: number) => fetchApi(`/projects/${projectId}/assignments`),
  createAssignment: (projectId: number, data: any) =>
    fetchApi(`/projects/${projectId}/assignments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getMyAssignments: () => fetchApi('/projects/my-assignments'),
};

// ポートフォリオ
export const portfoliosApi = {
  getPortfolios: () => fetchApi('/portfolios'),
  getStudentPortfolios: (studentId: number) => fetchApi(`/portfolios/student/${studentId}`),
  createPortfolio: (data: any) =>
    fetchApi('/portfolios', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  uploadPortfolio: async (formData: FormData) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/portfolios/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error);
    }
    return data;
  },
  updatePortfolio: (id: number, data: any) =>
    fetchApi(`/portfolios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deletePortfolio: (id: number) => fetchApi(`/portfolios/${id}`, { method: 'DELETE' }),
};

// メッセージ
export const messagesApi = {
  getInbox: () => fetchApi('/messages/inbox'),
  getSent: () => fetchApi('/messages/sent'),
  sendMessage: (data: any) =>
    fetchApi('/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  markAsRead: (id: number) => fetchApi(`/messages/${id}/read`, { method: 'PATCH' }),
  getUnreadCount: () => fetchApi('/messages/unread-count'),
};

// 学生（教員用）
export const studentsApi = {
  getStudents: () => fetchApi('/students'),
  getStudent: (studentId: number) => fetchApi(`/students/${studentId}`),
};

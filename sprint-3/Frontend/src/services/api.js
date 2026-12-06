const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('skill_swap_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada permintaan server.');
  }
  return data;
}

export const authAPI = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
};

export const skillsAPI = {
  listMaster: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/skills${query ? `?${query}` : ''}`);
  },
  getMySkills: () => request('/skills/my'),
  addMySkill: (payload) =>
    request('/skills/my', { method: 'POST', body: JSON.stringify(payload) }),
  updateMySkill: (id, payload) =>
    request(`/skills/my/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMySkill: (id) =>
    request(`/skills/my/${id}`, { method: 'DELETE' }),
};

export const matchesAPI = {
  getRecommendations: () => request('/matches/recommendations'),
  explore: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/matches/explore${query ? `?${query}` : ''}`);
  },
  getPartnerDetail: (userId) => request(`/matches/users/${userId}`),
};

export const swapsAPI = {
  list: () => request('/swaps'),
  create: (payload) =>
    request('/swaps', { method: 'POST', body: JSON.stringify(payload) }),
  respond: (id, action) =>
    request(`/swaps/${id}/respond`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    }),
  cancel: (id) => request(`/swaps/${id}/cancel`, { method: 'PATCH' }),
  complete: (id) => request(`/swaps/${id}/complete`, { method: 'PATCH' }),
};

export const reviewsAPI = {
  create: (payload) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  getMyReviews: () => request('/reviews/my'),
  getUserReviews: (userId) => request(`/reviews/user/${userId}`),
};

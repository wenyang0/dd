
const API_BASE = 'http://43.134.68.151:5005/api';

/**
 * 极简、健壮的数据转换器
 */
const safeMapCouplet = (c: any): any => {
  if (!c) return null;
  return {
    id: (c.id || '').toString(),
    author: c.creator || '佚名',
    firstLine: c.first_line || '',
    createdAt: c.created_at || '',
    totalViews: c.views || 0,
    responses: Array.isArray(c.responses) ? c.responses.map((r: any) => ({
      id: (r.id || '').toString(),
      author: r.responder || '雅士',
      secondLine: r.second_line || '',
      score: r.ai_score || 0,
      aiComment: r.ai_feedback || '',
      createdAt: r.created_at || '',
      votes: 0
    })) : []
  };
};

export const api = {
  // 1. 用户注册
  async register(username: string, password: string) {
    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `注册失败: ${res.status}`);
    return data;
  },

  // 2. 用户登录
  async login(username: string, password: string) {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `登录失败: ${res.status}`);
    return data;
  },

  // 3. 查看所有对联
  async getCouplets() {
    // 公开列表不带 credentials 减少 CORS 预检失败风险
    const res = await fetch(`${API_BASE}/couplets`);
    if (!res.ok) throw new Error(`获取对联列表失败 (${res.status})`);
    const data = await res.json();
    return (data.couplets || []).map(safeMapCouplet).filter(Boolean);
  },

  // 4. 发布对联
  async createCouplet(firstLine: string) {
    const res = await fetch(`${API_BASE}/couplets/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ first_line: firstLine }),
      credentials: 'include'
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '发布失败');
    return data;
  },

  // 5. 对下联
  async respondCouplet(coupletId: string, secondLine: string) {
    const res = await fetch(`${API_BASE}/couplets/${coupletId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ second_line: secondLine }),
      credentials: 'include'
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '应对失败');
    return data;
  },

  // 6. 我的对联
  async getMyCouplets() {
    const res = await fetch(`${API_BASE}/my/couplets`, {
      credentials: 'include'
    });
    if (!res.ok) throw new Error(`获取个人作品失败 (${res.status})`);
    const data = await res.json();
    return (data.couplets || []).map(safeMapCouplet).filter(Boolean);
  },

  // 7. 我的成就
  async getMyAchievements() {
    const res = await fetch(`${API_BASE}/my/achievements`, {
      credentials: 'include'
    });
    if (!res.ok) throw new Error(`获取成就失败 (${res.status})`);
    return await res.json();
  },

  // 8. 排行榜
  async getRankings() {
    const res = await fetch(`${API_BASE}/couplets/rankings`);
    if (!res.ok) throw new Error(`获取排行榜失败 (${res.status})`);
    const data = await res.json();
    return (data.couplets || []).map(safeMapCouplet).filter(Boolean);
  },

  // 9. 删除对联
  async deleteCouplet(coupletId: string) {
    const res = await fetch(`${API_BASE}/couplets/${coupletId}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '删除失败');
    return data;
  },

  async logout() {
    await fetch(`${API_BASE}/logout`, { 
      method: 'POST',
      credentials: 'include'
    }).catch(() => {});
  }
};


export interface CoupletResponse {
  id: string;
  author: string;
  secondLine: string;
  score: number;
  votes: number;
  createdAt: string;
  aiComment?: string;
}

export interface Couplet {
  id: string;
  author: string;
  firstLine: string;
  // Added description to match constants.tsx
  description?: string;
  responses: CoupletResponse[];
  createdAt: string;
  totalViews: number;
}

export interface UserStats {
  level: number;
  exp: number;
  totalCreated: number;
  totalReplied: number;
  totalScore: number;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export enum TabType {
  HOME = 'HOME',
  MINE = 'MINE',
  ACHIEVEMENT = 'ACHIEVEMENT'
}

// 后端 API 返回的原始结构定义
export interface ApiCouplet {
  id: number;
  first_line: string;
  creator: string;
  created_at: string;
  responses?: Array<{
    id: number;
    responder: string;
    second_line: string;
    ai_score: number;
    ai_feedback: string;
    created_at: string;
  }>;
}

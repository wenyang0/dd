
import React from 'react';
import { Couplet, Badge } from './types';

export const INITIAL_COUPLETS: Couplet[] = [
  {
    id: '1',
    author: '苏东坡',
    firstLine: '明月几时有',
    description: '中秋佳节，对酒当歌。',
    responses: [
      // Fix: Convert Date.now() number to string
      { id: 'r1', author: '辛弃疾', secondLine: '青山何处无', score: 95, votes: 120, createdAt: Date.now().toString() },
      // Fix: Convert Date.now() number to string
      { id: 'r2', author: '李清照', secondLine: '清风此夜多', score: 88, votes: 45, createdAt: Date.now().toString() }
    ],
    // Fix: Convert timestamp calculation result to string
    createdAt: (Date.now() - 86400000).toString(),
    totalViews: 1250
  },
  {
    id: '2',
    author: '李白',
    firstLine: '黄河之水天上来',
    description: '气势磅礴之作。',
    responses: [
      // Fix: Convert Date.now() number to string
      { id: 'r3', author: '杜甫', secondLine: '泰山之巅云外浮', score: 92, votes: 88, createdAt: Date.now().toString() }
    ],
    // Fix: Convert timestamp calculation result to string
    createdAt: (Date.now() - 172800000).toString(),
    totalViews: 890
  }
];

export const INITIAL_BADGES: Badge[] = [
  { id: 'b1', name: '初试啼声', icon: '🖋️', description: '发布第一个上联', unlocked: true },
  { id: 'b2', name: '妙笔生花', icon: '🌸', description: '获得10次高分下联', unlocked: false },
  { id: 'b3', name: '一代联圣', icon: '👑', description: '总分达到1000分', unlocked: false },
  { id: 'b4', name: '出口成章', icon: '📚', description: '累计参与50个对子', unlocked: false }
];

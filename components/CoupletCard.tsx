
import React from 'react';
import { Couplet } from '../types';

interface CoupletCardProps {
  couplet: Couplet;
  onClick: (id: string) => void;
}

export const CoupletCard: React.FC<CoupletCardProps> = ({ couplet, onClick }) => {
  // 仅从 80 分及以上的应对中筛选最佳
  const validResponses = couplet.responses.filter(r => r.score >= 80);
  const bestResponse = validResponses.length > 0 
    ? validResponses.reduce((prev, curr) => (prev.score > curr.score ? prev : curr))
    : null;

  return (
    <div 
      onClick={() => onClick(couplet.id)}
      className="bg-white p-6 rounded-3xl shadow-sm border border-orange-100 mb-4 active:scale-[0.98] hover:animate-paper-rustle transition-all cursor-pointer relative overflow-hidden group"
    >
      <div className="absolute right-0 top-0 bg-red-800 text-white text-[9px] px-3 py-1 rounded-bl-2xl font-serif uppercase tracking-widest shadow-sm z-10">
        {couplet.author} 发布
      </div>
      
      <div className="flex flex-col items-center py-6">
        <h3 className="text-2xl font-calligraphy text-stone-800 tracking-[0.2em] mb-6 leading-relaxed">
          {couplet.firstLine}
        </h3>
        
        <div className="w-12 h-0.5 bg-stone-100 mb-6 rounded-full group-hover:bg-red-100 transition-colors"></div>
        
        {bestResponse ? (
          <div className="text-center">
            <p className="text-xl font-calligraphy text-red-800 tracking-[0.2em] leading-relaxed">
              {bestResponse.secondLine}
            </p>
            <div className="flex items-center justify-center mt-3 text-[10px] text-stone-400 font-serif tracking-widest uppercase">
              <span className="mr-3">最佳佳作: {bestResponse.author}</span>
              <span className="bg-red-50 text-red-800 px-2 py-0.5 rounded-full font-bold">才情 {bestResponse.score}</span>
            </div>
          </div>
        ) : (
          <p className="text-stone-300 text-xs italic font-serif tracking-widest">虚位以待 佳句难求</p>
        )}
      </div>

      <div className="flex justify-between items-center mt-2 pt-4 border-t border-stone-50 text-[9px] text-stone-400 font-serif tracking-[0.1em] uppercase">
        <span className="flex items-center">
          <div className="w-1.5 h-1.5 rounded-full bg-red-700/20 mr-2 group-hover:bg-red-700 transition-colors"></div>
          已有 {couplet.responses.length} 人对出
        </span>
        <span>阅读 {couplet.totalViews}</span>
      </div>
    </div>
  );
};
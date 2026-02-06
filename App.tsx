
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { TabType, Couplet, UserStats, Badge, CoupletResponse } from './types';
import { INITIAL_BADGES } from './constants';
import { CoupletCard } from './components/CoupletCard';
import { api } from './services/api';
import { 
  Home, 
  PenTool, 
  Trophy, 
  PlusCircle, 
  ChevronLeft, 
  Send,
  Star,
  Sparkles,
  MessageSquareQuote,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  TrendingUp,
  AlertCircle,
  LogOut,
  LogIn,
  RefreshCw,
  WifiOff,
  Trash2,
  Trophy as TrophyIcon,
  Search,
  AlertTriangle,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>(TabType.HOME);
  const [viewMode, setViewMode] = useState<'all' | 'rank'>('all');
  const [couplets, setCouplets] = useState<Couplet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCoupletId, setSelectedCoupletId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newFirstLine, setNewFirstLine] = useState('');
  const [newResponse, setNewResponse] = useState('');
  
  // 身份验证状态
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // AI 评价状态
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    score: number;
    comment: string;
    level: string;
    secondLine: string;
  } | null>(null);

  const [userStats, setUserStats] = useState<UserStats>({
    level: 1,
    exp: 0,
    totalCreated: 0,
    totalReplied: 0,
    totalScore: 0,
    badges: INITIAL_BADGES
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  // 初始化加载
  useEffect(() => {
    loadData();
  }, [viewMode]);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let data;
      if (viewMode === 'all') {
        data = await api.getCouplets();
      } else {
        data = await api.getRankings();
      }
      setCouplets(data);
    } catch (err: any) {
      console.error("加载数据失败:", err);
      // 精准检测 Mixed Content (由于安全原因，fetch 报错通常不带具体信息，需结合当前 protocol 判断)
      if (window.location.protocol === 'https:') {
        setError("MIXED_CONTENT");
      } else {
        setError(err.message || "未能连接到墨香服务器，请检查网络状况。");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setIsLoggedIn(false);
    setUsername('');
    loadData();
  };

  const loadMyData = async () => {
    if (!isLoggedIn) return;
    try {
      const stats = await api.getMyAchievements();
      setUserStats(prev => ({
        ...prev,
        totalCreated: stats.total_created || 0,
        totalReplied: stats.total_replied || 0,
        totalScore: stats.total_score || 0,
        level: Math.floor((stats.total_score || 0) / 100) + 1
      }));
    } catch (err) {
      console.error("加载成就失败", err);
    }
  };

  const handleAuth = async () => {
    if (!username || !password) return;
    setIsAuthLoading(true);
    try {
      if (authMode === 'login') {
        await api.login(username, password);
      } else {
        await api.register(username, password);
      }
      setIsLoggedIn(true);
      setShowAuth(false);
      loadMyData();
      loadData();
      setPassword('');
    } catch (err: any) {
      alert(err.message || '操作失败');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleCreateCouplet = async () => {
    if (!newFirstLine.trim()) return;
    try {
      await api.createCouplet(newFirstLine);
      setNewFirstLine('');
      setIsCreating(false);
      loadData();
      loadMyData();
    } catch (err: any) {
      alert(err.message || "发布失败");
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm("确定要删除此对联吗？")) return;
    try {
      await api.deleteCouplet(id);
      loadData();
      loadMyData();
    } catch (err: any) {
      alert(err.message || "删除失败");
    }
  };

  const handleSubmitResponse = async () => {
    if (!selectedCoupletId || !newResponse.trim() || isEvaluating) return;
    setIsEvaluating(true);
    try {
      const res = await api.respondCouplet(selectedCoupletId, newResponse);
      setEvaluationResult({
        score: res.response.ai_score,
        comment: res.response.ai_feedback,
        level: res.response.ai_score >= 90 ? "神来之笔" : res.response.ai_score >= 80 ? "佳作" : "中品",
        secondLine: newResponse
      });
      setNewResponse('');
      loadData();
      loadMyData();
    } catch (err: any) {
      alert(err.message || "应对失败");
    } finally {
      setIsEvaluating(false);
    }
  };

  const selectedCouplet = useMemo(() => 
    couplets.find(c => c.id === selectedCoupletId),
    [couplets, selectedCoupletId]
  );

  const sortedResponses = useMemo(() => {
    if (!selectedCouplet) return [];
    return [...selectedCouplet.responses]
      .sort((a, b) => b.score - a.score);
  }, [selectedCouplet]);

  const renderError = () => {
    if (error === "MIXED_CONTENT") {
      return (
        <div className="flex flex-col items-center justify-center py-10 px-6 text-center animate-in fade-in">
          <div className="bg-amber-50 p-8 rounded-[3rem] border-2 border-amber-100 shadow-inner mb-8">
            <ShieldAlert className="w-16 h-16 text-amber-600 mb-6 mx-auto animate-pulse" />
            <h2 className="text-2xl font-calligraphy text-amber-900 mb-4 tracking-wider">安全策略限制</h2>
            <div className="text-left space-y-4 font-serif text-sm text-stone-600 leading-relaxed">
              <p>检测到您正在使用 <b>HTTPS</b> 访问，但墨香服务器目前运行在 <b>HTTP</b> 协议上。</p>
              <div className="bg-white p-4 rounded-2xl border border-amber-200">
                <p className="font-bold text-amber-800 mb-2">如何修复？</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>点击浏览器地址栏左侧的 <b>锁头图标</b></li>
                  <li>找到 <b>“网站设置”</b> 或 <b>“不安全内容”</b></li>
                  <li>将其改为 <b>“允许”</b> 并刷新页面</li>
                </ol>
              </div>
            </div>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-stone-900 text-white py-5 rounded-[2rem] flex items-center justify-center gap-3 font-serif shadow-xl hover:bg-stone-800 active:scale-95 transition-all"
          >
            <RefreshCw size={18} /> 我已设置，立即重载
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-8 animate-in fade-in">
        <div className="relative">
          <WifiOff className="w-16 h-16 text-stone-200" />
          <AlertTriangle className="w-6 h-6 text-red-800 absolute -bottom-1 -right-1" />
        </div>
        <div className="space-y-3">
          <p className="text-stone-800 font-calligraphy text-xl tracking-widest px-10 leading-relaxed">墨香不传，加载失败</p>
          <p className="text-stone-400 text-xs font-serif italic max-w-[240px] mx-auto leading-relaxed">{error}</p>
        </div>
        <button 
          onClick={loadData} 
          className="bg-red-800 text-white px-12 py-4 rounded-full flex items-center gap-3 font-serif text-sm shadow-xl active:scale-90 transition-all"
        >
          <RefreshCw size={16} /> 寻觅数据
        </button>
      </div>
    );
  };

  const renderHome = () => (
    <div className="p-4 pb-24 animate-in fade-in h-full flex flex-col">
      <div className="flex justify-between items-center mb-6 px-2 flex-none">
        <div>
          <h1 className="text-4xl font-calligraphy text-stone-900 flex items-center">
            墨香对韵 <Sparkles className="ml-2 text-red-700 animate-pulse" size={20} />
          </h1>
          <p className="text-[10px] text-stone-400 mt-1 tracking-[0.4em] font-serif uppercase">Classic Rhyme & Wisdom</p>
        </div>
        <div className="flex gap-3">
          {!isLoggedIn ? (
            <button onClick={() => setShowAuth(true)} className="p-3 rounded-full bg-stone-100 text-stone-500 shadow-inner">
              <LogIn size={20} />
            </button>
          ) : (
            <button onClick={handleLogout} className="p-3 rounded-full bg-stone-100 text-red-800 shadow-inner">
              <LogOut size={20} />
            </button>
          )}
          <button onClick={() => setIsCreating(true)} className="bg-red-800 text-white p-4 rounded-full shadow-xl active:scale-90 transition-all border-2 border-white/50">
            <PlusCircle size={24} />
          </button>
        </div>
      </div>

      <div className="flex bg-stone-100/50 p-1 rounded-2xl mb-6 mx-2 flex-none border border-stone-200/50">
        <button 
          onClick={() => setViewMode('all')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-serif transition-all ${viewMode === 'all' ? 'bg-white shadow-sm text-red-800 font-bold' : 'text-stone-400'}`}
        >
          <Search size={14} /> 对子集市
        </button>
        <button 
          onClick={() => setViewMode('rank')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-serif transition-all ${viewMode === 'rank' ? 'bg-white shadow-sm text-red-800 font-bold' : 'text-stone-400'}`}
        >
          <TrophyIcon size={14} /> 翰墨风云
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <RefreshCw className="w-10 h-10 text-red-800 animate-spin" />
            <p className="text-stone-400 font-serif tracking-widest animate-pulse">正在推敲墨香数据...</p>
          </div>
        ) : error ? (
          renderError()
        ) : couplets.length > 0 ? (
          <div className="space-y-4 pb-4">
            {couplets.map(couplet => (
              <CoupletCard key={couplet.id} couplet={couplet} onClick={setSelectedCoupletId} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 opacity-20">
            <BookOpen size={64} className="mb-4 text-stone-400" />
            <p className="font-calligraphy text-xl tracking-[0.2em]">此时无声胜有声</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-full bg-paper flex flex-col relative overflow-hidden">
      {/* 认证弹窗 */}
      {showAuth && (
        <div className="fixed inset-0 z-[500] bg-stone-900/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl border-t-8 border-red-900">
            <h2 className="text-3xl font-calligraphy text-center mb-8 tracking-widest">墨香通行证</h2>
            <div className="space-y-6">
              <input 
                type="text" placeholder="雅名 (用户名)" value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full p-5 bg-stone-50 rounded-2xl outline-none focus:ring-2 ring-red-100 font-serif"
              />
              <input 
                type="password" placeholder="暗号 (密码)" value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full p-5 bg-stone-50 rounded-2xl outline-none focus:ring-2 ring-red-100 font-serif"
              />
              <button 
                onClick={handleAuth} disabled={isAuthLoading}
                className="w-full bg-red-900 text-white py-5 rounded-2xl font-bold text-xl tracking-widest shadow-lg flex items-center justify-center"
              >
                {isAuthLoading ? <RefreshCw className="animate-spin" /> : (authMode === 'login' ? '启 程' : '注 册')}
              </button>
              <p className="text-center text-xs text-stone-400 font-serif">
                {authMode === 'login' ? '初次光临？' : '已有雅号？'} 
                <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="text-red-800 underline ml-2">切换</button>
              </p>
              <button onClick={() => setShowAuth(false)} className="w-full text-stone-300 text-sm mt-4">暂不登录</button>
            </div>
          </div>
        </div>
      )}

      {/* AI 审稿中 */}
      {isEvaluating && (
        <div className="fixed inset-0 z-[300] bg-stone-900/95 backdrop-blur-2xl flex flex-col items-center justify-center text-white animate-in fade-in duration-500">
          <RefreshCw size={40} className="text-amber-500 animate-spin mb-6" />
          <h2 className="text-4xl font-calligraphy mb-6 tracking-[0.4em] text-amber-100">正在推敲格律...</h2>
        </div>
      )}

      {/* 结果显示 */}
      {evaluationResult && (
        <div className="fixed inset-0 z-[310] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-[#fcfaf2] w-full max-w-sm rounded-[3rem] overflow-hidden shadow-2xl animate-in slide-in-from-bottom border-[8px] border-double border-red-900/20">
            <div className="bg-red-950 text-amber-100 py-6 text-center border-b-4 border-amber-800/50">
              <h3 className="font-calligraphy text-3xl tracking-[0.6em]">雅 鉴 封 卷</h3>
            </div>
            <div className="p-10 text-center flex flex-col items-center">
              <p className="text-3xl font-calligraphy text-stone-900 mb-8 border-y-2 border-stone-200 py-4 w-full leading-relaxed">{evaluationResult.secondLine}</p>
              <div className="flex items-center justify-center gap-12 mb-8">
                <div>
                  <div className="text-5xl font-calligraphy text-red-800">{evaluationResult.score}</div>
                  <div className="text-[10px] text-stone-400 mt-2 font-serif uppercase tracking-widest">才情</div>
                </div>
                <div className="w-px h-12 bg-stone-200 rotate-12"></div>
                <div>
                  <div className="text-2xl font-calligraphy text-stone-800">{evaluationResult.level}</div>
                  <div className="text-[10px] text-stone-400 mt-2 font-serif uppercase tracking-widest">境界</div>
                </div>
              </div>
              <div className="bg-amber-100/30 p-6 rounded-2xl mb-8">
                <p className="text-stone-700 text-sm font-serif italic">“{evaluationResult.comment}”</p>
              </div>
              <button onClick={() => setEvaluationResult(null)} className="w-full bg-red-900 text-amber-50 py-5 rounded-[2rem] font-bold shadow-xl active:scale-95 transition-all">
                谢师指点
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 详情页 */}
      {selectedCouplet && (
        <div className="fixed inset-0 z-[100] bg-[#fdfbf7] flex flex-col animate-in slide-in-from-bottom duration-300">
          <header className="flex-none bg-white border-b border-stone-100 p-5 flex items-center justify-between shadow-sm">
            <button onClick={() => setSelectedCoupletId(null)} className="text-stone-500 p-2"><ChevronLeft size={28} /></button>
            <span className="font-calligraphy text-xl tracking-[0.3em]">对韵茶叙</span>
            <div className="w-10"></div>
          </header>
          
          <div className="flex-1 overflow-y-auto px-5 py-8">
            <div className="max-w-md mx-auto">
              <div className="bg-white p-12 rounded-[3rem] flex flex-col items-center mb-12 border border-orange-100 shadow-xl relative">
                <span className="text-[10px] font-serif text-stone-300 mb-6 tracking-[0.6em] uppercase">— 悬赏上联 —</span>
                <h1 className="text-4xl font-calligraphy text-stone-900 tracking-[0.2em] text-center leading-relaxed">
                  {selectedCouplet.firstLine}
                </h1>
                <div className="mt-8 text-[10px] text-stone-400 font-serif">出题人：{selectedCouplet.author}</div>
              </div>

              <div className="space-y-6 pb-20">
                <h2 className="text-[11px] font-bold text-stone-400 flex items-center tracking-[0.4em] uppercase px-2 mb-4">
                  <TrendingUp size={14} className="mr-2 text-red-800" /> 众妙应对
                </h2>
                {sortedResponses.length > 0 ? (
                  sortedResponses.map((res, idx) => (
                    <div key={res.id} className="bg-white rounded-3xl p-6 shadow-sm border border-stone-50 relative overflow-hidden">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-bold text-stone-300 uppercase tracking-widest">{res.author}</span>
                        <div className="text-red-800 bg-red-50 px-3 py-1 rounded-full text-xs font-bold shadow-sm">才情 {res.score}</div>
                      </div>
                      <p className="text-2xl font-calligraphy text-stone-800 mb-4 tracking-widest leading-relaxed">{res.secondLine}</p>
                      {res.aiComment && <div className="text-xs text-stone-400 font-serif italic bg-stone-50/50 p-4 rounded-xl leading-relaxed">“{res.aiComment}”</div>}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 opacity-10">
                    <BookOpen size={48} className="mx-auto mb-4" />
                    <p className="font-calligraphy text-lg">暂无应对</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex-none p-6 bg-white border-t border-stone-100 safe-bottom shadow-2xl">
            <div className="max-w-md mx-auto flex gap-4">
              <input 
                type="text" value={newResponse} onChange={(e) => setNewResponse(e.target.value)}
                placeholder={isLoggedIn ? "在此应对下联..." : "请先登录雅号..."}
                disabled={!isLoggedIn}
                className="flex-1 bg-stone-50 border-2 border-stone-100 rounded-2xl px-6 py-4 outline-none font-calligraphy text-xl focus:border-red-100 transition-all shadow-inner"
              />
              <button 
                onClick={handleSubmitResponse} disabled={!newResponse.trim() || isEvaluating}
                className="bg-red-900 text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 disabled:bg-stone-200 transition-all"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 创建对联 */}
      {isCreating && (
        <div className="fixed inset-0 z-[200] bg-stone-900/80 backdrop-blur-sm flex items-end animate-in fade-in">
          <div className="bg-white w-full rounded-t-[4rem] p-10 pb-16 max-w-md mx-auto animate-in slide-in-from-bottom border-t-8 border-red-900 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-calligraphy text-stone-800 tracking-[0.4em]">挥毫出题</h2>
              <button onClick={() => setIsCreating(false)} className="text-stone-300 p-2"><ChevronLeft className="rotate-90" /></button>
            </div>
            <textarea 
              autoFocus value={newFirstLine} onChange={(e) => setNewFirstLine(e.target.value)}
              className="w-full h-40 p-8 bg-stone-50 rounded-3xl outline-none font-calligraphy text-3xl text-center resize-none mb-10 border-2 border-stone-100 shadow-inner leading-relaxed"
              placeholder="请输入您的上联..."
            />
            <button 
              onClick={handleCreateCouplet} disabled={!newFirstLine.trim()}
              className="w-full bg-stone-900 text-white py-6 rounded-3xl font-bold shadow-xl disabled:bg-stone-200 text-xl tracking-[0.4em] font-calligraphy active:scale-95 transition-all"
            >
              公之于众
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto w-full max-w-md mx-auto h-full">
        {activeTab === TabType.HOME && renderHome()}
        {activeTab === TabType.MINE && (
          <div className="p-4 pb-24 animate-in slide-in-from-right flex flex-col h-full">
            <h1 className="text-3xl font-calligraphy text-gray-900 mb-8 tracking-widest px-2">吾之翰墨</h1>
            <div className="flex-1 overflow-y-auto pr-1">
              {couplets.filter(c => c.author === username).length > 0 ? (
                <div className="space-y-4">
                  {couplets.filter(c => c.author === username).map(c => (
                    <div key={c.id} className="relative group">
                      <CoupletCard couplet={c} onClick={setSelectedCoupletId} />
                      <button 
                        onClick={(e) => handleDelete(e, c.id)}
                        className="absolute top-4 right-4 bg-white/90 p-3 rounded-full text-red-800 shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50"
                        title="删除对联"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-32 opacity-20 text-center">
                   <PenTool size={80} className="mx-auto mb-6 text-stone-400" />
                   <p className="font-calligraphy text-xl tracking-widest text-stone-600">笔墨未动</p>
                </div>
              )}
            </div>
          </div>
        )}
        {activeTab === TabType.ACHIEVEMENT && (
          <div className="p-4 pb-24 animate-in slide-in-from-right h-full overflow-y-auto">
            <h1 className="text-3xl font-calligraphy text-gray-900 mb-6 tracking-widest px-2">翰墨荣耀</h1>
            <div className="relative overflow-hidden bg-stone-900 rounded-[3rem] p-8 text-white shadow-2xl mb-10 border-b-[6px] border-red-800">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              <div className="relative z-10">
                <div className="flex items-center mb-8">
                  <div className="w-20 h-20 rounded-full border-2 border-amber-500/50 flex items-center justify-center text-4xl font-calligraphy text-amber-500 bg-stone-800 shadow-inner">
                    {userStats.level}
                  </div>
                  <div className="ml-6">
                    <h2 className="text-3xl font-calligraphy text-amber-100 tracking-wider">{isLoggedIn ? username : '雅客'}</h2>
                    <p className="text-[10px] text-white/30 tracking-[0.2em] mt-1 uppercase">{isLoggedIn ? '九品·雅士' : '登录以解锁品阶'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-0 border-t border-white/10 pt-6">
                  <div className="text-center"><div className="text-xl font-calligraphy text-amber-500">{userStats.totalScore}</div><div className="text-[8px] opacity-30 mt-1 uppercase tracking-widest">才情</div></div>
                  <div className="text-center border-x border-white/10"><div className="text-xl font-calligraphy text-amber-500">{userStats.totalReplied}</div><div className="text-[8px] opacity-30 mt-1 uppercase tracking-widest">应对</div></div>
                  <div className="text-center"><div className="text-xl font-calligraphy text-amber-500">{userStats.totalCreated}</div><div className="text-[8px] opacity-30 mt-1 uppercase tracking-widest">出题</div></div>
                </div>
              </div>
            </div>
            
            <h2 className="text-[10px] font-bold text-stone-400 mb-6 flex items-center tracking-[0.5em] uppercase px-2">
              <ShieldCheck size={14} className="mr-2 text-red-800" /> 朱砂印记 · 勋章
            </h2>
            <div className="grid grid-cols-3 gap-4 px-2">
              {userStats.badges.map(badge => (
                <div key={badge.id} className="flex flex-col items-center p-5 rounded-[2.5rem] border-2 bg-stone-50 border-stone-100 opacity-20 grayscale transition-all">
                  <div className="text-4xl mb-4">{badge.icon}</div>
                  <span className="text-[10px] font-calligraphy text-center text-stone-300">{badge.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <nav className="flex-none bg-white border-t border-stone-100 px-12 py-6 flex justify-between items-center z-40 w-full max-w-md mx-auto safe-bottom rounded-t-[3rem] shadow-xl bottom-nav-blur">
        <button onClick={() => setActiveTab(TabType.HOME)} className={`flex flex-col items-center transition-all ${activeTab === TabType.HOME ? 'text-red-900 scale-125' : 'text-stone-300'}`}>
          <Home size={24} />
          <span className="text-[10px] mt-2 font-bold uppercase font-serif tracking-widest">集市</span>
        </button>
        <button onClick={() => setActiveTab(TabType.MINE)} className={`flex flex-col items-center transition-all ${activeTab === TabType.MINE ? 'text-red-900 scale-125' : 'text-stone-300'}`}>
          <PenTool size={24} />
          <span className="text-[10px] mt-2 font-bold uppercase font-serif tracking-widest">吾作</span>
        </button>
        <button onClick={() => setActiveTab(TabType.ACHIEVEMENT)} className={`flex flex-col items-center transition-all ${activeTab === TabType.ACHIEVEMENT ? 'text-red-900 scale-125' : 'text-stone-300'}`}>
          <Trophy size={24} />
          <span className="text-[10px] mt-2 font-bold uppercase font-serif tracking-widest">荣耀</span>
        </button>
      </nav>
    </div>
  );
};

export default App;

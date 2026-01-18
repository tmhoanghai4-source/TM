
import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, Plus, Trash2, Cpu, TrendingUp, Calculator, BrainCircuit, Globe, Zap, Languages, Check, ChevronDown, Sparkles, Rocket } from 'lucide-react';
import { Message } from './types';
import { getGeminiStreamingResponse } from './services/gemini';
import MarkdownRenderer from './components/MarkdownRenderer';

type LanguageCode = 'en' | 'vi' | 'jp' | 'fr' | 'cn';
type ModelType = 'pro' | 'flash';

const LANGUAGES: { code: LanguageCode; name: string; label: string }[] = [
  { code: 'en', name: 'English', label: 'English' },
  { code: 'vi', name: 'Tiếng Việt', label: 'Vietnamese' },
  { code: 'jp', name: '日本語', label: 'Japanese' },
  { code: 'fr', name: 'Français', label: 'French' },
  { code: 'cn', name: '中文', label: 'Chinese' },
];

const TRANSLATIONS: Record<LanguageCode, any> = {
  en: {
    reset: "Reset Interface",
    boosters: "Intelligence Boosters",
    math: "Advanced Quant",
    code: "System Architecture",
    trading: "Market Dynamics",
    brain: "Deep Learning",
    protocols: "Core Protocols",
    polyglot: "Universal Polyglot",
    memory: "Flush Memory",
    welcomeTitle: "THEMASTER",
    welcomeDesc: "Universal Intelligence Terminal. Select a module to overclock specific cognitive sectors or ask anything.",
    placeholder: "Command input...",
    developedBy: "Developed by TheMaster",
    activeBoost: "Boost Active",
    enhanced: "Enhanced Processing",
    universal: "Universal Mode",
    modelPro: "Pro Mode",
    modelFlash: "Flash Mode",
    proDesc: "Deep reasoning, high complexity",
    flashDesc: "High speed, efficient responses",
    langSelect: "Select Language"
  },
  vi: {
    reset: "Thiết lập lại",
    boosters: "Bộ tăng cường trí tuệ",
    math: "Định lượng nâng cao",
    code: "Kiến trúc hệ thống",
    trading: "Động lực thị trường",
    brain: "Học sâu (Deep Learning)",
    protocols: "Giao thức lõi",
    polyglot: "Đa ngôn ngữ toàn cầu",
    memory: "Xóa bộ nhớ",
    welcomeTitle: "THEMASTER",
    welcomeDesc: "Cổng giao tiếp trí tuệ toàn năng. Chọn một mô-đun để ép xung các lĩnh vực nhận thức hoặc đặt câu hỏi bất kỳ.",
    placeholder: "Nhập lệnh...",
    developedBy: "Phát triển bởi TheMaster",
    activeBoost: "Đã kích hoạt tăng cường",
    enhanced: "Xử lý nâng cao",
    universal: "Chế độ Toàn năng",
    modelPro: "Chế độ Pro",
    modelFlash: "Chế độ Flash",
    proDesc: "Tư duy sâu, giải thích chi tiết",
    flashDesc: "Tốc độ cao, phản hồi nhanh",
    langSelect: "Chọn ngôn ngữ"
  },
  jp: {
    reset: "インターフェースのリセット",
    boosters: "知能ブースター",
    math: "高度な数理",
    code: "システム設計",
    trading: "市場力学",
    brain: "ディープラーニング",
    protocols: "コアプロトコル",
    polyglot: "ユニバーサル多言語",
    memory: "メモリフラッシュ",
    welcomeTitle: "THEMASTER",
    welcomeDesc: "ユニバーサル知能ターミナル。特定の認知セクターをオーバークロックするか、何でも質問してください。",
    placeholder: "コマンド入力...",
    developedBy: "TheMasterによって開発されました",
    activeBoost: "ブースト有効",
    enhanced: "高度な処理中",
    universal: "ユニバーサルモード",
    modelPro: "Proモード",
    modelFlash: "Flashモード",
    proDesc: "深い推論、複雑な解決",
    flashDesc: "高速、効率的な応答",
    langSelect: "言語を選択"
  },
  fr: {
    reset: "Réinitialiser",
    boosters: "Boosters d'Intelligence",
    math: "Quant Avancé",
    code: "Architecture Système",
    trading: "Dynamique du Marché",
    brain: "Apprentissage Profond",
    protocols: "Protocoles de Base",
    polyglot: "Polyglotte Universel",
    memory: "Vider la mémoire",
    welcomeTitle: "THEMASTER",
    welcomeDesc: "Terminal d'Intelligence Universelle. Sélectionnez un module pour booster vos capacités.",
    placeholder: "Entrer commande...",
    developedBy: "Développé par TheMaster",
    activeBoost: "Boost Activé",
    enhanced: "Traitement Amélioré",
    universal: "Mode Universel",
    modelPro: "Mode Pro",
    modelFlash: "Mode Flash",
    proDesc: "Raisonnement profond, complexe",
    flashDesc: "Haute vitesse, réponses rapides",
    langSelect: "Choisir la langue"
  },
  cn: {
    reset: "重置界面",
    boosters: "智能增强器",
    math: "高级量化",
    code: "系统架构",
    trading: "市场动态",
    brain: "深度学习",
    protocols: "核心协议",
    polyglot: "通用多语言",
    memory: "清除内存",
    welcomeTitle: "THEMASTER",
    welcomeDesc: "通用智能终端。选择模块以增强特定认知领域。",
    placeholder: "输入命令...",
    developedBy: "由 TheMaster 开发",
    activeBoost: "增强已激活",
    enhanced: "增强处理中",
    universal: "通用模式",
    modelPro: "Pro 模式",
    modelFlash: "Flash 模式",
    proDesc: "深度推理，复杂逻辑",
    flashDesc: "高速，快速响应",
    langSelect: "选择语言"
  }
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [typedText, setTypedText] = useState('');
  const [isIntroFinished, setIsIntroFinished] = useState(false);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [lang, setLang] = useState<LanguageCode>('en'); // Default to English as requested
  const [modelType, setModelType] = useState<ModelType>('pro');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = TRANSLATIONS[lang];
  const fullIntroText = "THEMASTER";

  useEffect(() => {
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < fullIntroText.length) {
        setTypedText(fullIntroText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
        setTimeout(() => {
          setIsIntroFinished(true);
          setTimeout(() => setShowIntro(false), 800);
        }, 1000);
      }
    }, 150);
    return () => clearInterval(typingInterval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const assistantMsgId = (Date.now() + 1).toString();
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
    
    setMessages(prev => [...prev, assistantMsg]);

    try {
      const history = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));
      let fullContent = '';
      
      await getGeminiStreamingResponse(history, activeModule, modelType, (chunk) => {
        fullContent += chunk;
        setMessages(prev => 
          prev.map(m => m.id === assistantMsgId ? { ...m, content: fullContent } : m)
        );
      });
    } catch (error: any) {
      setMessages(prev => 
        prev.map(m => m.id === assistantMsgId ? { ...m, content: lang === 'vi' ? "Liên kết nơ-ron bị gián đoạn. Đang khởi tạo lại..." : "Neural link interrupted. Re-initializing..." } : m)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const toggleModule = (module: string) => {
    setActiveModule(prev => prev === module ? null : module);
  };

  if (showIntro) {
    return (
      <div className={`fixed inset-0 bg-[#0b0e14] flex flex-col items-center justify-center z-50 transition-opacity duration-1000 ${isIntroFinished ? 'opacity-0' : 'opacity-100'}`}>
        <div className="relative">
          <div className="text-6xl md:text-8xl font-black neon-text tracking-[0.2em] mb-4 code-font">
            {typedText}
            <span className="animate-pulse">|</span>
          </div>
          {/* TM logo removed from intro as requested */}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0b0e14] text-slate-200 animate-in fade-in duration-1000 overflow-hidden">
      {/* Sidebar */}
      <div className="hidden md:flex w-72 flex-col bg-[#010409] border-r border-slate-800">
        <div className="p-4 flex flex-col gap-2 relative">
          <button 
            onClick={() => { setMessages([]); setActiveModule(null); }}
            className="w-full flex items-center gap-3 px-3 py-2 border border-slate-700 rounded-lg hover:bg-slate-800 transition-all text-sm font-medium hover:border-blue-500/50"
          >
            <Plus size={16} />
            {t.reset}
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 no-scrollbar">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] px-3 mb-4 mt-2">{t.boosters}</div>
          <div className="space-y-1">
            {[
              { id: 'math', icon: Calculator, label: t.math },
              { id: 'code', icon: Cpu, label: t.code },
              { id: 'trading', icon: TrendingUp, label: t.trading },
              { id: 'brain', icon: BrainCircuit, label: t.brain },
            ].map((mod) => (
              <button
                key={mod.id}
                onClick={() => toggleModule(mod.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-lg cursor-pointer transition-all border ${
                  activeModule === mod.id 
                  ? 'bg-blue-600/20 text-blue-300 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                  : 'text-slate-400 border-transparent hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <mod.icon size={16} className={activeModule === mod.id ? 'text-blue-400' : 'text-slate-500'} />
                  {mod.label}
                </div>
                {activeModule === mod.id && (
                  <Zap size={12} className="text-yellow-400 animate-pulse fill-yellow-400" />
                )}
              </button>
            ))}
          </div>

          <div className="mt-8 px-3">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">{t.protocols}</div>
            <div className="flex items-center gap-3 text-sm text-slate-500 px-1">
              <Globe size={14} />
              <span>{t.polyglot}</span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 bg-[#010409]">
          <div 
            onClick={() => setMessages([])}
            className="flex items-center gap-3 px-2 py-2 text-sm text-slate-500 hover:text-white transition-colors cursor-pointer mb-2"
          >
            <Trash2 size={16} />
            <span>{t.memory}</span>
          </div>
          <div className="text-[10px] text-center text-slate-600 font-bold uppercase tracking-widest py-2 border-t border-slate-800/50">
            {t.developedBy}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-b from-[#0b0e14] to-[#010409]">
        {/* Header */}
        <header className="h-14 border-b border-slate-800 flex items-center justify-between px-6 bg-[#0b0e14]/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center font-bold text-xs text-white shadow-lg shadow-blue-500/20">TM</div>
            <span className="text-lg font-bold neon-text tracking-wider ml-1 uppercase">TheMaster</span>
          </div>
          <div className="flex items-center gap-3">
            {activeModule && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">{t.activeBoost}</span>
              </div>
            )}
            <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center cursor-pointer hover:border-slate-500 transition-colors">
              <User size={14} className="text-slate-400" />
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto">
              <div className="text-6xl font-black neon-text mb-8 opacity-20 select-none">TM</div>
              <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight neon-text uppercase">{t.welcomeTitle}</h1>
              <p className="text-slate-400 text-lg mb-10 leading-relaxed max-w-md mx-auto">
                {t.welcomeDesc}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                {[
                  lang === 'vi' ? "Tính chuỗi Fibonacci bằng Python" : "Calculate Fibonacci sequence in Python",
                  lang === 'vi' ? "Giải hệ phương trình bậc nhất 3 ẩn" : "Solve a system of 3 linear equations",
                  lang === 'vi' ? "Phân tích xu hướng thị trường BTC" : "Analyze BTC market trends",
                  lang === 'vi' ? "Giải thích về lỗ đen vũ trụ" : "Explain black holes in space"
                ].map((hint, i) => (
                  <button 
                    key={i}
                    onClick={() => setInput(hint)}
                    className="p-4 text-left border border-slate-800 rounded-xl hover:bg-slate-800/40 hover:border-blue-500/30 transition-all group active:scale-95"
                  >
                    <div className="text-sm text-slate-300 group-hover:text-blue-300 transition-colors font-medium">{hint}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full py-10 px-4 space-y-12">
              {messages.map((message) => (
                <div key={message.id} className="flex gap-4 md:gap-8 items-start group">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-1 transition-all ${
                    message.role === 'assistant' 
                    ? 'bg-blue-600 shadow-xl shadow-blue-500/30 border border-blue-400/30' 
                    : 'bg-slate-800 border border-slate-700'
                  }`}>
                    {message.role === 'assistant' ? <Bot size={22} className="text-white" /> : <User size={22} className="text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-2">
                      {message.role === 'assistant' ? (lang === 'vi' ? 'Trí tuệ TheMaster' : 'TheMaster Intelligence') : (lang === 'vi' ? 'Người dùng' : 'User Terminal')}
                      <span className="h-px flex-1 bg-slate-800/50"></span>
                    </div>
                    <div className="text-slate-200 leading-relaxed text-[16px]">
                      {message.role === 'assistant' ? (
                        <MarkdownRenderer content={message.content} />
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4 md:gap-8 items-start animate-pulse">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/50 flex items-center justify-center shrink-0 mt-1">
                    <Bot size={22} className="text-white/50" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="h-2 w-24 bg-slate-800 rounded"></div>
                    <div className="h-4 w-full bg-slate-800 rounded"></div>
                    <div className="h-4 w-3/4 bg-slate-800 rounded"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="p-4 md:p-8 pt-0">
          <div className="max-w-4xl mx-auto relative group">
            <div className="relative flex flex-col w-full bg-[#161b22]/80 backdrop-blur-xl border border-slate-700 rounded-2xl p-2 focus-within:border-blue-500/50 transition-all shadow-2xl">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={activeModule ? `${t.enhanced}...` : t.placeholder}
                className="w-full bg-transparent border-none focus:ring-0 text-slate-100 placeholder:text-slate-600 resize-none max-h-48 p-4 scroll-m-2 no-scrollbar text-lg"
                style={{ minHeight: '56px' }}
              />
              <div className="flex flex-wrap justify-between items-center px-3 py-2 border-t border-slate-800/50 mt-1 gap-2">
                <div className="flex gap-2 items-center flex-wrap">
                  {/* Model Toggle Switch */}
                  <div className="flex bg-[#0d1117] p-1 rounded-xl border border-slate-800 items-center">
                    <button 
                      onClick={() => setModelType('pro')}
                      className={`flex items-center gap-2 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all ${modelType === 'pro' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                      title={t.proDesc}
                    >
                      <Sparkles size={12} />
                      Pro
                    </button>
                    <button 
                      onClick={() => setModelType('flash')}
                      className={`flex items-center gap-2 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all ${modelType === 'flash' ? 'bg-slate-700 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                      title={t.flashDesc}
                    >
                      <Rocket size={12} />
                      Flash
                    </button>
                  </div>

                  {/* Language Selector Dropdown - Click to show options */}
                  <div className="relative">
                    <button 
                      onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                      className={`flex items-center gap-2 px-3 py-1.5 bg-[#0d1117] border border-slate-800 rounded-xl transition-all text-[10px] font-bold uppercase tracking-widest ${isLangMenuOpen ? 'border-blue-500 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <Languages size={12} />
                      {LANGUAGES.find(l => l.code === lang)?.name}
                      <ChevronDown size={10} className={`transition-transform duration-200 ${isLangMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isLangMenuOpen && (
                      <div className="absolute bottom-full left-0 mb-2 w-36 bg-[#0d1117] border border-slate-700 rounded-lg shadow-2xl z-50 py-1 animate-in slide-in-from-bottom-2 duration-100">
                        {LANGUAGES.map((l) => (
                          <button
                            key={l.code}
                            onClick={() => { setLang(l.code); setIsLangMenuOpen(false); }}
                            className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-300 hover:bg-blue-600/10 hover:text-blue-400 transition-colors"
                          >
                            {l.name}
                            {lang === l.code && <Check size={10} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {activeModule && (
                    <div className="flex items-center gap-2 text-[10px] text-blue-400 font-bold uppercase tracking-widest px-2">
                      <Zap size={10} className="fill-blue-400 animate-pulse" />
                      {activeModule.toUpperCase()} BOOST
                    </div>
                  )}
                </div>

                <button
                  disabled={!input.trim() || isLoading}
                  onClick={handleSend}
                  className={`p-2 rounded-xl transition-all ${
                    input.trim() && !isLoading 
                    ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20' 
                    : 'text-slate-600 bg-slate-800 cursor-not-allowed'
                  }`}
                >
                  <Send size={20} className={isLoading ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;

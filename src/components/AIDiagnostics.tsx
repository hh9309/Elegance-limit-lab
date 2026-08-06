import React, { useState, useEffect } from 'react';
import { MathText } from './MathView';
import {
  Bot,
  Sparkles,
  Send,
  RefreshCw,
  AlertCircle,
  Settings,
  Key,
  Eye,
  EyeOff,
  Check,
  X,
  ShieldCheck,
  Cpu,
} from 'lucide-react';

type ModelType = 'gemini-3-flash' | 'deepseek-v4-pro';

export const AIDiagnostics: React.FC = () => {
  const [functionExpr, setFunctionExpr] = useState<string>('f(x) = x * sin(1/x)');
  const [pointX, setPointX] = useState<string>('0');
  const [limitValue, setLimitValue] = useState<string>('0');
  const [limitType, setLimitType] = useState<string>('函数极限 (夹逼定理 / 振荡衰减)');
  const [additionalNotes, setAdditionalNotes] = useState<string>('');

  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Model & Key Configuration State
  const [apiKey, setApiKey] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<ModelType>('gemini-3-flash');
  const [showModelModal, setShowModelModal] = useState<boolean>(false);

  // Interactive AI Chat / QA Window State
  interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        '你好！我是你的微积分 AI 答疑导师。你可以随时向我提问关于函数极限、$\\varepsilon-\\delta$ 严密语言、奇异点分析、敛散性判别或微积分几何物理图像的任何数学疑问，或者对上述诊断报告发起追问！',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // Modal Temp Form State
  const [tempApiKey, setTempApiKey] = useState<string>('');
  const [tempModel, setTempModel] = useState<ModelType>('gemini-3-flash');
  const [showKeyPassword, setShowKeyPassword] = useState<boolean>(false);

  // Load key & model from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('calculus_llm_api_key');
    const savedModel = localStorage.getItem('calculus_llm_model') as ModelType;
    if (savedKey) setApiKey(savedKey);
    if (savedModel && (savedModel === 'gemini-3-flash' || savedModel === 'deepseek-v4-pro')) {
      setSelectedModel(savedModel);
    }
  }, []);

  const openSettingsModal = () => {
    setTempApiKey(apiKey);
    setTempModel(selectedModel);
    setShowModelModal(true);
  };

  const handleConfirmModel = () => {
    setApiKey(tempApiKey.trim());
    setSelectedModel(tempModel);
    localStorage.setItem('calculus_llm_api_key', tempApiKey.trim());
    localStorage.setItem('calculus_llm_model', tempModel);
    setShowModelModal(false);
    if (tempApiKey.trim()) {
      setErrorMsg(null);
    }
  };

  // Preset quick diagnosis targets
  const presets = [
    {
      name: '振荡衰减可去点',
      expr: 'f(x) = x * sin(1/x)',
      x0: '0',
      val: '0',
      type: '函数极限 (夹逼定理)',
      notes: 'x=0 处无意义，受 -|x| <= f(x) <= |x| 夹逼，极限是否为 0？',
    },
    {
      name: '发散振荡奇异点',
      expr: 'f(x) = sin(1/x)',
      x0: '0',
      val: '不存在',
      type: '震荡间断点',
      notes: '在 x=0 附近无限震荡，左右极限是否存在？',
    },
    {
      name: '跳跃间断奇异点',
      expr: 'f(x) = (exp(1/x) - 1) / (exp(1/x) + 1)',
      x0: '0',
      val: '左右极限不等',
      type: '跳跃间断点',
      notes: 'x->0- 时 exp(1/x)->0，x->0+ 时 exp(1/x)->+infty，左右极限分别为 -1 和 +1。',
    },
    {
      name: '1^∞ 型第二重要极限',
      expr: 'f(x) = (1 + x)^(1/x)',
      x0: '0',
      val: 'e ≈ 2.71828',
      type: '未定式极限',
      notes: '1^无穷型未定式，如何转化为对数指数形式计算？',
    },
  ];

  const handleSelectPreset = (p: typeof presets[0]) => {
    setFunctionExpr(p.expr);
    setPointX(p.x0);
    setLimitValue(p.val);
    setLimitType(p.type);
    setAdditionalNotes(p.notes);
  };

  const runAiDiagnosis = async () => {
    // Mandate API Key check before calling
    if (!apiKey || !apiKey.trim()) {
      setErrorMsg('未检测到 API-Key！所有大模型调用必须先在设置中手工输入 API-Key 后才能调用。');
      openSettingsModal();
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const promptText = `你是一位顶尖的微积分与数学分析专家。请对以下函数/数列在指定点的极限、敛散性及奇异点（间断点）进行严密的数学分析与直观物理解释：

【目标对象】: ${functionExpr || 'f(x) = sin(x)/x'}
【逼近目标/极限点】: x -> ${pointX ?? '0'}
【计算极限参考值】: ${limitValue ?? '未知'}
【极限类型】: ${limitType || '函数极限'}
${additionalNotes ? `【补充背景】: ${additionalNotes}` : ''}

请提供结构化的分析诊断报告（使用 Markdown 格式，适当引入 LaTeX 公式，如 $\\varepsilon-\\delta$ 或 $\\lim_{x \\to x_0} f(x)$），包含以下五个维度：

1. **奇异点/间断点分类诊断**：
   - 在该点的连续性状态（连续、可去间断、跳跃间断、无穷间断、振荡间断）
   - 左右极限 $\\lim_{x \\to x_0^-} f(x)$ 与 $\\lim_{x \\to x_0^+} f(x)$ 的具体表现及是否相等
2. **几何直观与物理图像**：
   - 用生动形象的比喻解释“以直代曲”或“无限逼近”在此处的几何表现
   - 图像在该点附近的局部拓扑特征
3. **严密数学验证 ($\\\\varepsilon-\\\\delta$ 或 $\\\\varepsilon-N$)**：
   - 给出对于给定的 $\\\\varepsilon > 0$，对应的 $\\\\delta(\\\\varepsilon)$ 或 $N(\\\\varepsilon)$ 显式关系式推导或估算思想
4. **常用解法与避坑指南**：
   - 破解该极限的核心工具（如洛必达法则、等价无穷小替换、泰勒展开、夹逼定理等）
   - 初学者极易犯错的坑（如盲目洛必达、忽略左右极限不相等、等价无穷小滥用于加减法等）
5. **前沿/工程拓展应用**：
   - 该极限/函数在信号处理、工程逼近、物理建模或分形几何中的应用

请保持语气专业严谨、切中要害、兼具启发性与教学美感。`;

    try {
      if (selectedModel === 'gemini-3-flash') {
        // Direct browser call for Gemini API (supports GitHub Pages & Netlify static hosting)
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
            }),
          }
        );

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error?.message || 'Gemini API 请求失败，请检查 API-Key 是否正确。');
        }

        const outputText =
          data.candidates?.[0]?.content?.parts?.[0]?.text || '未获取到分析结果。';
        setAiReport(outputText);
      } else {
        // DeepSeek V4 Pro client-side call
        const response = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: '你是一位顶尖的微积分与数学分析专家。' },
              { role: 'user', content: promptText },
            ],
            temperature: 0.3,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data.error?.message ||
              'DeepSeek API 请求失败，请确认 API-Key 正确性及网络可达性。'
          );
        }

        const outputText = data.choices?.[0]?.message?.content || '未获取到分析结果。';
        setAiReport(outputText);
      }
    } catch (err: any) {
      console.error('AI diagnosis error:', err);
      // Fallback: Try fullstack backend proxy if present and client fetch fails due to CORS
      try {
        const backendRes = await fetch('/api/ai/diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            functionExpr,
            pointX,
            limitValue,
            limitType,
            additionalNotes,
            customApiKey: apiKey,
            selectedModel,
          }),
        });
        if (backendRes.ok) {
          const bData = await backendRes.json();
          if (bData.result) {
            setAiReport(bData.result);
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        // ignore fallback errors
      }

      setErrorMsg(
        err.message || '大模型调用失败，请检查您的 API-Key 输入及网络连接。'
      );
    } finally {
      setLoading(false);
    }
  };

  // Chat QA Message Submission Handler
  const handleSendChatMessage = async (textToSend?: string) => {
    const messageText = textToSend || chatInput;
    if (!messageText || !messageText.trim()) return;

    if (!apiKey || !apiKey.trim()) {
      setErrorMsg('未检测到 API-Key！请先在右上角【设置大模型】中输入 API-Key 才能与 AI 导师对话。');
      openSettingsModal();
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setChatInput('');
    setChatLoading(true);

    // Build context history for LLM
    const historyContext = chatMessages
      .slice(-6)
      .map((m) => `${m.role === 'user' ? '提问' : '回答'}: ${m.content}`)
      .join('\n');

    const chatPrompt = `你是一位精通高等数学与微积分教学的 AI 专家导师。请简明扼要、逻辑严密、深入浅出地解答用户的数学疑问。若涉及数学公式，请务必使用 standard LaTeX 格式（如 $f(x)$ 或 $$\\lim_{{x \\to 0}} \\frac{{\\sin x}}{{x}} = 1$$）：

【上下文环境】
目标函数: ${functionExpr || '未指定'}
逼近点: x -> ${pointX || '0'}
历史问答记录:
${historyContext}

【用户当前提问】:
${messageText.trim()}

请给出现代化、易懂且有数学严密度的回答：`;

    try {
      let replyText = '';
      if (selectedModel === 'gemini-3-flash') {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: chatPrompt }] }],
            }),
          }
        );

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error?.message || 'Gemini API 请求失败，请检查 API Key。');
        }
        replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || '未能生成有效回复。';
      } else {
        const response = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: '你是一位精通高等数学与微积分教学的 AI 专家导师。' },
              { role: 'user', content: chatPrompt },
            ],
            temperature: 0.3,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error?.message || 'DeepSeek API 请求失败，请确认 API Key。');
        }
        replyText = data.choices?.[0]?.message?.content || '未能生成有效回复。';
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error('Chat error:', err);
      // Fallback: try server proxy
      try {
        const backendRes = await fetch('/api/ai/diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            functionExpr,
            pointX,
            additionalNotes: messageText.trim(),
            customApiKey: apiKey,
            selectedModel,
          }),
        });
        if (backendRes.ok) {
          const bData = await backendRes.json();
          if (bData.result) {
            setChatMessages((prev) => [
              ...prev,
              {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                content: bData.result,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]);
            setChatLoading(false);
            return;
          }
        }
      } catch (e) {
        // ignore fallback
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ 对话失败: ${err.message || '网络连接异常或 API Key 不正确，请点击右上角重新配置 API-Key。'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-200/80 text-stone-800 border border-stone-300/80 rounded-full text-xs font-semibold mb-1.5">
              <Bot className="w-3.5 h-3.5 text-amber-700" />
              <span>模块 6 · AI 敛散与奇异诊断引擎</span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 tracking-tight">
              AI 专家实时分析奇异点、间断破裂与极限几何物理解释
            </h2>
          </div>
        </div>

        {/* Quick Presets Slices */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectPreset(p)}
              className="p-3 bg-stone-100/80 hover:bg-stone-200/70 border border-stone-200/90 rounded-xl text-left transition-all cursor-pointer"
            >
              <div className="text-[11px] font-bold text-amber-900">
                <MathText text={p.name} />
              </div>
              <div className="text-xs font-mono font-semibold text-stone-800 mt-0.5 truncate">
                {p.expr}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Input Parameters & Run Button */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Form (1 column) */}
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
          <h3 className="font-bold text-stone-900 text-sm border-b border-stone-200/80 pb-2">
            诊断目标参数配置
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-stone-800 block mb-1">
                <MathText text="目标函数/数列表达式 $f(x)$ 或 $a_n$:" />
              </label>
              <input
                type="text"
                value={functionExpr}
                onChange={(e) => setFunctionExpr(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-lg border border-stone-300/80 font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-stone-800 block mb-1">
                  <MathText text="逼近点 $x_0$:" />
                </label>
                <input
                  type="text"
                  value={pointX}
                  onChange={(e) => setPointX(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-lg border border-stone-300/80 font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-800 block mb-1">
                  <MathText text="预估极限 $L$:" />
                </label>
                <input
                  type="text"
                  value={limitValue}
                  onChange={(e) => setLimitValue(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-lg border border-stone-300/80 font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-stone-800 block mb-1">补充背景与疑难要点:</label>
              <textarea
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                rows={3}
                placeholder="例如：需分析左右极限不相等的原因及几何物理意义..."
                className="w-full px-3 py-2 bg-white rounded-lg border border-stone-300/80 font-sans text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 resize-none"
              />
            </div>

            <button
              onClick={runAiDiagnosis}
              disabled={loading}
              className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-stone-100 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
              ) : (
                <Send className="w-4 h-4 text-amber-400" />
              )}
              <span>{loading ? 'AI 诊断推理生成中...' : '生成 AI 奇异点与敛散诊断报告'}</span>
            </button>
          </div>
        </div>

        {/* AI Report Result Display (2 columns) */}
        <div className="lg:col-span-2 bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
            <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-800" />
              AI 专家诊断结论
            </h3>

            {/* Gear Settings Button & Active Model Indicator */}
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100/90 text-amber-900 border border-amber-300/80 rounded-lg text-xs font-mono font-semibold">
                <Cpu className="w-3.5 h-3.5 text-amber-800" />
                {selectedModel === 'gemini-3-flash' ? 'gemini 3 flash' : 'deepseek-v4-pro'}
              </span>

              <button
                onClick={openSettingsModal}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-2xs border border-stone-800"
                title="设置大模型与 API-Key"
              >
                <Settings className="w-3.5 h-3.5 text-amber-400" />
                <span>设置大模型</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 bg-amber-50/90 border border-amber-300/80 text-amber-950 rounded-xl text-xs flex items-center justify-between gap-2 font-sans">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button
                onClick={openSettingsModal}
                className="px-2.5 py-1 bg-amber-800 hover:bg-amber-900 text-white rounded text-[11px] font-bold shrink-0 cursor-pointer"
              >
                立即配置 API-Key
              </button>
            </div>
          )}

          {!aiReport && !loading && !errorMsg && (
            <div className="p-12 text-center text-stone-500 text-xs space-y-2">
              <Bot className="w-10 h-10 mx-auto text-stone-400" />
              <p>请配置 API-Key 后，点击左侧【生成 AI 奇异点与敛散诊断报告】获取深度数学解析...</p>
            </div>
          )}

          {loading && (
            <div className="p-12 text-center space-y-3">
              <RefreshCw className="w-8 h-8 mx-auto text-amber-800 animate-spin" />
              <p className="text-xs text-stone-700 font-semibold font-sans">
                <MathText
                  text={`AI 大模型 (${
                    selectedModel === 'gemini-3-flash' ? 'gemini 3 flash' : 'deepseek-v4-pro'
                  }) 正在演算该奇异点在 $\\varepsilon-\\delta$ 框架下的收敛机制与拓扑结构...`}
                />
              </p>
            </div>
          )}

          {aiReport && !loading && (
            <div className="prose prose-sm max-w-none text-stone-900 text-xs leading-relaxed space-y-3 overflow-x-auto p-4 bg-white rounded-xl border border-stone-300/80 font-sans">
              <MathText text={aiReport} />
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================
         AI 大模型实时微积分答疑对话窗口 (Interactive AI Chat / QA Session)
         ======================================================================== */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
        {/* Chat Window Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-stone-900 text-amber-400 rounded-xl shadow-2xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                <span>AI 导师大模型实时微积分问答窗口</span>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-md text-[10px] font-mono font-bold">
                  ● Live QA Session
                </span>
              </h3>
              <p className="text-xs text-stone-600 font-sans">
                除自动生成深度诊断报告外，您可以随时在此向大模型提出具体的数学疑问或追问。
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() =>
                setChatMessages([
                  {
                    id: 'welcome-reset',
                    role: 'assistant',
                    content: '对话记录已清空。您可以随时重新提出您关心的微积分问题！',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                ])
              }
              className="px-2.5 py-1.5 bg-stone-200/80 hover:bg-stone-300/80 text-stone-700 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 font-sans"
              title="清空对话记录"
            >
              <RefreshCw className="w-3.5 h-3.5 text-stone-600" />
              <span>清空记录</span>
            </button>

            <button
              onClick={openSettingsModal}
              className="px-2.5 py-1.5 bg-amber-900 hover:bg-amber-950 text-stone-100 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 shadow-2xs font-sans"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>切换/配置 Key</span>
            </button>
          </div>
        </div>

        {/* Quick Question Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-stone-500 font-semibold text-[11px] font-sans">快捷提问气泡:</span>
          {[
            '如何用 $\\varepsilon-\\delta$ 证明 $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$？',
            '什么时候绝对不能滥用洛必达法则？',
            '怎么用直观物理视角理解震荡间断点？',
            '请详细推导当前函数的泰勒展开式。',
          ].map((qChip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendChatMessage(qChip)}
              disabled={chatLoading}
              className="px-2.5 py-1 bg-white hover:bg-amber-50 text-stone-800 border border-stone-300/80 rounded-full text-[11px] transition-all cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <MathText text={qChip} />
            </button>
          ))}
        </div>

        {/* Chat Messages Log Area */}
        <div className="p-4 bg-stone-900 rounded-xl border border-stone-800 min-h-[220px] max-h-[380px] overflow-y-auto space-y-3 font-sans text-xs">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold font-mono ${
                  msg.role === 'user'
                    ? 'bg-amber-600 text-white'
                    : 'bg-stone-800 text-amber-400 border border-stone-700'
                }`}
              >
                {msg.role === 'user' ? 'YOU' : <Bot className="w-4 h-4 text-amber-400" />}
              </div>

              {/* Message Content Bubble */}
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 space-y-1 ${
                  msg.role === 'user'
                    ? 'bg-amber-900/90 text-amber-50 border border-amber-800/80 rounded-tr-none'
                    : 'bg-stone-800/90 text-stone-100 border border-stone-700/80 rounded-tl-none'
                }`}
              >
                <div className="flex items-center justify-between gap-4 border-b border-stone-700/50 pb-1 text-[10px] opacity-70 font-mono">
                  <span>{msg.role === 'user' ? '提问者' : 'AI 答疑导师'}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <div className="leading-relaxed whitespace-pre-wrap break-words text-xs pt-1">
                  <MathText text={msg.content} />
                </div>
              </div>
            </div>
          ))}

          {chatLoading && (
            <div className="flex items-center space-x-2 text-stone-400 text-xs p-2 bg-stone-800/50 rounded-lg w-fit">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
              <span>AI 导师正在思考数学回答...</span>
            </div>
          )}
        </div>

        {/* Input Controls Bar */}
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
            placeholder="在此输入您的数学疑难或追问（例如：为什么该点的左右极限不相等？），按 Enter 发送..."
            className="flex-1 px-4 py-2.5 bg-white rounded-xl border border-stone-300/80 font-sans text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <button
            onClick={() => handleSendChatMessage()}
            disabled={chatLoading || !chatInput.trim()}
            className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-100 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-all cursor-pointer disabled:opacity-50 shadow-2xs border border-stone-800 shrink-0"
          >
            {chatLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
            ) : (
              <Send className="w-4 h-4 text-amber-400" />
            )}
            <span>发送</span>
          </button>
        </div>
      </div>

      {/* Model Settings Dialog Modal */}
      {showModelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-stone-200 space-y-5 font-sans relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <Settings className="w-5 h-5 text-amber-800" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-sm">大模型配置对话框</h3>
                  <p className="text-[11px] text-stone-500">
                    适用于 GitHub / Netlify 部署环境（浏览器直接调用）
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModelModal(false)}
                className="p-1.5 hover:bg-stone-100 rounded-lg text-stone-400 hover:text-stone-600 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. 手工输入 API-Key */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-700" />
                <span>1. 手工输入 API-Key</span>
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showKeyPassword ? 'text' : 'password'}
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="在此贴入您的 API Key (例: AIzaSy... / sk-...)"
                  className="w-full pl-3 pr-10 py-2.5 bg-stone-50 rounded-xl border border-stone-300/90 font-mono text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
                <button
                  type="button"
                  onClick={() => setShowKeyPassword(!showKeyPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  {showKeyPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200/80 leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-amber-700" />
                所有大模型调用必须输入 API-Key 后才能调用。 Key 将安全储存在您的本地浏览器中。
              </p>
            </div>

            {/* 2. 选择两个大模型 */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-amber-700" />
                <span>2. 选择大模型</span>
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {/* Option 1: gemini-3-flash */}
                <div
                  onClick={() => setTempModel('gemini-3-flash')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    tempModel === 'gemini-3-flash'
                      ? 'bg-amber-50/80 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-stone-50 border-stone-200 hover:bg-stone-100/80'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold font-mono text-stone-900 flex items-center gap-1.5">
                      <span>gemini 3 flash</span>
                      {tempModel === 'gemini-3-flash' && (
                        <span className="px-1.5 py-0.2 bg-amber-600 text-white rounded text-[10px]">
                          已选
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      谷歌 GenAI 高速数学符号解析与 $\varepsilon-\delta$ 推理
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      tempModel === 'gemini-3-flash'
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-stone-300'
                    }`}
                  >
                    {tempModel === 'gemini-3-flash' && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>

                {/* Option 2: deepseek-v4-pro */}
                <div
                  onClick={() => setTempModel('deepseek-v4-pro')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    tempModel === 'deepseek-v4-pro'
                      ? 'bg-amber-50/80 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-stone-50 border-stone-200 hover:bg-stone-100/80'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold font-mono text-stone-900 flex items-center gap-1.5">
                      <span>deepseek-v4-pro</span>
                      {tempModel === 'deepseek-v4-pro' && (
                        <span className="px-1.5 py-0.2 bg-amber-600 text-white rounded text-[10px]">
                          已选
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      DeepSeek 深度逻辑思考模型，长链逻辑推导与奇异点破裂分析
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      tempModel === 'deepseek-v4-pro'
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-stone-300'
                    }`}
                  >
                    {tempModel === 'deepseek-v4-pro' && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. 确认大模型 */}
            <div className="pt-2 flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setShowModelModal(false)}
                className="w-1/3 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmModel}
                className="w-2/3 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-100 font-bold rounded-xl text-xs transition-all cursor-pointer shadow-2xs border border-stone-800"
              >
                3. 确认大模型
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

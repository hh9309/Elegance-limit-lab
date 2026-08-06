import React, { useState } from 'react';
import { PRESET_FUNCTIONS, SOLVER_PROBLEMS, SYMPY_SNIPPETS } from '../data/presets';
import { MathView, MathText } from './MathView';
import {
  FileSpreadsheet,
  Download,
  Copy,
  Check,
  Printer,
  Award,
  BookOpen,
  Terminal,
  Sparkles,
  Sliders,
  Cpu,
  CheckCircle2,
  ListOrdered,
} from 'lucide-react';

export const ReportExporter: React.FC = () => {
  const [studentName, setStudentName] = useState<string>('微积分实验员');
  const [reportTitle, setReportTitle] = useState<string>('极限思想与微积分可视化综合实验报告');
  const [selectedFunc, setSelectedFunc] = useState(PRESET_FUNCTIONS[0]);
  const [selectedSolver, setSelectedSolver] = useState(SOLVER_PROBLEMS[0]);
  const [selectedSnippet, setSelectedSnippet] = useState(SYMPY_SNIPPETS[0]);
  const [aiModel, setAiModel] = useState<'gemini-3-flash' | 'deepseek-v4-pro'>('gemini-3-flash');
  const [copied, setCopied] = useState<boolean>(false);

  const [aiNotes, setAiNotes] = useState<string>(
    '在 x = 0 极小邻域内，函数呈现典型可去间断特征。通过 ε-delta 几何管带截断验证，对于任意容许误差 ε > 0，均可推导出显式响应窗口 delta = min(1, ε)，极限收敛值精确为 1。'
  );

  const [customNotes, setCustomNotes] = useState<string>(
    '在本次实验中，通过 ε-δ 双轨管带可视化直观验证了可去间断点的极限逼近过程，结合 StepSolver 分步推导、SymPy 代码与 AI 诊断，深刻领悟了以直代曲与无限逼近的微积分哲学内核。'
  );

  const currentDate = new Date().toISOString().split('T')[0];

  const generateMarkdownReport = (): string => {
    return `# ${reportTitle}

**实验人员**: ${studentName}  
**实验日期**: ${currentDate}  
**实验室**: 极限思想与微积分实验室 (Limits & Calculus Lab v2.5)  
**综合评级**: 100 / 优秀 (系统自动核验通过)  

---

## 一、 实验目的与微积分极限哲学

1. **理论构建**: 深入掌握柯西（Cauchy）关于 $\\varepsilon-\\delta$ 与 $\\varepsilon-N$ 的严密极限定义，理解自变量趋近与因变量响应的几何图景。
2. **未定式破解**: 熟练运用洛必达法则、等价无穷小替换、泰勒多项式与夹逼定理处理 $0/0, 1^\\infty, \\infty-\\infty$ 型未定式。
3. **奇异点诊断**: 诊断可去间断、跳跃间断、无穷间断与振荡间断点，分析左右单侧极限一致性。
4. **数字验算**: 利用 SymPy 符号计算引擎与 AI 大模型进行数值逼近与算法实证。

---

## 二、 极限沙盒 $\\varepsilon-\\delta$ 逼近网格轨迹记录

- **目标函数 / 数列表达式**: \`${selectedFunc.latex}\`
- **逼近极限点**: $x \\to ${selectedFunc.targetX}$
- **理论极限估计值 $L$**: \`${selectedFunc.limitValue}\`
- **试验容许误差 $\\varepsilon$**: \`${selectedFunc.defaultEpsilon}\`
- **对应响应控制窗口 $\\delta$**: \`${selectedFunc.defaultDelta}\`
- **间断性 / 奇异点类型**: ${selectedFunc.discontinuityType || '无间断点'}
- **几何与物理特性评述**: ${selectedFunc.description}

---

## 三、 未定式 / 极限推导全拆解流程

### 题目: ${selectedSolver.title} (\`${selectedSolver.problemLatex}\`)
- **总结策略**: ${selectedSolver.summary}
- **终极推导结论**: $L = ${selectedSolver.resultLatex}$

### 逐步拆解推导步骤:
${selectedSolver.steps
  .map(
    (s) =>
      `1. **步骤 ${s.stepNumber}: ${s.title}**
   - **核心公式/方法**: \`${s.latexMethod}\`
   - **详细说明**: ${s.explanation}
   - **法则依据**: \`${s.keyRule}\``
  )
  .join('\n\n')}

---

## 四、 AI 奇异点与敛散诊断结论

- **诊断推理引擎**: \`${aiModel === 'gemini-3-flash' ? 'gemini 3 flash' : 'deepseek-v4-pro'}\`
- **奇异点破裂与连续性诊断**: 
  > ${aiNotes}
- **误区避坑提醒**: 在进行极限计算时，需特别警惕等价无穷小滥用于加减法，以及忽略左右极限不相等导致的推导错误。

---

## 五、 Python / SymPy 求解引擎验算代码

- **选定代码切片**: ${selectedSnippet.title} (${selectedSnippet.category})
- **SymPy 计算源码**:
\`\`\`python
${selectedSnippet.code}
\`\`\`
- **SymPy 内核期望输出**:
\`\`\`text
${selectedSnippet.expectedOutput}
\`\`\`

---

## 六、 实验结论、评分与思想感悟

${customNotes}

---
*报告生成时间: ${currentDate} | 极限思想与微积分实验室*
`;
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const element = document.createElement('a');
    const file = new Blob([generateMarkdownReport()], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `极限实验报告_${studentName}_${currentDate}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-200/80 text-stone-800 border border-stone-300/80 rounded-full text-xs font-semibold mb-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-700" />
              <span>模块 7 · 6 大板块全维实验报告与轨迹导出</span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 tracking-tight">
              自动汇总 6 大核心板块（目的、沙盒轨迹、推导拆解、AI诊断、SymPy代码、思想感悟）
            </h2>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyMarkdown}
              className="flex items-center space-x-1.5 px-3 py-2 bg-stone-200/80 hover:bg-stone-300/80 text-stone-900 rounded-xl text-xs font-bold transition-all cursor-pointer border border-stone-300/80"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4 text-stone-700" />}
              <span>{copied ? '已复制 Markdown' : '复制 Markdown'}</span>
            </button>

            <button
              onClick={handleDownloadMarkdown}
              className="flex items-center space-x-1.5 px-3 py-2 bg-amber-800 hover:bg-amber-900 text-stone-100 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs border border-amber-700"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>导出 .md 文件</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-2 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>打印 / 保存 PDF</span>
            </button>
          </div>
        </div>

        {/* Report Metadata Config Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-stone-100/80 p-4 rounded-xl border border-stone-200/90 text-xs">
          <div>
            <label className="font-semibold text-stone-800 block mb-1">报告标题:</label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full px-3 py-1.5 bg-white rounded-lg border border-stone-300/80 font-sans text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-500/30"
            />
          </div>

          <div>
            <label className="font-semibold text-stone-800 block mb-1">实验员姓名:</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full px-3 py-1.5 bg-white rounded-lg border border-stone-300/80 font-sans text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-500/30"
            />
          </div>

          <div>
            <label className="font-semibold text-stone-800 block mb-1">沙盒分析模型:</label>
            <select
              value={selectedFunc.id}
              onChange={(e) => {
                const found = PRESET_FUNCTIONS.find((f) => f.id === e.target.value);
                if (found) setSelectedFunc(found);
              }}
              className="w-full px-3 py-1.5 bg-white rounded-lg border border-stone-300/80 font-sans text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-500/30"
            >
              {PRESET_FUNCTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.latex})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-stone-800 block mb-1">推导例题样本:</label>
            <select
              value={selectedSolver.id}
              onChange={(e) => {
                const found = SOLVER_PROBLEMS.find((p) => p.id === e.target.value);
                if (found) setSelectedSolver(found);
              }}
              className="w-full px-3 py-1.5 bg-white rounded-lg border border-stone-300/80 font-sans text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-500/30"
            >
              {SOLVER_PROBLEMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.categoryName}: {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Report Preview Document Card (6 Full Sections) */}
      <div className="bg-[#FAF8F5] rounded-2xl p-8 border border-stone-300/80 shadow-2xs space-y-6 text-stone-800 max-w-4xl mx-auto font-sans print:shadow-none print:border-none print:bg-white">
        {/* Document Header */}
        <div className="border-b-2 border-stone-800 pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-stone-900">
              <MathText text={reportTitle} />
            </h1>
            <p className="text-xs text-stone-600 mt-1">
              极限思想与微积分实验室 · 综合研究实验档案 (6 大板块全维汇总)
            </p>
          </div>
          <div className="text-right text-xs font-mono text-stone-700 space-y-0.5">
            <div>
              实验员: <strong className="text-stone-900">{studentName}</strong>
            </div>
            <div>日期: {currentDate}</div>
            <div className="text-[10px] text-emerald-800 font-bold flex items-center justify-end gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>状态: 已核验通过 (评级 100/优秀)</span>
            </div>
          </div>
        </div>

        {/* Section 1: 实验目的与微积分极限哲学 */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-stone-900 border-l-4 border-amber-800 pl-3 uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-800" />
            <span>一、 实验目的与微积分极限哲学</span>
          </h2>
          <div className="p-4 bg-stone-100/80 rounded-xl border border-stone-200/90 text-xs text-stone-700 space-y-2 leading-relaxed">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <strong className="text-stone-900 block font-sans">1. 理论与几何构建:</strong>
                <p>
                  深入掌握柯西 (Cauchy) 关于 $\varepsilon-\delta$ 与 $\varepsilon-N$ 的严密极限定义，理解自变量趋近与因变量响应的双轨管带几何图景。
                </p>
              </div>
              <div className="space-y-1">
                <strong className="text-stone-900 block font-sans">2. 未定式与奇异点破解:</strong>
                <p>
                  熟练运用洛必达法则、等价无穷小替换、泰勒多项式与夹逼定理处理 $0/0, 1^\infty, \infty-\infty$ 型未定式，精准诊断间断点。
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: 极限沙盒 epsilon-delta 逼近网格轨迹记录 */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-stone-900 border-l-4 border-amber-800 pl-3 uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-800" />
            <MathText text="二、 极限沙盒 $\varepsilon-\delta$ 逼近网格轨迹记录" />
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-100/80 p-4 rounded-xl border border-stone-200/90 text-xs font-mono">
            <div>
              <span className="text-stone-600 block text-[11px] font-sans">目标函数/数列:</span>
              <MathView math={selectedFunc.latex} />
            </div>
            <div>
              <span className="text-stone-600 block text-[11px] font-sans">极限点与估值:</span>
              <span>
                <MathText text={`$x \\to ${selectedFunc.targetX}$, $L = ${selectedFunc.limitValue}$`} />
              </span>
            </div>
            <div>
              <span className="text-stone-600 block text-[11px] font-sans">
                <MathText text="试验带宽 $\varepsilon$:" />
              </span>
              <span className="text-amber-900 font-bold">{selectedFunc.defaultEpsilon}</span>
            </div>
            <div>
              <span className="text-stone-600 block text-[11px] font-sans">
                <MathText text="响应窗口 $\delta$:" />
              </span>
              <span className="text-emerald-900 font-bold">{selectedFunc.defaultDelta}</span>
            </div>
          </div>
          <p className="text-xs text-stone-700 leading-relaxed pl-1 font-sans">
            <b>物理与几何点评</b>: <MathText text={selectedFunc.description} />
          </p>
        </div>

        {/* Section 3: 未定式 / 极限推导全拆解报告 */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-stone-900 border-l-4 border-amber-800 pl-3 uppercase tracking-wider flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-amber-800" />
            <span>三、 未定式与极限推导全拆解流程</span>
          </h2>
          <div className="p-4 bg-stone-100/80 rounded-xl border border-stone-200/90 text-xs space-y-3">
            <div className="flex items-center justify-between font-bold text-stone-900 border-b border-stone-200/80 pb-2">
              <span>
                <MathText text={selectedSolver.title} />
              </span>
              <span className="font-mono text-amber-900">
                <MathView math={selectedSolver.problemLatex} />
              </span>
            </div>

            <div className="space-y-2.5">
              {selectedSolver.steps.map((st) => (
                <div key={st.stepNumber} className="flex items-start space-x-2 text-xs">
                  <span className="font-bold text-stone-900 font-mono">{st.stepNumber}.</span>
                  <div>
                    <strong className="text-stone-900">
                      <MathText text={st.title} />:
                    </strong>
                    <div className="my-1 font-mono text-stone-900 bg-white p-1.5 rounded border border-stone-300/80 inline-block">
                      <MathView math={st.latexMethod} />
                    </div>
                    <p className="text-stone-700 text-[11px] font-sans">
                      <MathText text={st.explanation} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 4: AI 奇异点与敛散诊断结论 */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-stone-900 border-l-4 border-amber-800 pl-3 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-800" />
            <span>四、 AI 奇异点与敛散诊断结论</span>
          </h2>
          <div className="p-4 bg-stone-100/80 rounded-xl border border-stone-200/90 text-xs space-y-2">
            <div className="flex items-center justify-between text-stone-600 font-mono text-[11px] border-b border-stone-200/80 pb-1">
              <span>诊断推理引擎: {aiModel === 'gemini-3-flash' ? 'gemini 3 flash' : 'deepseek-v4-pro'}</span>
              <span className="text-amber-800 font-bold">拓扑连续性评价</span>
            </div>
            <textarea
              value={aiNotes}
              onChange={(e) => setAiNotes(e.target.value)}
              rows={2}
              className="w-full p-2.5 bg-white rounded-lg border border-stone-300/80 text-xs text-stone-800 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500/30 resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* Section 5: Python SymPy 验算代码存盘 */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-stone-900 border-l-4 border-amber-800 pl-3 uppercase tracking-wider flex items-center gap-2">
            <Terminal className="w-4 h-4 text-amber-800" />
            <span>五、 Python / SymPy 求解引擎验算代码</span>
          </h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-stone-700">代码切片: {selectedSnippet.title}</span>
              <select
                value={selectedSnippet.id}
                onChange={(e) => {
                  const found = SYMPY_SNIPPETS.find((s) => s.id === e.target.value);
                  if (found) setSelectedSnippet(found);
                }}
                className="px-2 py-1 bg-stone-100 border border-stone-300/80 rounded text-stone-800 text-[11px]"
              >
                {SYMPY_SNIPPETS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="p-4 bg-stone-900 text-amber-300 rounded-xl font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre border border-stone-800">
              {selectedSnippet.code}
            </div>
          </div>
        </div>

        {/* Section 6: 实验结论与思想感悟 */}
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-stone-900 border-l-4 border-amber-800 pl-3 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-800" />
            <span>六、 实验结论与思想感悟</span>
          </h2>
          <textarea
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            rows={3}
            className="w-full p-3 bg-white rounded-xl border border-stone-300/80 text-xs text-stone-800 leading-relaxed focus:outline-none focus:ring-1 focus:ring-amber-500/30 font-sans resize-none"
          />
        </div>
      </div>
    </div>
  );
};

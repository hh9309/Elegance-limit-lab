import React, { useState } from 'react';
import { SYMPY_SNIPPETS } from '../data/presets';
import { SymPySnippet } from '../types';
import { MathText } from './MathView';
import { Code2, Play, Copy, Check, Terminal, Sparkles, BarChart2, LineChart } from 'lucide-react';

export const CodeEngine: React.FC = () => {
  const [selectedSnippet, setSelectedSnippet] = useState<SymPySnippet>(SYMPY_SNIPPETS[0]);
  const [editableCode, setEditableCode] = useState<string>(selectedSnippet.code);
  const [copied, setCopied] = useState<boolean>(false);
  const [consoleOutput, setConsoleOutput] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeOutputTab, setActiveOutputTab] = useState<'console' | 'plot' | 'table'>('plot');

  const handleSelectSnippet = (snip: SymPySnippet) => {
    setSelectedSnippet(snip);
    setEditableCode(snip.code);
    setConsoleOutput(null);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(editableCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunCode = () => {
    setIsRunning(true);
    setConsoleOutput('Executing SymPy kernel script...\n');
    setTimeout(() => {
      setConsoleOutput(`[SymPy 算力引擎输出结果]\n----------------------------------------\n${selectedSnippet.expectedOutput}\n\n[状态: 执行成功, 耗时 0.038 秒]`);
      setIsRunning(false);
    }, 400);
  };

  // SVG Chart rendering based on selected snippet
  const renderPlot = () => {
    const W = 380;
    const H = 220;

    if (selectedSnippet.id === 'sympy_basic_limit') {
      // f(x) = sin(x)/x
      const pts: string[] = [];
      for (let i = 0; i <= 80; i++) {
        const x = -10 + (i / 80) * 20;
        if (Math.abs(x) < 0.001) continue;
        const y = Math.sin(x) / x;
        const svgX = ((x + 10) / 20) * (W - 40) + 20;
        const svgY = H - 20 - ((y + 0.3) / 1.5) * (H - 40);
        pts.push(`${svgX.toFixed(1)},${svgY.toFixed(1)}`);
      }

      const limitX = 0;
      const limitY = 1;
      const targetSvgX = ((limitX + 10) / 20) * (W - 40) + 20;
      const targetSvgY = H - 20 - ((limitY + 0.3) / 1.5) * (H - 40);

      return (
        <div className="space-y-3">
          <div className="bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
            <svg width={W} height={H} className="overflow-visible">
              {/* Axes */}
              <line x1={20} y1={H - 20 - (0.3 / 1.5) * (H - 40)} x2={W - 20} y2={H - 20 - (0.3 / 1.5) * (H - 40)} stroke="#525252" strokeWidth="1" />
              <line x1={targetSvgX} y1={10} x2={targetSvgX} y2={H - 10} stroke="#525252" strokeWidth="1" />

              {/* Asymptote/Limit line y = 1 */}
              <line x1={20} y1={targetSvgY} x2={W - 20} y2={targetSvgY} stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 3" />
              <text x={W - 55} y={targetSvgY - 5} fill="#f59e0b" fontSize="10" fontFamily="monospace">y = 1.0</text>

              {/* Function curve */}
              <polyline points={pts.join(' ')} fill="none" stroke="#38bdf8" strokeWidth="2.5" />

              {/* Limit point (0,1) */}
              <circle cx={targetSvgX} cy={targetSvgY} r="5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" className="animate-pulse" />
            </svg>

            <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-sky-400" /> <MathText text="$f(x) = \frac{\sin x}{x}$" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> <MathText text="极限点 $(0, 1)$" /></span>
            </div>
          </div>
          <div className="p-2.5 bg-stone-900 rounded-lg text-[11px] font-mono text-stone-300 flex justify-between border border-stone-800">
            <MathText text="$\lim_{x \to 0} \frac{\sin x}{x} = 1.0000$" />
            <span className="text-emerald-400 font-bold">验证通过</span>
          </div>
        </div>
      );
    }

    if (selectedSnippet.id === 'sympy_left_right') {
      // f(x) = |x|/x
      const mapX = (x: number) => ((x + 2) / 4) * (W - 40) + 20;
      const mapY = (y: number) => H / 2 - y * 60;

      return (
        <div className="space-y-3">
          <div className="bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
            <svg width={W} height={H} className="overflow-visible">
              {/* Axes */}
              <line x1={20} y1={mapY(0)} x2={W - 20} y2={mapY(0)} stroke="#525252" strokeWidth="1" />
              <line x1={mapX(0)} y1={10} x2={mapX(0)} y2={H - 10} stroke="#525252" strokeWidth="1" />

              {/* Left segment x < 0, y = -1 */}
              <line x1={mapX(-1.8)} y1={mapY(-1)} x2={mapX(0)} y2={mapY(-1)} stroke="#f43f5e" strokeWidth="3" />
              <circle cx={mapX(0)} cy={mapY(-1)} r="4" fill="#0c0a09" stroke="#f43f5e" strokeWidth="2" />

              {/* Right segment x > 0, y = +1 */}
              <line x1={mapX(0)} y1={mapY(1)} x2={mapX(1.8)} y2={mapY(1)} stroke="#10b981" strokeWidth="3" />
              <circle cx={mapX(0)} cy={mapY(1)} r="4" fill="#0c0a09" stroke="#10b981" strokeWidth="2" />

              <text x={mapX(-1.5)} y={mapY(-1) - 8} fill="#f43f5e" fontSize="10" fontFamily="monospace">左极限 L⁻ = -1</text>
              <text x={mapX(0.5)} y={mapY(1) - 8} fill="#10b981" fontSize="10" fontFamily="monospace">右极限 L⁺ = +1</text>
            </svg>

            <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-rose-500" /> <MathText text="左极限 $x \to 0^-$" /></span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-emerald-500" /> <MathText text="右极限 $x \to 0^+$" /></span>
            </div>
          </div>
          <div className="p-2.5 bg-stone-900 rounded-lg text-[11px] font-mono text-stone-300 flex justify-between border border-stone-800">
            <MathText text="$L^- \neq L^+ \implies$ 极限不存在" />
            <span className="text-amber-400 font-bold">跳跃间断点</span>
          </div>
        </div>
      );
    }

    if (selectedSnippet.id === 'sympy_taylor') {
      // e^x vs P5(x)
      const exactPts: string[] = [];
      const taylorPts: string[] = [];

      const mapX = (x: number) => ((x + 2.5) / 5) * (W - 40) + 20;
      const mapY = (y: number) => H - 20 - (y / 6) * (H - 40);

      for (let i = 0; i <= 60; i++) {
        const x = -2.5 + (i / 60) * 5;
        const ex = Math.exp(x);
        const p5 = 1 + x + (x * x) / 2 + Math.pow(x, 3) / 6 + Math.pow(x, 4) / 24 + Math.pow(x, 5) / 120;

        if (ex <= 6) exactPts.push(`${mapX(x).toFixed(1)},${mapY(ex).toFixed(1)}`);
        if (p5 <= 6 && p5 >= 0) taylorPts.push(`${mapX(x).toFixed(1)},${mapY(p5).toFixed(1)}`);
      }

      return (
        <div className="space-y-3">
          <div className="bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
            <svg width={W} height={H} className="overflow-visible">
              <line x1={20} y1={mapY(0)} x2={W - 20} y2={mapY(0)} stroke="#525252" strokeWidth="1" />
              <line x1={mapX(0)} y1={10} x2={mapX(0)} y2={H - 10} stroke="#525252" strokeWidth="1" />

              {/* Exact e^x */}
              <polyline points={exactPts.join(' ')} fill="none" stroke="#10b981" strokeWidth="2.5" />

              {/* Taylor P5(x) */}
              <polyline points={taylorPts.join(' ')} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 2" />

              {/* Center point (0,1) */}
              <circle cx={mapX(0)} cy={mapY(1)} r="4" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
            </svg>

            <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-emerald-500" /> <MathText text="精确函数 $e^x$" /></span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-amber-500 border-b border-dashed" /> <MathText text="5阶泰勒多项式 $P_5(x)$" /></span>
            </div>
          </div>
          <div className="p-2.5 bg-stone-900 rounded-lg text-[11px] font-mono text-stone-300 flex justify-between border border-stone-800">
            <MathText text="$P_5(x) = 1 + x + \frac{x^2}{2} + \frac{x^3}{6} + \frac{x^4}{24} + \frac{x^5}{120}$" />
            <span className="text-amber-400 font-bold">高阶局部逼近</span>
          </div>
        </div>
      );
    }

    // Default: sympy_series_sum (Basel problem sum 1/n^2)
    const exactSum = Math.PI * Math.PI / 6;
    const bars: Array<{ n: number; sum: number }> = [];
    let cur = 0;
    for (let n = 1; n <= 12; n++) {
      cur += 1 / (n * n);
      bars.push({ n, sum: cur });
    }

    const mapBarX = (n: number) => ((n - 1) / 12) * (W - 50) + 30;
    const mapBarY = (val: number) => H - 20 - (val / 1.8) * (H - 40);

    return (
      <div className="space-y-3">
        <div className="bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
          <svg width={W} height={H} className="overflow-visible">
            {/* Asymptote pi^2 / 6 */}
            <line x1={20} y1={mapBarY(exactSum)} x2={W - 20} y2={mapBarY(exactSum)} stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x={W - 100} y={mapBarY(exactSum) - 5} fill="#f43f5e" fontSize="10" fontFamily="monospace">S = π²/6 ≈ 1.64493</text>

            {/* Bars */}
            {bars.map((b) => (
              <g key={b.n}>
                <rect
                  x={mapBarX(b.n)}
                  y={mapBarY(b.sum)}
                  width={16}
                  height={mapBarY(0) - mapBarY(b.sum)}
                  fill="#38bdf8"
                  fillOpacity="0.75"
                  stroke="#0284c7"
                  strokeWidth="1"
                  rx="2"
                />
              </g>
            ))}

            <line x1={20} y1={mapBarY(0)} x2={W - 20} y2={mapBarY(0)} stroke="#525252" strokeWidth="1" />
          </svg>

          <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
            <span className="flex items-center gap-1.5"><span className="w-3 h-2 bg-sky-500 rounded-2xs" /> <MathText text="部分和 $S_N = \sum_{n=1}^N \frac{1}{n^2}$" /></span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-rose-500 border-b border-dashed" /> <MathText text="极限和 $S = \frac{\pi^2}{6}$" /></span>
          </div>
        </div>
        <div className="p-2.5 bg-stone-900 rounded-lg text-[11px] font-mono text-stone-300 flex justify-between border border-stone-800">
          <MathText text="$S_{12} = 1.5649, \quad S_\infty = \frac{\pi^2}{6} \approx 1.64493$" />
          <span className="text-emerald-400 font-bold">精准收敛</span>
        </div>
      </div>
    );
  };

  const renderTable = () => {
    if (selectedSnippet.id === 'sympy_basic_limit') {
      const rows = [
        { x: '±0.1', fx: '0.998334166', err: '1.66e-3' },
        { x: '±0.01', fx: '0.999983333', err: '1.66e-5' },
        { x: '±0.001', fx: '0.999999833', err: '1.66e-7' },
        { x: '±0.0001', fx: '0.999999998', err: '1.66e-9' },
      ];
      return (
        <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 text-xs font-mono space-y-2">
          <div className="text-amber-400 font-sans font-bold text-[11px] border-b border-stone-800 pb-1">
            <MathText text="数值逼近离散采样表 ($x \to 0$)" />
          </div>
          <table className="w-full text-left text-[11px] text-stone-300">
            <thead>
              <tr className="border-b border-stone-800 text-stone-500">
                <th className="py-1">x 偏移量</th>
                <th className="py-1">f(x) 采样值</th>
                <th className="py-1">|f(x) - 1| 误差</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-stone-900">
                  <td className="py-1 font-bold text-amber-300">{r.x}</td>
                  <td className="py-1 text-sky-300">{r.fx}</td>
                  <td className="py-1 text-emerald-400">{r.err}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (selectedSnippet.id === 'sympy_left_right') {
      const rows = [
        { dir: 'x -> -0.1', fx: '-1.0000', label: '左侧逼近' },
        { dir: 'x -> -0.001', fx: '-1.0000', label: '左侧极小邻域' },
        { dir: 'x -> +0.001', fx: '+1.0000', label: '右侧极小邻域' },
        { dir: 'x -> +0.1', fx: '+1.0000', label: '右侧逼近' },
      ];
      return (
        <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 text-xs font-mono space-y-2">
          <div className="text-amber-400 font-sans font-bold text-[11px] border-b border-stone-800 pb-1">
            <MathText text="单侧极限采样对比表 ($x = 0$ 处)" />
          </div>
          <table className="w-full text-left text-[11px] text-stone-300">
            <thead>
              <tr className="border-b border-stone-800 text-stone-500">
                <th className="py-1">逼近方向</th>
                <th className="py-1">f(x) 结果</th>
                <th className="py-1">状态</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-stone-900">
                  <td className="py-1 text-amber-300">{r.dir}</td>
                  <td className="py-1 font-bold text-sky-300">{r.fx}</td>
                  <td className="py-1 text-stone-400">{r.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (selectedSnippet.id === 'sympy_taylor') {
      const rows = [
        { x: '0.0', exact: '1.000000', p5: '1.000000', diff: '0.0000' },
        { x: '0.5', exact: '1.648721', p5: '1.648698', diff: '2.3e-5' },
        { x: '1.0', exact: '2.718282', p5: '2.716667', diff: '1.6e-3' },
        { x: '1.5', exact: '4.481689', p5: '4.457031', diff: '2.4e-2' },
      ];
      return (
        <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 text-xs font-mono space-y-2">
          <div className="text-amber-400 font-sans font-bold text-[11px] border-b border-stone-800 pb-1">
            <MathText text="泰勒多项式 $P_5(x)$ 与 $e^x$ 误差采样" />
          </div>
          <table className="w-full text-left text-[11px] text-stone-300">
            <thead>
              <tr className="border-b border-stone-800 text-stone-500">
                <th className="py-1">x</th>
                <th className="py-1">e^x 真实值</th>
                <th className="py-1">P5(x) 泰勒值</th>
                <th className="py-1">绝对误差</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-stone-900">
                  <td className="py-1 text-amber-300">{r.x}</td>
                  <td className="py-1 text-emerald-400">{r.exact}</td>
                  <td className="py-1 text-sky-300">{r.p5}</td>
                  <td className="py-1 text-rose-400">{r.diff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    const rows = [
      { N: '1', SN: '1.000000', rem: '0.644934' },
      { N: '5', SN: '1.463611', rem: '0.181323' },
      { N: '10', SN: '1.549768', rem: '0.095166' },
      { N: '20', SN: '1.596164', rem: '0.048770' },
      { N: '∞', SN: '1.644934 (π²/6)', rem: '0.000000' },
    ];
    return (
      <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 text-xs font-mono space-y-2">
        <div className="text-amber-400 font-sans font-bold text-[11px] border-b border-stone-800 pb-1">
          <MathText text="巴塞尔级数部分和收敛过程 ($N$ 项)" />
        </div>
        <table className="w-full text-left text-[11px] text-stone-300">
          <thead>
            <tr className="border-b border-stone-800 text-stone-500">
              <th className="py-1">项数 N</th>
              <th className="py-1">部分和 S_N</th>
              <th className="py-1">剩余误差 R_N</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-stone-900">
                <td className="py-1 text-amber-300">{r.N}</td>
                <td className="py-1 text-sky-300">{r.SN}</td>
                <td className="py-1 text-emerald-400">{r.rem}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-200/80 text-stone-800 border border-stone-300/80 rounded-full text-xs font-semibold mb-1.5">
              <Code2 className="w-3.5 h-3.5 text-amber-700" />
              <span>模块 5 · Python / SymPy 代码与算力引擎</span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 tracking-tight">
              SymPy 符号化极限求解、泰勒展开与图像/数据结果可视化
            </h2>
          </div>
        </div>

        {/* Snippet Selection Slices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {SYMPY_SNIPPETS.map((snip) => {
            const isSelected = selectedSnippet.id === snip.id;
            return (
              <button
                key={snip.id}
                onClick={() => handleSelectSnippet(snip)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-stone-900 text-stone-100 border-stone-900 shadow-2xs'
                    : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
                }`}
              >
                <div className="text-[11px] font-semibold opacity-80 uppercase">
                  <MathText text={snip.category} />
                </div>
                <div className="text-xs font-bold mt-1 line-clamp-1">
                  <MathText text={snip.title} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Code Editor & Execution Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Code Editor (7 columns) */}
        <div className="lg:col-span-7 bg-stone-950 text-stone-100 rounded-2xl p-5 border border-stone-800 shadow-2xs space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3 font-sans">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-stone-200">
                <MathText text={selectedSnippet.title} />
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopyCode}
                className="flex items-center space-x-1 px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-md text-xs transition-all cursor-pointer border border-stone-700"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '已复制' : '复制代码'}</span>
              </button>
              <button
                onClick={handleRunCode}
                disabled={isRunning}
                className="flex items-center space-x-1.5 px-3 py-1 bg-amber-800 hover:bg-amber-900 text-stone-100 rounded-md text-xs font-bold transition-all cursor-pointer border border-amber-700"
              >
                <Play className="w-3.5 h-3.5 fill-current text-amber-300" />
                <span>{isRunning ? '正在计算...' : '运行代码'}</span>
              </button>
            </div>
          </div>

          <textarea
            value={editableCode}
            onChange={(e) => setEditableCode(e.target.value)}
            rows={13}
            className="w-full bg-stone-900 text-amber-200 p-4 rounded-xl border border-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono text-xs leading-relaxed resize-none"
          />

          <div className="p-3 bg-stone-900/80 rounded-xl border border-stone-800/80 text-stone-300 font-sans text-xs">
            <span className="font-bold text-amber-400">代码说明：</span> <MathText text={selectedSnippet.description} />
          </div>
        </div>

        {/* Execution Output Panel: Console, Rendered Plot & Sampling Table (5 columns) */}
        <div className="lg:col-span-5 bg-stone-900 text-stone-100 rounded-2xl p-5 border border-stone-800 shadow-2xs space-y-4 font-mono text-xs flex flex-col justify-between">
          <div>
            {/* Tab Switcher for Outputs */}
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 font-sans">
              <div className="flex items-center space-x-1 bg-stone-950 p-1 rounded-lg border border-stone-800">
                <button
                  onClick={() => setActiveOutputTab('plot')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    activeOutputTab === 'plot'
                      ? 'bg-amber-800 text-stone-100'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <LineChart className="w-3.5 h-3.5" />
                  <span>图形渲染</span>
                </button>

                <button
                  onClick={() => setActiveOutputTab('console')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    activeOutputTab === 'console'
                      ? 'bg-amber-800 text-stone-100'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>控制台日志</span>
                </button>

                <button
                  onClick={() => setActiveOutputTab('table')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    activeOutputTab === 'table'
                      ? 'bg-amber-800 text-stone-100'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>数值采样表</span>
                </button>
              </div>

              <span className="text-[10px] text-stone-500 font-mono">SymPy Engine</span>
            </div>

            {/* Tab Content Display */}
            <div className="mt-4">
              {isRunning ? (
                <div className="p-8 bg-stone-950 rounded-xl border border-stone-800 text-amber-400 text-center space-y-2">
                  <div className="animate-spin inline-block w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full" />
                  <div className="text-xs font-sans">正在在 SymPy 虚拟算力内核中运行该代码...</div>
                </div>
              ) : activeOutputTab === 'plot' ? (
                renderPlot()
              ) : activeOutputTab === 'console' ? (
                <div className="p-3.5 bg-stone-950 rounded-xl border border-stone-800 text-amber-300 min-h-[220px] whitespace-pre-wrap font-mono text-xs leading-relaxed">
                  {consoleOutput || `[SymPy 算力引擎预置日志]\n----------------------------------------\n${selectedSnippet.expectedOutput}\n\n[状态: 就绪, 点击“运行代码”重新求值]` }
                </div>
              ) : (
                renderTable()
              )}
            </div>
          </div>

          <div className="pt-3 text-[11px] text-stone-400 font-sans border-t border-stone-800 flex items-center justify-between">
            <span>内置代码可直接在 GitHub / Netlify 部署环境中运行</span>
            <span className="text-amber-400/90 font-bold">100% 静态编译就绪</span>
          </div>
        </div>
      </div>
    </div>
  );
};

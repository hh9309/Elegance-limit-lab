import React, { useState } from 'react';
import { MathView, MathText } from './MathView';
import { ArrowRight, Compass, ShieldCheck, Sparkles, Scale, Film } from 'lucide-react';
import { Slice1PhilosophyAnim, Slice2EpsilonDeltaAnim, Slice3EpsilonNAnim, Slice4EpsilonXAnim } from './animations/PhilosophyAnimations';

export const CorePhilosophy: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'philosophy' | 'epsilon_delta' | 'epsilon_n' | 'epsilon_x'>('philosophy');

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-200/80 text-stone-800 border border-stone-300/80 rounded-full text-xs font-semibold mb-2">
              <Compass className="w-3.5 h-3.5 text-amber-700" />
              <span>模块 1 · 核心思想与严格语言 (4 大核心切片)</span>
            </div>
            <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
              <MathText text="“以直代曲、无限逼近”的几何哲学与 $\varepsilon-\delta / \varepsilon-N / \varepsilon-X$ 严密语言" />
            </h2>
            <p className="text-sm text-stone-700 mt-2 max-w-3xl leading-relaxed font-sans">
              <MathText text="微积分的本质，在于将弯曲的、连续变化的量，在无限小的微观局部“割圆为直、割曲为直”。然而，直观的“无限趋近”若缺乏严密的逻辑支撑，便会陷于芝诺悖论的佯谬。柯西与魏尔斯特拉斯创立的极限语言，用静态的逻辑量词赋予了动态逼近绝对无瑕的严格性。" />
            </p>
          </div>
        </div>

        {/* Slice Navigation Buttons (4 Full Slices) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-stone-200/80">
          <button
            onClick={() => setActiveTab('philosophy')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'philosophy'
                ? 'bg-stone-900 text-stone-100 border-stone-900 shadow-2xs font-bold'
                : 'bg-stone-100/70 text-stone-700 border-stone-200/90 hover:bg-stone-200/60'
            }`}
          >
            <div className="text-xs font-medium opacity-80 flex items-center justify-between">
              <span>哲学 1 · 几何思想</span>
              <Film className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-sm font-bold mt-0.5">以直代曲与局部线性化</div>
          </button>

          <button
            onClick={() => setActiveTab('epsilon_delta')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'epsilon_delta'
                ? 'bg-stone-900 text-stone-100 border-stone-900 shadow-2xs font-bold'
                : 'bg-stone-100/70 text-stone-700 border-stone-200/90 hover:bg-stone-200/60'
            }`}
          >
            <div className="text-xs font-medium opacity-80 flex items-center justify-between">
              <span>语言 2 · 函数极限</span>
              <Film className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-sm font-bold mt-0.5">
              <MathText text="函数极限 $\varepsilon-\delta$ 定义" />
            </div>
          </button>

          <button
            onClick={() => setActiveTab('epsilon_n')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'epsilon_n'
                ? 'bg-stone-900 text-stone-100 border-stone-900 shadow-2xs font-bold'
                : 'bg-stone-100/70 text-stone-700 border-stone-200/90 hover:bg-stone-200/60'
            }`}
          >
            <div className="text-xs font-medium opacity-80 flex items-center justify-between">
              <span>语言 3 · 数列极限</span>
              <Film className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-sm font-bold mt-0.5">
              <MathText text="数列极限 $\varepsilon-N$ 定义" />
            </div>
          </button>

          <button
            onClick={() => setActiveTab('epsilon_x')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'epsilon_x'
                ? 'bg-stone-900 text-stone-100 border-stone-900 shadow-2xs font-bold'
                : 'bg-stone-100/70 text-stone-700 border-stone-200/90 hover:bg-stone-200/60'
            }`}
          >
            <div className="text-xs font-medium opacity-80 flex items-center justify-between">
              <span>语言 4 · 无穷远极限</span>
              <Film className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-sm font-bold mt-0.5">
              <MathText text="无穷极限 $\varepsilon-X$ 定义" />
            </div>
          </button>
        </div>
      </div>

      {/* Tab Content 1: Philosophy + Slice 1 Animation */}
      {activeTab === 'philosophy' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
              <div className="flex items-center space-x-2 text-stone-900 font-bold border-b border-stone-200/80 pb-3">
                <Sparkles className="w-5 h-5 text-amber-700" />
                <h3 className="text-base font-bold">1. 几何思想：“以直代曲”</h3>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed font-sans">
                古希腊阿基米德与我国魏晋数学家刘徽（割圆术）最早洞察到：正多边形边数无限增多时，其周长与面积无限逼近圆。
              </p>
              <div className="bg-amber-50/60 rounded-xl p-4 border border-amber-200/80 font-serif text-sm text-stone-800 space-y-2">
                <p className="font-semibold text-amber-950">《九章算术注》刘徽割圆术名言：</p>
                <blockquote className="italic border-l-2 border-amber-700 pl-3 py-1 text-stone-700">
                  “割之弥细，所失弥少。割之又割，以至于不可割，则与圆周合体而无所失矣。”
                </blockquote>
              </div>
              <ul className="text-xs text-stone-700 space-y-2.5 list-disc list-inside pt-1 font-sans">
                <li><b>割线变切线</b>：当曲线上两点距离趋于 0 时，割线的斜率极限就是切线斜率（导数）。</li>
                <li><b>曲边矩形变矩形</b>：黎曼和将区间分割无限细化，曲线下方的面积归结为长方形面积之和（定积分）。</li>
                <li><b>微观放大</b>：在可微点附近无限放大曲线，曲线与切线重合（微分局部线性近似）。</li>
              </ul>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
              <div className="flex items-center space-x-2 text-stone-900 font-bold border-b border-stone-200/80 pb-3">
                <Scale className="w-5 h-5 text-stone-700" />
                <h3 className="text-base font-bold">2. 逻辑革命：“用博弈定义极限”</h3>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed font-sans">
                <MathText text="牛顿与莱布尼茨最初使用的“无穷小量” $\Delta x$ 在计算中一会儿当作非零数做分母，一会儿又当作 0 舍去，引发了第二次微积分危机。" />
              </p>
              <div className="bg-stone-200/60 rounded-xl p-4 border border-stone-300/80 text-xs text-stone-900 leading-relaxed space-y-1 font-sans">
                <p className="font-bold text-stone-900">静态攻防博弈模型：</p>
                <p>
                  <b>挑战者（任意给定的 <MathView math="\varepsilon > 0" />）</b>：提出“不管你多近，我要求误差必须小于 <MathView math="\varepsilon" />”；
                </p>
                <p>
                  <b>应战者（寻找对应的 <MathView math="\delta > 0" />）</b>：能够给出“只要自变量在 <MathView math="x_0" /> 附近 <MathView math="\delta" /> 范围内，误差必定小于 <MathView math="\varepsilon" />”。
                </p>
                <p className="pt-1 font-semibold text-amber-900">
                  若应战者<b>永远胜出</b>，极限即成立！
                </p>
              </div>
              <div className="pt-2 text-center bg-stone-900 text-stone-100 p-3 rounded-xl border border-stone-800">
                <MathView block math="\forall \varepsilon > 0, \; \exists \delta > 0 \quad \text{s.t.} \quad 0 < |x - x_0| < \delta \implies |f(x) - L| < \varepsilon" />
              </div>
            </div>
          </div>

          {/* Slice 1 Interactive Animation Module */}
          <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-800" />
                <span>几何思想动态演示：微观视角下“割线变切线”与“以直代曲”</span>
              </h3>
              <span className="text-xs font-mono text-stone-500">Geometry Philosophy Engine</span>
            </div>
            <Slice1PhilosophyAnim />
          </div>
        </div>
      )}

      {/* Tab Content 2: epsilon-delta + Slice 2 Animation */}
      {activeTab === 'epsilon_delta' && (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-6">
          <div className="border-b border-stone-200/80 pb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-800" />
                <MathText text="函数极限 $\varepsilon-\delta$ 严密定义与逻辑阐述 ($x \to x_0$)" />
              </h3>
              <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-mono font-semibold">
                Cauchy - Weierstrass Definition
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-1 font-sans">
              <MathText text="以函数 $f(x) = \frac{x^2 - 1}{x - 1}$ 在 $x_0 = 1$ 处极限 $L = 2$ 为例进行双轨管带互动验证。" />
            </p>
          </div>

          {/* Mathematical Definition Panel */}
          <div className="p-5 bg-stone-900 text-stone-100 rounded-2xl border border-stone-800 space-y-4 font-sans">
            <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                [ 严密数学形式化定义 ]
              </span>
              <span className="text-[11px] text-stone-400 font-mono">Quantifier Logic Representation</span>
            </div>

            {/* LaTeX Math Formula */}
            <div className="py-3 px-4 bg-stone-950/80 rounded-xl border border-stone-800/80 text-center font-mono text-sm text-amber-300">
              <MathView block math="\lim_{x \to x_0} f(x) = L \iff \forall \varepsilon > 0, \; \exists \delta > 0, \; \text{s.t.} \; \forall x, \; 0 < |x - x_0| < \delta \implies |f(x) - L| < \varepsilon" />
            </div>

            {/* 4 Quantifiers Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 text-xs">
              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-amber-400 font-mono flex items-center gap-1">
                  <MathText text="1. $\forall \varepsilon > 0$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">任意给定容许误差</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="挑战者任意挑剔给定的误差上限（如 $0.01, 10^{-6}$），代表对逼近精度的极限苛求。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-emerald-400 font-mono flex items-center gap-1">
                  <MathText text="2. $\exists \delta > 0$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">存在响应控制半径</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="应战者只需给出具体显式函数 $\delta(\varepsilon) > 0$，使得自变量在此范围内波动即可。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-sky-400 font-mono flex items-center gap-1">
                  <MathText text="3. $0 < |x - x_0| < \delta$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">去心邻域约束</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="自变量 $x$ 无限逼近 $x_0$ 但排除 $x_0$ 本身，即便 $f(x_0)$ 无定义也不影响极限成立。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-rose-400 font-mono flex items-center gap-1">
                  <MathText text="4. $|f(x) - L| < \varepsilon$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">误差管道锁死</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="函数曲线 $y = f(x)$ 被完全截断并锁死在水平平行带状开区间 $(L-\varepsilon, L+\varepsilon)$ 内部。" />
                </p>
              </div>
            </div>
          </div>

          {/* Slice 2 Interactive Animation Module */}
          <Slice2EpsilonDeltaAnim />
        </div>
      )}

      {/* Tab Content 3: epsilon-N + Slice 3 Animation */}
      {activeTab === 'epsilon_n' && (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-6">
          <div className="border-b border-stone-200/80 pb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-amber-800" />
                <MathText text="数列极限 $\varepsilon-N$ 严密定义与逻辑阐述 ($n \to \infty$)" />
              </h3>
              <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-mono font-semibold">
                Discrete Sequence Convergence
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-1 font-sans">
              <MathText text="以调和数列 $a_n = \frac{1}{n}$ 当 $n \to \infty$ 时极限为 $0$ 为例进行离散逼近交互演示。" />
            </p>
          </div>

          {/* Mathematical Definition Panel */}
          <div className="p-5 bg-stone-900 text-stone-100 rounded-2xl border border-stone-800 space-y-4 font-sans">
            <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                [ 严密数学形式化定义 ]
              </span>
              <span className="text-[11px] text-stone-400 font-mono">Discrete Tail Convergence</span>
            </div>

            {/* LaTeX Math Formula */}
            <div className="py-3 px-4 bg-stone-950/80 rounded-xl border border-stone-800/80 text-center font-mono text-sm text-amber-300">
              <MathView block math="\lim_{n \to \infty} a_n = L \iff \forall \varepsilon > 0, \; \exists N \in \mathbb{N}^*, \; \text{s.t.} \; \forall n > N \implies |a_n - L| < \varepsilon" />
            </div>

            {/* 4 Quantifiers Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 text-xs">
              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-amber-400 font-mono flex items-center gap-1">
                  <MathText text="1. $\forall \varepsilon > 0$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">任意精度距离</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="挑战者任意给出的精密度要求，代表数列各项离极限值 $L$ 所能接受的最大允许偏差。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-emerald-400 font-mono flex items-center gap-1">
                  <MathText text="2. $\exists N \in \mathbb{N}^*$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">临界正整数项数门槛</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="存在依赖于 $\varepsilon$ 的项数关卡 $N(\varepsilon)$，作为“有限项”与“无穷项”的分界线。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-sky-400 font-mono flex items-center gap-1">
                  <MathText text="3. $\forall n > N$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">无限长尾序列</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="代表从第 $N+1$ 项开始直到无穷远的所有项（包含了无限多个离散项）。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-rose-400 font-mono flex items-center gap-1">
                  <MathText text="4. $|a_n - L| < \varepsilon$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">“有限在外，无限在内”</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="除前 $N$ 个有限项外，其余无穷多项一个不漏地全部掉落并锁死在 $(L-\varepsilon, L+\varepsilon)$ 内部。" />
                </p>
              </div>
            </div>
          </div>

          {/* Slice 3 Interactive Animation Module */}
          <Slice3EpsilonNAnim />
        </div>
      )}

      {/* Tab Content 4: epsilon-X + Slice 4 Animation */}
      {activeTab === 'epsilon_x' && (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-6">
          <div className="border-b border-stone-200/80 pb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-amber-800" />
                <MathText text="无穷远函数极限 $\varepsilon-X$ 严密定义与逻辑阐述 ($x \to +\infty$)" />
              </h3>
              <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-mono font-semibold">
                Asymptotic Convergence at Infinity
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-1 font-sans">
              <MathText text="以函数 $f(x) = \frac{2x}{x + 1}$ 当 $x \to +\infty$ 时极限 $L = 2$ 为例进行渐近管道阻截交互。" />
            </p>
          </div>

          {/* Mathematical Definition Panel */}
          <div className="p-5 bg-stone-900 text-stone-100 rounded-2xl border border-stone-800 space-y-4 font-sans">
            <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                [ 严密数学形式化定义 ]
              </span>
              <span className="text-[11px] text-stone-400 font-mono">Horizontal Asymptote Representation</span>
            </div>

            {/* LaTeX Math Formula */}
            <div className="py-3 px-4 bg-stone-950/80 rounded-xl border border-stone-800/80 text-center font-mono text-sm text-amber-300">
              <MathView block math="\lim_{x \to +\infty} f(x) = L \iff \forall \varepsilon > 0, \; \exists X > 0, \; \text{s.t.} \; \forall x > X \implies |f(x) - L| < \varepsilon" />
            </div>

            {/* 4 Quantifiers Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 text-xs">
              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-amber-400 font-mono flex items-center gap-1">
                  <MathText text="1. $\forall \varepsilon > 0$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">渐近偏离带宽上限</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="挑战者任意指定的极小允许偏离距离 $\varepsilon$，定义了围绕水平渐近线 $y = L$ 的带状管道宽度。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-emerald-400 font-mono flex items-center gap-1">
                  <MathText text="2. $\exists X > 0$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">横坐标控点门槛</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="应战者可显式推算出临界控制界限正数 $X(\varepsilon)$，作为越过之后绝无反弹的安检门。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-sky-400 font-mono flex items-center gap-1">
                  <MathText text="3. $\forall x > X$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">右侧无穷远半平面</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="自变量 $x$ 向正无穷延伸过门槛 $X$ 后的所有连续区间。" />
                </p>
              </div>

              <div className="p-3 bg-stone-800/60 rounded-xl border border-stone-700/60 space-y-1">
                <div className="font-bold text-rose-400 font-mono flex items-center gap-1">
                  <MathText text="4. $|f(x) - L| < \varepsilon$" />
                </div>
                <div className="text-stone-300 font-semibold text-[11px]">渐近管道永不突破</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  <MathText text="曲线 $y = f(x)$ 从 $x > X$ 起永无例外地收敛并吸附于 $y = L$ 的 $\varepsilon$ 管道中。" />
                </p>
              </div>
            </div>
          </div>

          {/* Slice 4 Interactive Animation Module */}
          <Slice4EpsilonXAnim />
        </div>
      )}
    </div>
  );
};



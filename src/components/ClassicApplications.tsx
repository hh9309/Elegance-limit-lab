import React, { useState } from 'react';
import { MathView, MathText } from './MathView';
import { ApplicationTab } from '../types';
import { BookOpen, PieChart, Layers, Flame, Compass, RefreshCw, Film } from 'lucide-react';
import {
  CalculusAnim,
  TaylorAnim,
  PolygonAndZenoAnim,
  CompoundingAnim,
  KochSnowflakeAnim
} from './animations/ApplicationAnimations';

export const ClassicApplications: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ApplicationTab>('calculus');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-200/80 text-stone-800 border border-stone-300/80 rounded-full text-xs font-semibold mb-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-700" />
              <span>模块 4 · 极限思想经典应用库</span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 tracking-tight">
              从微积分建基、泰勒逼近到分形与悖论的几何图景与交互动画表达
            </h2>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
          <button
            onClick={() => setActiveTab('calculus')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'calculus'
                ? 'bg-stone-900 text-stone-100 border-stone-900 font-bold shadow-2xs'
                : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
            }`}
          >
            <div className="text-[11px] opacity-80 font-mono flex items-center justify-between">
              <span>01 应用</span>
              <Film className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-xs font-bold mt-0.5">庄子割棰与微积分建基</div>
          </button>

          <button
            onClick={() => setActiveTab('taylor')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'taylor'
                ? 'bg-stone-900 text-stone-100 border-stone-900 font-bold shadow-2xs'
                : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
            }`}
          >
            <div className="text-[11px] opacity-80 font-mono flex items-center justify-between">
              <span>02 应用</span>
              <Film className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-xs font-bold mt-0.5">高阶泰勒与级数逼近</div>
          </button>

          <button
            onClick={() => setActiveTab('polygon')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'polygon'
                ? 'bg-stone-900 text-stone-100 border-stone-900 font-bold shadow-2xs'
                : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
            }`}
          >
            <div className="text-[11px] opacity-80 font-mono flex items-center justify-between">
              <span>03 应用</span>
              <Film className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-xs font-bold mt-0.5">割圆术与芝诺悖论</div>
          </button>

          <button
            onClick={() => setActiveTab('compounding')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'compounding'
                ? 'bg-stone-900 text-stone-100 border-stone-900 font-bold shadow-2xs'
                : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
            }`}
          >
            <div className="text-[11px] opacity-80 font-mono flex items-center justify-between">
              <span>04 应用</span>
              <Film className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-xs font-bold mt-0.5">
              <MathText text="连续复利与自然底数 $e$" />
            </div>
          </button>

          <button
            onClick={() => setActiveTab('snowflake')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === 'snowflake'
                ? 'bg-stone-900 text-stone-100 border-stone-900 font-bold shadow-2xs'
                : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
            }`}
          >
            <div className="text-[11px] opacity-80 font-mono flex items-center justify-between">
              <span>05 应用</span>
              <Film className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-xs font-bold mt-0.5">科赫雪花分形极限</div>
          </button>
        </div>
      </div>

      {/* TAB 1: Calculus Foundations & Zhuangzi Stick Cutting */}
      {activeTab === 'calculus' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Zhuangzi One-foot Stick Cutting */}
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-300/80 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200/80 pb-2.5">
                <h3 className="font-bold text-stone-900 text-xs sm:text-sm flex items-center gap-2">
                  <Compass className="w-4 h-4 text-amber-800" />
                  <MathText text="庄子“一尺之棰”与数列极限" />
                </h3>
              </div>

              <p className="text-xs text-stone-700 leading-relaxed font-sans">
                <MathText text="“一尺之棰，日取其半，万世不竭”。单位正方形不断折半切割，每次取下 $\frac{1}{2^k}$，无限递缩几何级数收敛于 1。" />
              </p>

              <div className="p-2.5 bg-stone-900 text-stone-100 rounded-xl font-mono text-xs text-center space-y-1 border border-stone-800">
                <MathView block math={`\\lim_{k \\to \\infty} \\frac{1}{2^k} = 0, \\quad \\sum_{k=1}^\\infty \\frac{1}{2^k} = 1`} />
              </div>
            </div>

            {/* Riemann Sum Infinite Partition */}
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-300/80 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200/80 pb-2.5">
                <h3 className="font-bold text-stone-900 text-xs sm:text-sm flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-amber-800" />
                  <MathText text="黎曼和无限分割求面积" />
                </h3>
              </div>

              <p className="text-xs text-stone-700 leading-relaxed font-sans">
                <MathText text="计算 $f(x) = x^2$ 在 $[0, 1]$ 上的曲边梯形面积。矩形分割数 $n \to \infty$ 时，黎曼和收敛于定积分 $\frac{1}{3}$。" />
              </p>

              <div className="p-2.5 bg-stone-900 text-stone-100 rounded-xl font-mono text-xs text-center space-y-1 border border-stone-800">
                <MathView block math={`\\lim_{n \\to \\infty} \\sum_{i=1}^n f(\\xi_i) \\Delta x = \\int_0^1 x^2 dx = \\frac{1}{3}`} />
              </div>
            </div>
          </div>

          {/* Calculus Animation Component */}
          <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-800" />
                <span>应用 1 动态动画演示：庄子“一尺之棰”切割 & 黎曼矩形和</span>
              </h3>
              <span className="text-xs font-mono text-stone-500">Interactive Visualizer</span>
            </div>
            <CalculusAnim />
          </div>
        </div>
      )}

      {/* TAB 2: Taylor Series & Polynomial Approximation */}
      {activeTab === 'taylor' && (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/80 pb-4">
            <div>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-800" />
                泰勒多项式高阶局部逼近
              </h3>
              <p className="text-xs text-stone-600 mt-0.5 font-sans">
                用无穷多项式的局部极限逼近复杂超越函数。
              </p>
            </div>
          </div>

          {/* Taylor Animation Component */}
          <div className="bg-white rounded-xl p-4 border border-stone-200/90 shadow-2xs">
            <TaylorAnim />
          </div>
        </div>
      )}

      {/* TAB 3: Polygon Pi & Zeno's Paradox */}
      {activeTab === 'polygon' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Liu Hui Circle Approximation */}
            <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2 border-b border-stone-200/80 pb-2">
                <Compass className="w-4 h-4 text-amber-800" />
                <MathText text="刘徽割圆术与正 $n$ 边形逼近 $\pi$" />
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed font-sans">
                <MathText text="内接正 $n$ 边形周长 $P_n = n \cdot 2R \sin(\pi/n)$。当 $n \to \infty$ 时，周长极限收敛于圆周长 $2\pi R$，即 $\lim_{n \to \infty} n \sin(\pi/n) = \pi$。" />
              </p>
              <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-xs text-center border border-stone-800">
                <MathView block math={`\\pi = \\lim_{n \\to \\infty} \\frac{n}{2} \\sin\\left(\\frac{2\\pi}{n}\\right) = 3.14159265...`} />
              </div>
            </div>

            {/* Zeno's Paradox */}
            <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2 border-b border-stone-200/80 pb-2">
                <RefreshCw className="w-4 h-4 text-amber-800" />
                芝诺追龟悖论与无穷等比级数和
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed font-sans">
                <MathText text="阿基里斯追赶乌龟，看似需要经过无穷个时间间隔 $t_0, t_0/2, t_0/4, \dots$。古代哲学误以为“无穷步骤必然耗费无限时间”，然而无穷级数和的极限是收敛的有限时间！" />
              </p>
              <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80 text-xs text-amber-950 font-mono space-y-1">
                <div><MathView math="S = t_0 + \frac{t_0}{2} + \frac{t_0}{4} + \dots + \frac{t_0}{2^n} + \dots" /></div>
                <div className="text-amber-900 font-bold"><MathView math="S = \lim_{n \to \infty} \sum_{k=0}^n \frac{t_0}{2^k} = 2t_0" /> (有限总时间!)</div>
              </div>
            </div>
          </div>

          {/* Polygon & Zeno Animation Component */}
          <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-800" />
                <span>应用 3 动态动画演示：正多边形割圆 & 芝诺二分法收敛</span>
              </h3>
            </div>
            <PolygonAndZenoAnim />
          </div>
        </div>
      )}

      {/* TAB 4: Continuous Compounding e */}
      {activeTab === 'compounding' && (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-6">
          <div className="border-b border-stone-200/80 pb-3">
            <h3 className="text-base font-bold text-stone-900">
              <MathText text="无限计息间隔与自然底数 $e$" />
            </h3>
            <p className="text-xs text-stone-600 mt-1 font-sans">
              <MathText text="若年利率为 100%，将 1 年分割为 $n$ 个计息周期，终值增长因子为 $(1 + 1/n)^n$。" />
            </p>
          </div>

          <div className="p-4 bg-stone-900 text-stone-100 rounded-xl font-mono text-xs text-center space-y-2 border border-stone-800">
            <MathView block math={`e = \\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n \\approx 2.718281828...`} />
          </div>

          {/* Compounding Animation Component */}
          <CompoundingAnim />
        </div>
      )}

      {/* TAB 5: Koch Snowflake Fractal */}
      {activeTab === 'snowflake' && (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-6">
          <div className="border-b border-stone-200/80 pb-3">
            <h3 className="text-base font-bold text-stone-900">
              科赫雪花分形：无限周长与有限面积极限
            </h3>
            <p className="text-xs text-stone-600 mt-1 font-sans">
              <MathText text="每一轮迭代，在每条边中间突出一个正三角形，周长按 $4/3$ 比例无限膨胀，而面积被严格包络收敛！" />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 bg-amber-50/70 border border-amber-200/80 text-amber-950 rounded-xl space-y-1 font-sans">
              <div className="font-bold text-amber-900">周长极限：</div>
              <div className="font-mono"><MathView math="P_k = P_0 \cdot \left(\frac{4}{3}\right)^k \implies \lim_{k \to \infty} P_k = \infty" /></div>
              <div className="text-[11px] text-amber-800 font-sans mt-1">（周长趋于发散至无穷大）</div>
            </div>

            <div className="p-4 bg-emerald-50/80 border border-emerald-300/80 text-emerald-950 rounded-xl space-y-1 font-sans">
              <div className="font-bold text-emerald-900">面积极限：</div>
              <div className="font-mono"><MathView math="A_k = A_0 \cdot \left(1 + \frac{1}{3} \sum_{j=1}^k \left(\frac{4}{9}\right)^j\right) \implies \lim_{k \to \infty} A_k = \frac{8}{5} A_0" /></div>
              <div className="text-[11px] text-emerald-800 font-sans mt-1">（面积收敛于初始正三角形的 1.6 倍！）</div>
            </div>
          </div>

          {/* Koch Snowflake Animation Component */}
          <KochSnowflakeAnim />
        </div>
      )}
    </div>
  );
};



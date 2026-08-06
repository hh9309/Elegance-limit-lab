import React, { useState, useEffect } from 'react';
import { MathView, MathText } from '../MathView';
import { Play, Pause, RotateCcw, Flame, PieChart, Layers, Compass, RefreshCw, Layers3, Activity } from 'lucide-react';

/* ========================================================================
   APPLICATION 1 ANIMATION: 导数与定积分极限 (Secant/Tangent & Riemann Sum)
   ======================================================================== */
export const CalculusAnim: React.FC = () => {
  const [subTab, setSubTab] = useState<'zhuangzi' | 'riemann'>('zhuangzi');

  // Zhuangzi state
  const [stickStep, setStickStep] = useState<number>(4);
  const [isStickPlaying, setIsStickPlaying] = useState<boolean>(false);

  // Riemann state
  const [riemannN, setRiemannN] = useState<number>(8);
  const [isRiemannPlaying, setIsRiemannPlaying] = useState<boolean>(false);

  // Auto-play Zhuangzi
  useEffect(() => {
    if (isStickPlaying) {
      const timer = setInterval(() => {
        setStickStep((prev) => (prev >= 10 ? 1 : prev + 1));
      }, 750);
      return () => clearInterval(timer);
    }
  }, [isStickPlaying]);

  // Auto-play riemann
  useEffect(() => {
    if (isRiemannPlaying) {
      const timer = setInterval(() => {
        setRiemannN((prev) => {
          if (prev >= 64) return 2;
          return prev * 2;
        });
      }, 500);
      return () => clearInterval(timer);
    }
  }, [isRiemannPlaying]);

  // Zhuangzi cutting calculation
  const getZhuangziData = (step: number) => {
    const rects: Array<{ id: number; x: number; y: number; w: number; h: number; frac: string; val: number }> = [];
    let curX = 0;
    let curY = 0;
    let curW = 220;
    let curH = 220;

    for (let i = 1; i <= step; i++) {
      if (i % 2 === 1) {
        // Vertical cut
        const halfW = curW / 2;
        rects.push({
          id: i,
          x: curX,
          y: curY,
          w: halfW,
          h: curH,
          frac: `1/${Math.pow(2, i)}`,
          val: 1 / Math.pow(2, i),
        });
        curX += halfW;
        curW = halfW;
      } else {
        // Horizontal cut
        const halfH = curH / 2;
        rects.push({
          id: i,
          x: curX,
          y: curY,
          w: curW,
          h: halfH,
          frac: `1/${Math.pow(2, i)}`,
          val: 1 / Math.pow(2, i),
        });
        curY += halfH;
        curH = halfH;
      }
    }

    const remaining = {
      x: curX,
      y: curY,
      w: curW,
      h: curH,
      frac: `1/${Math.pow(2, step)}`,
      val: 1 / Math.pow(2, step),
    };

    const currentTerm = 1 / Math.pow(2, step);
    const sumVal = 1 - currentTerm;

    return { rects, remaining, currentTerm, sumVal };
  };

  const zhuangziData = getZhuangziData(stickStep);
  const colors = ['#f59e0b', '#10b981', '#38bdf8', '#8b5cf6', '#ec4899', '#f43f5e', '#06b6d4', '#84cc16', '#a855f7', '#eab308'];

  // Calculations for Riemann: f(x) = x^2 over [0,1]
  const riemannSum = ((riemannN + 1) * (2 * riemannN + 1)) / (6 * riemannN * riemannN);

  const svgW = 340;
  const svgH = 210;

  // SVG Coordinates for Riemann (x in [0, 1.1], y in [0, 1.2])
  const mapRieX = (x: number) => (x / 1.1) * (svgW - 40) + 25;
  const mapRieY = (y: number) => svgH - (y / 1.2) * (svgH - 30) - 15;

  return (
    <div className="space-y-4">
      {/* Mode Toggle Switch */}
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSubTab('zhuangzi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subTab === 'zhuangzi'
                ? 'bg-amber-900 text-stone-100 shadow-2xs'
                : 'bg-stone-200/70 text-stone-700 hover:bg-stone-300/70'
            }`}
          >
            庄子“一尺之棰” (正方形切割)
          </button>
          <button
            onClick={() => setSubTab('riemann')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subTab === 'riemann'
                ? 'bg-amber-900 text-stone-100 shadow-2xs'
                : 'bg-stone-200/70 text-stone-700 hover:bg-stone-300/70'
            }`}
          >
            黎曼和无限分割 (定积分)
          </button>
        </div>
      </div>

      {subTab === 'zhuangzi' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2 bg-stone-950 rounded-xl p-4 border border-stone-800 flex flex-col items-center justify-center min-h-[230px]">
            <div className="relative border-2 border-stone-700 rounded-lg overflow-hidden bg-stone-900 shadow-inner">
              <svg width={220} height={220} className="block">
                {/* Render cut rectangles */}
                {zhuangziData.rects.map((r, idx) => (
                  <g key={r.id}>
                    <rect
                      x={r.x}
                      y={r.y}
                      width={r.w}
                      height={r.h}
                      fill={colors[(r.id - 1) % colors.length]}
                      fillOpacity={0.65}
                      stroke="#ffffff"
                      strokeWidth={1}
                      className="transition-all duration-300"
                    />
                    {r.w >= 24 && r.h >= 14 && (
                      <text
                        x={r.x + r.w / 2}
                        y={r.y + r.h / 2}
                        fill="#ffffff"
                        fontSize={r.w < 40 || r.h < 20 ? "9" : "11"}
                        fontWeight="bold"
                        fontFamily="monospace"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {r.frac}
                      </text>
                    )}
                  </g>
                ))}

                {/* Remaining un-cut piece */}
                <rect
                  x={zhuangziData.remaining.x}
                  y={zhuangziData.remaining.y}
                  width={zhuangziData.remaining.w}
                  height={zhuangziData.remaining.h}
                  fill="rgba(244, 63, 94, 0.25)"
                  stroke="#f43f5e"
                  strokeWidth={1.5}
                  strokeDasharray="3 2"
                  className="animate-pulse"
                />
              </svg>
            </div>

            <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-3 font-sans">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-500/80" /> <MathText text={`已切割面积和 $S_{${stickStep}}$`} />
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-rose-500/80 border border-dashed border-rose-400" /> <MathText text={`余棰 $\\frac{1}{2^{${stickStep}}}$`} />
              </span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-stone-100/80 rounded-xl border border-stone-200/90 space-y-2">
              <div className="flex justify-between font-semibold">
                <span>切割次数 $k$ (日取其半):</span>
                <span className="font-mono text-amber-900 font-bold">{stickStep} 次</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={stickStep}
                onChange={(e) => {
                  setIsStickPlaying(false);
                  setStickStep(parseInt(e.target.value));
                }}
                className="w-full accent-amber-800 cursor-pointer"
              />
              <button
                onClick={() => setIsStickPlaying(!isStickPlaying)}
                className="w-full py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer"
              >
                {isStickPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
                <span>{isStickPlaying ? '暂停切割' : '自动日取其半演进'}</span>
              </button>
            </div>

            <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1.5 border border-stone-800">
              <div className="text-amber-400 font-serif font-semibold border-b border-stone-800 pb-1">
                “一尺之棰，日取其半，万世不竭”
              </div>
              <div className="flex justify-between text-stone-300">
                <span><MathText text="第 $k$ 次所取 $a_k$:" /></span>
                <span className="text-sky-400 font-bold">{zhuangziData.currentTerm.toFixed(6)}</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span><MathText text="前 $k$ 项累积和 $S_k$:" /></span>
                <span className="text-amber-300 font-bold">{zhuangziData.sumVal.toFixed(6)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold pt-1 border-t border-stone-800">
                <span><MathText text="级数收敛极限 $S$:" /></span>
                <span>1.000000</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'riemann' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
            <svg width={svgW} height={svgH} className="overflow-visible">
              {/* Riemann Rectangles */}
              {Array.from({ length: riemannN }, (_, i) => {
                const xRight = (i + 1) / riemannN;
                const xLeft = i / riemannN;
                const h = xRight * xRight;

                const xPx = mapRieX(xLeft);
                const wPx = mapRieX(xRight) - xPx;
                const yPx = mapRieY(h);
                const hPx = mapRieY(0) - yPx;

                return (
                  <rect
                    key={i}
                    x={xPx}
                    y={yPx}
                    width={wPx}
                    height={hPx}
                    fill="rgba(245, 158, 11, 0.3)"
                    stroke="rgba(245, 158, 11, 0.8)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Curve y = x^2 on [0,1] */}
              <path
                d={`M ${Array.from({ length: 40 }, (_, i) => {
                  const x = i / 39;
                  return `${mapRieX(x).toFixed(1)},${mapRieY(x * x).toFixed(1)}`;
                }).join(' L ')}`}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
              />

              {/* Base axis */}
              <line x1={mapRieX(0)} y1={mapRieY(0)} x2={mapRieX(1)} y2={mapRieY(0)} stroke="#ffffff" strokeWidth="1.5" />
            </svg>

            <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-sky-400" /> 被积函数 $y=x^2$</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 bg-amber-500/40 border border-amber-500" /> 分割矩形和 ($n={riemannN}$)</span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-stone-100/80 rounded-xl border border-stone-200/90 space-y-2">
              <div className="flex justify-between font-semibold">
                <span>分割矩形数 $n$:</span>
                <span className="font-mono text-amber-900">{riemannN}</span>
              </div>
              <input
                type="range"
                min="2"
                max="64"
                step="2"
                value={riemannN}
                onChange={(e) => {
                  setIsRiemannPlaying(false);
                  setRiemannN(parseInt(e.target.value));
                }}
                className="w-full accent-amber-800 cursor-pointer"
              />
              <button
                onClick={() => setIsRiemannPlaying(!isRiemannPlaying)}
                className="w-full py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer"
              >
                {isRiemannPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
                <span>{isRiemannPlaying ? '暂停分割' : '倍增无限分割演进'}</span>
              </button>
            </div>

            <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1 border border-stone-800">
              <div className="text-stone-400 font-sans">定积分逼近度：</div>
              <div className="flex justify-between">
                <span>右黎曼和 $S_n$:</span>
                <span className="text-amber-400 font-bold">{riemannSum.toFixed(6)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold pt-1 border-t border-stone-800">
                <span>准确定积分 $1/3$:</span>
                <span>0.333333</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


/* ========================================================================
   APPLICATION 2 ANIMATION: 泰勒多项式高阶局部逼近 (Taylor Polynomials)
   ======================================================================== */
export const TaylorAnim: React.FC = () => {
  const [funcKey, setFuncKey] = useState<'sin' | 'cos' | 'exp'>('sin');
  const [degree, setDegree] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Auto increase degree
  useEffect(() => {
    if (isPlaying) {
      const timer = setInterval(() => {
        setDegree((prev) => (prev >= 11 ? 1 : prev + 2));
      }, 700);
      return () => clearInterval(timer);
    }
  }, [isPlaying]);

  // Factorial helper
  const fact = (n: number): number => {
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  };

  // Evaluate function f(x)
  const evalExact = (x: number): number => {
    if (funcKey === 'sin') return Math.sin(x);
    if (funcKey === 'cos') return Math.cos(x);
    return Math.exp(x);
  };

  // Evaluate Taylor polynomial P_N(x) at x=0
  const evalTaylor = (x: number, deg: number): number => {
    let sum = 0;
    if (funcKey === 'sin') {
      for (let k = 0; k <= Math.floor(deg / 2); k++) {
        const term = (Math.pow(-1, k) * Math.pow(x, 2 * k + 1)) / fact(2 * k + 1);
        sum += term;
      }
    } else if (funcKey === 'cos') {
      for (let k = 0; k <= Math.floor(deg / 2); k++) {
        const term = (Math.pow(-1, k) * Math.pow(x, 2 * k)) / fact(2 * k);
        sum += term;
      }
    } else {
      // e^x
      for (let k = 0; k <= deg; k++) {
        sum += Math.pow(x, k) / fact(k);
      }
    }
    return sum;
  };

  // SVG Coordinates mapping x in [-3.5, 3.5], y in [-2.5, 2.5]
  const svgW = 340;
  const svgH = 210;
  const mapX = (x: number) => ((x + 3.5) / 7.0) * svgW;
  const mapY = (y: number) => svgH - ((y + 2.5) / 5.0) * svgH;

  // Exact function path
  const exactPts: string[] = [];
  const taylorPts: string[] = [];
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const x = -3.5 + (i / steps) * 7.0;
    const yE = evalExact(x);
    const yT = evalTaylor(x, degree);

    exactPts.push(`${mapX(x).toFixed(1)},${mapY(Math.max(-3, Math.min(3, yE))).toFixed(1)}`);
    taylorPts.push(`${mapX(x).toFixed(1)},${mapY(Math.max(-3, Math.min(3, yT))).toFixed(1)}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/80 p-3 rounded-xl border border-stone-200/90 text-xs">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-stone-800">目标超越函数:</span>
          <button
            onClick={() => setFuncKey('sin')}
            className={`px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer ${
              funcKey === 'sin' ? 'bg-amber-900 text-stone-100' : 'bg-stone-200 text-stone-800'
            }`}
          >
            sin(x)
          </button>
          <button
            onClick={() => setFuncKey('cos')}
            className={`px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer ${
              funcKey === 'cos' ? 'bg-amber-900 text-stone-100' : 'bg-stone-200 text-stone-800'
            }`}
          >
            cos(x)
          </button>
          <button
            onClick={() => setFuncKey('exp')}
            className={`px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer ${
              funcKey === 'exp' ? 'bg-amber-900 text-stone-100' : 'bg-stone-200 text-stone-800'
            }`}
          >
            e^x
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <span className="font-semibold text-stone-800">展开阶数 $N$:</span>
          <span className="font-mono font-bold text-amber-900 w-8">{degree} 阶</span>
          <input
            type="range"
            min="1"
            max="11"
            step={funcKey === 'exp' ? 1 : 2}
            value={degree}
            onChange={(e) => {
              setIsPlaying(false);
              setDegree(parseInt(e.target.value));
            }}
            className="w-24 accent-amber-800 cursor-pointer"
          />
        </div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
          <span>{isPlaying ? '暂停高阶扩展' : '高阶展开演进'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
          <svg width={svgW} height={svgH} className="overflow-visible">
            {/* Axis Lines */}
            <line x1="0" y1={mapY(0)} x2={svgW} y2={mapY(0)} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <line x1={mapX(0)} y1="0" x2={mapX(0)} y2={svgH} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />

            {/* Exact Curve (Cyan) */}
            <path d={`M ${exactPts.join(' L ')}`} fill="none" stroke="#38bdf8" strokeWidth="2.5" />

            {/* Taylor Polynomial Curve (Amber/Gold) */}
            <path d={`M ${taylorPts.join(' L ')}`} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 2" />

            {/* Expansion origin point (0, f(0)) */}
            <circle cx={mapX(0)} cy={mapY(evalExact(0))} r="5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
          </svg>

          <div className="flex items-center justify-center space-x-5 text-[11px] text-stone-300 mt-2 font-sans">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-sky-400" /> <MathText text="原超越函数 $f(x)$" /></span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-amber-400 border-b border-dashed" /> <MathText text={`${degree} 阶泰勒多项式 $P_{${degree}}(x)$`} /></span>
          </div>
        </div>

        <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-xl space-y-2 text-stone-900 text-xs">
          <div className="font-bold text-amber-950 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-amber-700" />
            <span>高阶局部逼近规律</span>
          </div>
          <p className="text-[11px] text-stone-700 leading-relaxed font-sans">
            阶数 $N$ 越高，多项式在 $x=0$ 展开点周围贴合原函数的范围就越广泛。对于 $\sin x$ 和 $e^x$，当 $N \to \infty$ 时全域收敛！
          </p>
        </div>
      </div>
    </div>
  );
};


/* ========================================================================
   APPLICATION 3 ANIMATION: 割圆术与芝诺追龟 (Polygon & Zeno's Race)
   ======================================================================== */
export const PolygonAndZenoAnim: React.FC = () => {
  const [mode, setMode] = useState<'polygon' | 'zeno'>('polygon');

  // Polygon state
  const [polygonN, setPolygonN] = useState<number>(6);
  const [isPolyPlaying, setIsPolyPlaying] = useState<boolean>(false);

  // Zeno state
  const [stepK, setStepK] = useState<number>(0);
  const [isZenoPlaying, setIsZenoPlaying] = useState<boolean>(false);

  // Auto poly
  useEffect(() => {
    if (isPolyPlaying) {
      const timer = setInterval(() => {
        setPolygonN((prev) => (prev >= 96 ? 6 : prev * 2));
      }, 600);
      return () => clearInterval(timer);
    }
  }, [isPolyPlaying]);

  // Auto zeno
  useEffect(() => {
    if (isZenoPlaying) {
      const timer = setInterval(() => {
        setStepK((prev) => (prev >= 5 ? 0 : prev + 1));
      }, 750);
      return () => clearInterval(timer);
    }
  }, [isZenoPlaying]);

  // Polygon calculation
  const estPi = (polygonN / 2) * Math.sin((2 * Math.PI) / polygonN);

  // Zeno calculation
  // Achilles starts at 0, Tortoise starts at 100
  // Step k: gap = 100 * (0.1)^k
  const gapK = 100 * Math.pow(0.1, stepK);
  // Total time = 10 * (1 - 0.1^(k+1)) / (1 - 0.1) = 11.111... * (1 - 0.1^(k+1))
  const timeK = 11.111111 * (1 - Math.pow(0.1, stepK + 1));

  // SVG Coordinates for Polygon
  const svgW = 340;
  const svgH = 210;
  const cx = svgW / 2;
  const cy = svgH / 2;
  const radius = 80;

  // Polygon vertices
  const polyPts: string[] = [];
  for (let i = 0; i < polygonN; i++) {
    const angle = (i * 2 * Math.PI) / polygonN - Math.PI / 2;
    const px = cx + radius * Math.cos(angle);
    const py = cy + radius * Math.sin(angle);
    polyPts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setMode('polygon')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'polygon'
                ? 'bg-amber-900 text-stone-100 shadow-2xs'
                : 'bg-stone-200/70 text-stone-700 hover:bg-stone-300/70'
            }`}
          >
            割圆术与正 n 边形
          </button>
          <button
            onClick={() => setMode('zeno')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'zeno'
                ? 'bg-amber-900 text-stone-100 shadow-2xs'
                : 'bg-stone-200/70 text-stone-700 hover:bg-stone-300/70'
            }`}
          >
            芝诺追龟悖论
          </button>
        </div>
      </div>

      {mode === 'polygon' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
            <svg width={svgW} height={svgH} className="overflow-visible">
              {/* Reference Circle */}
              <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Inscribed Regular Polygon */}
              <polygon points={polyPts.join(' ')} fill="rgba(245, 158, 11, 0.2)" stroke="#f59e0b" strokeWidth="2" />

              {/* Center point */}
              <circle cx={cx} cy={cy} r="3" fill="#ffffff" />
            </svg>

            <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-sky-400 border-b border-dashed" /> 基准圆</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 bg-amber-500/30 border border-amber-500" /> 内接正 {polygonN} 边形</span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-stone-100/80 rounded-xl border border-stone-200/90 space-y-2">
              <div className="flex justify-between font-semibold">
                <span>边数 $n$:</span>
                <span className="font-mono text-amber-900">{polygonN}</span>
              </div>
              <input
                type="range"
                min="6"
                max="96"
                step="6"
                value={polygonN}
                onChange={(e) => {
                  setIsPolyPlaying(false);
                  setPolygonN(parseInt(e.target.value));
                }}
                className="w-full accent-amber-800 cursor-pointer"
              />
              <button
                onClick={() => setIsPolyPlaying(!isPolyPlaying)}
                className="w-full py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer"
              >
                {isPolyPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
                <span>{isPolyPlaying ? '暂停倍增' : '割圆术倍增演进'}</span>
              </button>
            </div>

            <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1 border border-stone-800">
              <div className="text-stone-400 font-sans">割圆术估值：</div>
              <div className="flex justify-between">
                <span>推估 $\pi$:</span>
                <span className="text-amber-400 font-bold">{estPi.toFixed(6)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold pt-1 border-t border-stone-800">
                <span>标准 $\pi$:</span>
                <span>3.141593</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2 bg-stone-950 rounded-xl p-4 border border-stone-800 flex flex-col justify-between space-y-4">
            <div className="text-stone-300 font-sans text-xs font-bold border-b border-stone-800 pb-2 flex justify-between">
              <span>芝诺追龟 Track (第 {stepK} 轮追赶)</span>
              <span className="text-amber-400 font-mono">间距 Δd = {gapK.toFixed(4)} m</span>
            </div>

            {/* Visual Track */}
            <div className="relative w-full h-16 bg-stone-900 rounded-lg border border-stone-800 p-2 flex items-center">
              {/* Track Line */}
              <div className="w-full h-1 bg-stone-700 relative">
                {/* Achilles Position */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-amber-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-stone-950 transition-all duration-300"
                  style={{ left: `${Math.min(92, (100 - gapK) * 0.9)}%` }}
                >
                  A
                </div>

                {/* Tortoise Position */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-stone-950 transition-all duration-300"
                  style={{ left: `${Math.min(96, 90)}%` }}
                >
                  T
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center text-[11px] text-stone-400 font-sans">
              <span>阿基里斯 A (黄色)</span>
              <span>乌龟 T (绿色)</span>
              <span className="text-emerald-400 font-mono font-bold">总用时 $t = {timeK.toFixed(4)}$ s</span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-stone-100/80 rounded-xl border border-stone-200/90 space-y-2">
              <div className="flex justify-between font-semibold">
                <span>追赶轮次 $k$:</span>
                <span className="font-mono text-amber-900">{stepK} 轮</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="1"
                value={stepK}
                onChange={(e) => {
                  setIsZenoPlaying(false);
                  setStepK(parseInt(e.target.value));
                }}
                className="w-full accent-amber-800 cursor-pointer"
              />
              <button
                onClick={() => setIsZenoPlaying(!isZenoPlaying)}
                className="w-full py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer"
              >
                {isZenoPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
                <span>{isZenoPlaying ? '暂停追赶' : '追赶过程演进'}</span>
              </button>
            </div>

            <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1 border border-stone-800">
              <div className="text-stone-400 font-sans">级数收敛结论：</div>
              <div className="text-amber-400 font-bold">
                <MathView math="S = \sum 10 \cdot 0.1^j = 11.111\dots \text{s}" />
              </div>
              <p className="text-[10px] text-stone-400 font-sans pt-1">
                无穷个步进时间之和为收敛的有限值！
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


/* ========================================================================
   APPLICATION 4 ANIMATION: 连续复利与自然底数 e (Compounding Steps & Curve)
   ======================================================================== */
export const CompoundingAnim: React.FC = () => {
  const [compoundN, setCompoundN] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Auto compound growth
  useEffect(() => {
    if (isPlaying) {
      const timer = setInterval(() => {
        setCompoundN((prev) => (prev >= 365 ? 1 : prev === 1 ? 2 : prev === 2 ? 4 : prev === 4 ? 12 : prev === 12 ? 52 : 365));
      }, 700);
      return () => clearInterval(timer);
    }
  }, [isPlaying]);

  const valueN = Math.pow(1 + 1 / compoundN, compoundN);

  // SVG Coordinates for staircase growth
  const svgW = 340;
  const svgH = 200;
  const mapX = (t: number) => t * (svgW - 40) + 20;
  const mapY = (v: number) => svgH - ((v - 0.8) / 2.2) * (svgH - 30) - 15;

  // Staircase path
  const stairPts: string[] = [];
  const periods = Math.min(24, compoundN);
  for (let i = 0; i <= periods; i++) {
    const t = i / periods;
    const val = Math.pow(1 + 1 / compoundN, i * (compoundN / periods));

    const px = mapX(t);
    const py = mapY(val);

    if (i === 0) {
      stairPts.push(`M ${px},${py}`);
    } else {
      const prevPx = mapX((i - 1) / periods);
      stairPts.push(`H ${px} V ${py}`);
    }
  }

  // Continuous e^t curve
  const eCurvePts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const val = Math.exp(t);
    eCurvePts.push(`${mapX(t).toFixed(1)},${mapY(val).toFixed(1)}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/80 p-3 rounded-xl border border-stone-200/90 text-xs">
        <div className="flex items-center space-x-3">
          <span className="font-semibold text-stone-800">年计息分割次数 $n$:</span>
          <span className="font-mono font-bold text-amber-900 w-12">{compoundN} 次</span>
          <input
            type="range"
            min="1"
            max="365"
            step="1"
            value={compoundN}
            onChange={(e) => {
              setIsPlaying(false);
              setCompoundN(parseInt(e.target.value));
            }}
            className="w-32 accent-amber-800 cursor-pointer"
          />
        </div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
          <span>{isPlaying ? '暂停频次扩展' : '连续复利演进'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
          <svg width={svgW} height={svgH} className="overflow-visible">
            {/* Continuous e^t Curve (Amber) */}
            <path d={`M ${eCurvePts.join(' L ')}`} fill="none" stroke="#f59e0b" strokeWidth="2.5" />

            {/* Discrete Staircase Path (Cyan) */}
            <path d={stairPts.join(' ')} fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" />

            {/* Target Limit e point (1, e) */}
            <circle cx={mapX(1)} cy={mapY(Math.E)} r="5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
          </svg>

          <div className="flex items-center justify-center space-x-5 text-[11px] text-stone-300 mt-2 font-sans">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-sky-400 border-b border-dashed" /> 离散计息阶梯 ($n={compoundN}$)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-amber-400" /> 连续复利极限 $y = e^t$</span>
          </div>
        </div>

        <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-xl space-y-2 text-stone-900 text-xs font-mono">
          <div className="font-bold text-amber-950 font-sans">复利终值极限：</div>
          <div className="flex justify-between border-b border-amber-200/80 pb-1">
            <span>$(1 + 1/n)^n$:</span>
            <span className="text-amber-900 font-bold">{valueN.toFixed(6)}</span>
          </div>
          <div className="flex justify-between text-emerald-950 font-bold pt-1">
            <span>自然底数 $e$:</span>
            <span>2.718282</span>
          </div>
        </div>
      </div>
    </div>
  );
};


/* ========================================================================
   APPLICATION 5 ANIMATION: 科赫雪花分形 (Koch Snowflake Fractal)
   ======================================================================== */
export const KochSnowflakeAnim: React.FC = () => {
  const [stepK, setStepK] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Auto increase step
  useEffect(() => {
    if (isPlaying) {
      const timer = setInterval(() => {
        setStepK((prev) => (prev >= 4 ? 0 : prev + 1));
      }, 900);
      return () => clearInterval(timer);
    }
  }, [isPlaying]);

  // Koch curve recursive vertex generation
  const getKochVertices = (k: number): Array<[number, number]> => {
    // Initial equilateral triangle
    const cx = 170;
    const cy = 115;
    const r = 75;

    let pts: Array<[number, number]> = [
      [cx + r * Math.cos(-Math.PI / 2), cy + r * Math.sin(-Math.PI / 2)],
      [cx + r * Math.cos(-Math.PI / 2 + (2 * Math.PI) / 3), cy + r * Math.sin(-Math.PI / 2 + (2 * Math.PI) / 3)],
      [cx + r * Math.cos(-Math.PI / 2 + (4 * Math.PI) / 3), cy + r * Math.sin(-Math.PI / 2 + (4 * Math.PI) / 3)],
    ];

    for (let iter = 0; iter < k; iter++) {
      const nextPts: Array<[number, number]> = [];
      for (let i = 0; i < pts.length; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];

        const dx = p2[0] - p1[0];
        const dy = p2[1] - p1[1];

        const a: [number, number] = [p1[0] + dx / 3, p1[1] + dy / 3];
        const c: [number, number] = [p1[0] + (2 * dx) / 3, p1[1] + (2 * dy) / 3];

        // Peak point b rotated by -60 degrees
        const bx = a[0] + (dx / 3) * Math.cos(-Math.PI / 3) - (dy / 3) * Math.sin(-Math.PI / 3);
        const by = a[1] + (dx / 3) * Math.sin(-Math.PI / 3) + (dy / 3) * Math.cos(-Math.PI / 3);
        const b: [number, number] = [bx, by];

        nextPts.push(p1, a, b, c);
      }
      pts = nextPts;
    }

    return pts;
  };

  const polyPts = getKochVertices(stepK).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  // Metrics
  const edgeCount = 3 * Math.pow(4, stepK);
  const perimeterFactor = Math.pow(4 / 3, stepK);
  let areaFactorSum = 0;
  for (let j = 1; j <= stepK; j++) {
    areaFactorSum += Math.pow(4 / 9, j);
  }
  const areaFactor = 1 + (1 / 3) * areaFactorSum;

  const svgW = 340;
  const svgH = 210;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/80 p-3 rounded-xl border border-stone-200/90 text-xs">
        <div className="flex items-center space-x-3">
          <span className="font-semibold text-stone-800">迭代层级 $k$:</span>
          <span className="font-mono font-bold text-amber-900 w-10">{stepK} 阶</span>
          <input
            type="range"
            min="0"
            max="4"
            step="1"
            value={stepK}
            onChange={(e) => {
              setIsPlaying(false);
              setStepK(parseInt(e.target.value));
            }}
            className="w-28 accent-amber-800 cursor-pointer"
          />
        </div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
          <span>{isPlaying ? '暂停分形' : '科赫分形演进'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
          <svg width={svgW} height={svgH} className="overflow-visible">
            <polygon points={polyPts} fill="rgba(245, 158, 11, 0.2)" stroke="#f59e0b" strokeWidth="1.5" />
          </svg>

          <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
            <span>总边数: <strong className="text-amber-400 font-mono">{edgeCount}</strong></span>
          </div>
        </div>

        <div className="space-y-2 text-xs font-mono">
          <div className="p-3 bg-amber-50/80 border border-amber-200/90 rounded-xl space-y-1 text-stone-900 font-sans">
            <div className="font-bold text-amber-950">周长发散极限：</div>
            <div className="font-mono text-amber-900 font-bold">$P_k = P_0 \cdot {perimeterFactor.toFixed(3)} \to \infty$</div>
          </div>

          <div className="p-3 bg-emerald-50/80 border border-emerald-200/90 rounded-xl space-y-1 text-emerald-950 font-sans">
            <div className="font-bold text-emerald-950">面积收敛极限：</div>
            <div className="font-mono text-emerald-900 font-bold">$A_k = A_0 \cdot {areaFactor.toFixed(3)} \to 1.6 A_0$</div>
          </div>
        </div>
      </div>
    </div>
  );
};

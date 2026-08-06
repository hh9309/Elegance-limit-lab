import React, { useState, useEffect, useRef } from 'react';
import { MathView, MathText } from '../MathView';
import { Play, Pause, RotateCcw, ZoomIn, CheckCircle2, AlertTriangle, ArrowRight, Activity } from 'lucide-react';

/* ========================================================================
   SLICE 1 ANIMATION: 以直代曲与局部线性化 (Local Linearity & Zoom)
   ======================================================================== */
export const Slice1PhilosophyAnim: React.FC = () => {
  const [zoom, setZoom] = useState<number>(1); // 1x to 40x
  const [deltaX, setDeltaX] = useState<number>(0.8); // 0.05 to 1.5
  const [isAutoZooming, setIsAutoZooming] = useState<boolean>(false);
  const animationRef = useRef<number | null>(null);

  // Auto-zoom animation loop
  useEffect(() => {
    if (isAutoZooming) {
      let direction = 1;
      const interval = setInterval(() => {
        setZoom((prev) => {
          if (prev >= 35) direction = -1;
          if (prev <= 1.2) direction = 1;
          return prev + direction * 0.8;
        });
        setDeltaX((prev) => Math.max(0.08, prev * 0.95));
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isAutoZooming]);

  const handleReset = () => {
    setIsAutoZooming(false);
    setZoom(1);
    setDeltaX(0.8);
  };

  // SVG Coordinates setup
  // Target point P is (1, 1) on f(x) = x^2
  // Tangent slope at x=1 is f'(1) = 2. Tangent line: y = 2x - 1
  // Secant line connects (1, 1) and (1+deltaX, (1+deltaX)^2)
  const secantSlope = 2 + deltaX;

  // Viewport calculation based on zoom factor
  const halfWidth = 1.8 / zoom;
  const halfHeight = 2.2 / zoom;
  const xMin = 1 - halfWidth;
  const xMax = 1 + halfWidth;
  const yMin = 1 - halfHeight;
  const yMax = 1 + halfHeight;

  // SVG mapping helpers
  const svgWidth = 360;
  const svgHeight = 220;
  const mapX = (x: number) => ((x - xMin) / (xMax - xMin)) * svgWidth;
  const mapY = (y: number) => svgHeight - ((y - yMin) / (yMax - yMin)) * svgHeight;

  // Generate curve points for y = x^2
  const curvePoints: string[] = [];
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    const y = x * x;
    curvePoints.push(`${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`);
  }
  const curvePath = `M ${curvePoints.join(' L ')}`;

  // Tangent line points: y = 2x - 1
  const xTan1 = xMin;
  const yTan1 = 2 * xTan1 - 1;
  const xTan2 = xMax;
  const yTan2 = 2 * xTan2 - 1;

  // Secant line points through (1,1) with slope secantSlope
  const xSec1 = xMin;
  const ySec1 = 1 + secantSlope * (xSec1 - 1);
  const xSec2 = xMax;
  const ySec2 = 1 + secantSlope * (xSec2 - 1);

  // Points P and Q
  const px = mapX(1);
  const py = mapY(1);
  const qx = mapX(1 + deltaX);
  const qy = mapY((1 + deltaX) * (1 + deltaX));

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/80 p-3 rounded-xl border border-stone-200/90 text-xs">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">微观放大倍数:</span>
            <span className="font-mono font-bold text-amber-900 w-12">{zoom.toFixed(1)}×</span>
            <input
              type="range"
              min="1"
              max="35"
              step="0.5"
              value={zoom}
              onChange={(e) => {
                setIsAutoZooming(false);
                setZoom(parseFloat(e.target.value));
              }}
              className="w-24 accent-amber-800 cursor-pointer"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">割线距 $\Delta x$:</span>
            <span className="font-mono font-bold text-emerald-900 w-12">{deltaX.toFixed(2)}</span>
            <input
              type="range"
              min="0.05"
              max="1.2"
              step="0.02"
              value={deltaX}
              onChange={(e) => {
                setIsAutoZooming(false);
                setDeltaX(parseFloat(e.target.value));
              }}
              className="w-24 accent-emerald-800 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsAutoZooming(!isAutoZooming)}
            className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center space-x-1 transition-all cursor-pointer"
          >
            {isAutoZooming ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
            <span>{isAutoZooming ? '暂停放大' : '动态演进放大'}</span>
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-lg transition-all cursor-pointer"
            title="重置"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas & Realtime Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* SVG Visualization */}
        <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 relative overflow-hidden flex flex-col items-center">
          <div className="absolute top-2 left-3 text-[11px] font-mono text-stone-400 flex items-center gap-2">
            <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
            <span>坐标视口: [{xMin.toFixed(2)}, {xMax.toFixed(2)}] × [{yMin.toFixed(2)}, {yMax.toFixed(2)}]</span>
          </div>

          <svg width={svgWidth} height={svgHeight} className="overflow-visible mt-5">
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              </pattern>
            </defs>

            <rect width={svgWidth} height={svgHeight} fill="url(#grid)" rx="6" />

            {/* Target x=1, y=1 center crosshairs */}
            <line x1={px} y1={0} x2={px} y2={svgHeight} stroke="rgba(245,158,11,0.25)" strokeDasharray="3 3" />
            <line x1={0} y1={py} x2={svgWidth} y2={py} stroke="rgba(245,158,11,0.25)" strokeDasharray="3 3" />

            {/* Secant line (Dashed cyan) */}
            <line
              x1={mapX(xSec1)}
              y1={mapY(ySec1)}
              x2={mapX(xSec2)}
              y2={mapY(ySec2)}
              stroke="#06b6d4"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              opacity="0.85"
            />

            {/* Tangent line (Gold / Amber) */}
            <line
              x1={mapX(xTan1)}
              y1={mapY(yTan1)}
              x2={mapX(xTan2)}
              y2={mapY(yTan2)}
              stroke="#f59e0b"
              strokeWidth="2"
              opacity="0.9"
            />

            {/* Parabola Curve y = x^2 (Emerald/White) */}
            <path d={curvePath} fill="none" stroke="#34d399" strokeWidth="2.5" />

            {/* Point Q (1+deltaX, (1+deltaX)^2) */}
            {qx >= 0 && qx <= svgWidth && qy >= 0 && qy <= svgHeight && (
              <g>
                <circle cx={qx} cy={qy} r="5" fill="#06b6d4" stroke="#fff" strokeWidth="1.5" />
                <text x={qx + 8} y={qy - 6} fill="#06b6d4" fontSize="10" fontFamily="sans-serif" fontWeight="bold">
                  Q (1+Δx)
                </text>
              </g>
            )}

            {/* Target Point P (1, 1) */}
            <g>
              <circle cx={px} cy={py} r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
              <text x={px - 28} y={py - 10} fill="#f59e0b" fontSize="11" fontFamily="sans-serif" fontWeight="bold">
                P (1,1)
              </text>
            </g>
          </svg>

          {/* SVG Legend */}
          <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-emerald-400" /> 曲线 $f(x)=x^2$
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-amber-400" /> 切线 $y=2x-1$
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-cyan-400 border-b border-dashed" /> 割线 (斜率 {secantSlope.toFixed(2)})
            </span>
          </div>
        </div>

        {/* Realtime Analytical Metrics */}
        <div className="space-y-3 font-sans text-xs">
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-xl space-y-1.5 text-stone-900">
            <div className="font-bold text-amber-950 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-amber-700" />
              <span>以直代曲 · 局部线性化效应</span>
            </div>
            <p className="text-[11px] text-stone-700 leading-relaxed">
              {zoom > 15 ? (
                <span className="text-emerald-900 font-semibold">
                  ✓ 在 {zoom.toFixed(0)}× 极高倍率下，弯曲的抛物线在 $(1,1)$ 局部已完全与切线直线重合！
                </span>
              ) : (
                <span>
                  通过拖动【微观放大倍数】或【割线距 $\Delta x$】，观测曲线弯曲度如何被消除。
                </span>
              )}
            </p>
          </div>

          <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1.5 border border-stone-800">
            <div className="text-stone-400 font-sans font-semibold">斜率极限逼近过程：</div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span><MathText text="割线斜率 $k_{\text{割}}$:" /></span>
              <span className="text-cyan-400 font-bold">{secantSlope.toFixed(4)}</span>
            </div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span><MathText text="切线斜率 $k_{\text{切}}$:" /></span>
              <span className="text-amber-400 font-bold">2.0000</span>
            </div>
            <div className="flex justify-between text-emerald-400 font-bold pt-0.5">
              <span>逼近误差 $\Delta k$:</span>
              <span>{(secantSlope - 2).toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


/* ========================================================================
   SLICE 2 ANIMATION: 函数极限 ε-δ 语言 (Interactive Box & Point Sweep)
   ======================================================================== */
export const Slice2EpsilonDeltaAnim: React.FC = () => {
  const [epsilon, setEpsilon] = useState<number>(0.15); // 0.03 to 0.45
  const [testX, setTestX] = useState<number>(1.08); // test point x
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  // Delta calculation for f(x) = x + 1 around x_0 = 1, L = 2
  // |(x+1) - 2| = |x - 1| < epsilon => delta = epsilon!
  const delta = epsilon;

  // Auto sweep x back and forth
  useEffect(() => {
    if (isSweeping) {
      let dir = 1;
      const interval = setInterval(() => {
        setTestX((prev) => {
          let next = prev + dir * 0.012;
          if (next >= 1.45) dir = -1;
          if (next <= 0.55) dir = 1;
          return next;
        });
      }, 40);
      return () => clearInterval(interval);
    }
  }, [isSweeping]);

  // Is testX inside delta window?
  const isXInDelta = Math.abs(testX - 1) < delta && Math.abs(testX - 1) > 0.0001;
  // Is f(testX) inside epsilon band?
  const fx = testX + 1;
  const isFyInEpsilon = Math.abs(fx - 2) < epsilon;

  // SVG Coordinates mapping
  // x range [0.4, 1.6], y range [1.4, 2.6]
  const svgW = 340;
  const svgH = 220;
  const mapX = (x: number) => ((x - 0.4) / (1.6 - 0.4)) * svgW;
  const mapY = (y: number) => svgH - ((y - 1.4) / (2.6 - 1.4)) * svgH;

  // Epsilon horizontal band y in [2-eps, 2+eps]
  const yEpsTop = mapY(2 + epsilon);
  const yEpsBottom = mapY(2 - epsilon);
  const bandHeight = Math.abs(yEpsBottom - yEpsTop);

  // Delta vertical band x in [1-del, 1+del]
  const xDelLeft = mapX(1 - delta);
  const xDelRight = mapX(1 + delta);
  const bandWidth = Math.abs(xDelRight - xDelLeft);

  // Test point coordinates
  const pX = mapX(testX);
  const pY = mapY(fx);
  const targetX = mapX(1);
  const targetY = mapY(2);

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/80 p-3 rounded-xl border border-stone-200/90 text-xs">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">设定纵向误差 $\varepsilon$:</span>
            <span className="font-mono font-bold text-amber-900 w-12">{epsilon.toFixed(2)}</span>
            <input
              type="range"
              min="0.04"
              max="0.4"
              step="0.01"
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
              className="w-28 accent-amber-800 cursor-pointer"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">自变量测试点 $x$:</span>
            <span className="font-mono font-bold text-sky-900 w-12">{testX.toFixed(2)}</span>
            <input
              type="range"
              min="0.55"
              max="1.45"
              step="0.01"
              value={testX}
              onChange={(e) => {
                setIsSweeping(false);
                setTestX(parseFloat(e.target.value));
              }}
              className="w-28 accent-sky-800 cursor-pointer"
            />
          </div>
        </div>

        <button
          onClick={() => setIsSweeping(!isSweeping)}
          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          {isSweeping ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
          <span>{isSweeping ? '暂停逼近动效' : '动效自动扫描'}</span>
        </button>
      </div>

      {/* Main Visual Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* SVG Canvas */}
        <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
          <svg width={svgW} height={svgH} className="overflow-visible">
            {/* Horizontal Epsilon Tube (Amber Shade) */}
            <rect
              x="0"
              y={yEpsTop}
              width={svgW}
              height={bandHeight}
              fill="rgba(245, 158, 11, 0.15)"
              stroke="rgba(245, 158, 11, 0.5)"
              strokeWidth="1"
              strokeDasharray="4 2"
            />

            {/* Vertical Delta Tube (Sky Blue Shade) */}
            <rect
              x={xDelLeft}
              y="0"
              width={bandWidth}
              height={svgH}
              fill="rgba(14, 165, 233, 0.12)"
              stroke="rgba(14, 165, 233, 0.5)"
              strokeWidth="1"
              strokeDasharray="4 2"
            />

            {/* Intersection Safe Box (Gold/White Highlight) */}
            <rect
              x={xDelLeft}
              y={yEpsTop}
              width={bandWidth}
              height={bandHeight}
              fill="rgba(255, 255, 255, 0.12)"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />

            {/* Function Line y = x + 1 */}
            <line
              x1={mapX(0.4)}
              y1={mapY(1.4)}
              x2={mapX(1.6)}
              y2={mapY(2.6)}
              stroke="#38bdf8"
              strokeWidth="2.5"
            />

            {/* Target limit point hole at (1, 2) */}
            <circle cx={targetX} cy={targetY} r="5" fill="#09090b" stroke="#f59e0b" strokeWidth="2" />

            {/* Active Test Point P(x, f(x)) */}
            <g>
              <line x1={pX} y1={pY} x2={pX} y2={svgH} stroke={isXInDelta ? '#10b981' : '#f43f5e'} strokeDasharray="2 2" />
              <line x1={pX} y1={pY} x2={0} y2={pY} stroke={isFyInEpsilon ? '#10b981' : '#f43f5e'} strokeDasharray="2 2" />
              <circle
                cx={pX}
                cy={pY}
                r="6"
                fill={isFyInEpsilon ? '#10b981' : '#f43f5e'}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>

            {/* Labels inside canvas */}
            <text x="10" y={yEpsTop - 4} fill="#f59e0b" fontSize="10" fontFamily="sans-serif">
              L + ε ({ (2 + epsilon).toFixed(2) })
            </text>
            <text x="10" y={yEpsBottom + 12} fill="#f59e0b" fontSize="10" fontFamily="sans-serif">
              L - ε ({ (2 - epsilon).toFixed(2) })
            </text>

            <text x={xDelLeft - 18} y={svgH - 6} fill="#0ea5e9" fontSize="10" fontFamily="sans-serif">
              1-δ
            </text>
            <text x={xDelRight + 2} y={svgH - 6} fill="#0ea5e9" fontSize="10" fontFamily="sans-serif">
              1+δ
            </text>
          </svg>

          {/* Canvas Legend */}
          <div className="flex items-center justify-center space-x-4 text-[11px] text-stone-300 mt-2 font-sans">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-2 bg-amber-500/30 border border-amber-500" /> $\varepsilon$ 目标管带
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-2 bg-sky-500/30 border border-sky-500" /> $\delta$ 控制窗口
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 测试点 $P(x, f(x))$
            </span>
          </div>
        </div>

        {/* Realtime Logic Verification Box */}
        <div className="space-y-3 font-sans text-xs">
          <div
            className={`p-3.5 rounded-xl border space-y-2 transition-all ${
              isXInDelta && isFyInEpsilon
                ? 'bg-emerald-50/80 border-emerald-300/90 text-emerald-950'
                : 'bg-amber-50/80 border-amber-300/90 text-amber-950'
            }`}
          >
            <div className="font-bold flex items-center gap-1.5">
              {isXInDelta && isFyInEpsilon ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span>{isXInDelta && isFyInEpsilon ? '攻防验证成功！' : '越界观察'}</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              {isXInDelta && isFyInEpsilon && (
                <span>
                  测试点 $x = {testX.toFixed(2)}$ 处于窗口 $(1-\delta, 1+\delta)$ 内，其函数值 $f(x) = {fx.toFixed(2)}$ <b>严格被限制</b>在 $(L-\varepsilon, L+\varepsilon)$ 中！
                </span>
              )}
              {!isXInDelta && (
                <span>
                  测试点 $x = {testX.toFixed(2)}$ 处于窗口外 ($|x - 1| \ge \delta$)。请将 slider 移回 $(1-\delta, 1+\delta)$ 内观察限制。
                </span>
              )}
            </p>
          </div>

          <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1.5 border border-stone-800">
            <div className="text-stone-400 font-sans font-semibold">数值响应实时数据：</div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span>应战者算出 $\delta(\varepsilon)$:</span>
              <span className="text-sky-400 font-bold">{delta.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span>自变量距离 $|x - x_0|$:</span>
              <span className="text-stone-200">{Math.abs(testX - 1).toFixed(4)}</span>
            </div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span>函数误差 $|f(x) - L|$:</span>
              <span className={isFyInEpsilon ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {Math.abs(fx - 2).toFixed(4)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


/* ========================================================================
   SLICE 3 ANIMATION: 数列极限 ε-N 语言 (Discrete Dots & Threshold N)
   ======================================================================== */
export const Slice3EpsilonNAnim: React.FC = () => {
  const [epsilon, setEpsilon] = useState<number>(0.12); // 0.04 to 0.35
  const [currentN, setCurrentN] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Threshold N = floor(1 / epsilon)
  const thresholdN = Math.floor(1 / epsilon);

  // Auto step n from 1 to 24
  useEffect(() => {
    if (isPlaying) {
      const timer = setInterval(() => {
        setCurrentN((prev) => (prev >= 24 ? 1 : prev + 1));
      }, 350);
      return () => clearInterval(timer);
    }
  }, [isPlaying]);

  // Generate sequence items 1..24 for a_n = 1/n
  const seqData = Array.from({ length: 24 }, (_, i) => {
    const n = i + 1;
    const an = 1 / n;
    const isInside = an < epsilon;
    return { n, an, isInside };
  });

  // SVG Coordinates mapping
  const svgW = 340;
  const svgH = 200;
  const mapN = (n: number) => ((n - 1) / (24 - 1)) * (svgW - 40) + 25;
  const mapA = (a: number) => svgH - (a / 1.05) * (svgH - 30) - 15;

  const yZero = mapA(0);
  const yEpsUpper = mapA(epsilon);
  const yEpsLower = mapA(-epsilon < 0 ? 0 : -epsilon); // a_n > 0 always

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/80 p-3 rounded-xl border border-stone-200/90 text-xs">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">容许误差 $\varepsilon$:</span>
            <span className="font-mono font-bold text-amber-900 w-12">{epsilon.toFixed(2)}</span>
            <input
              type="range"
              min="0.05"
              max="0.3"
              step="0.01"
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
              className="w-28 accent-amber-800 cursor-pointer"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">当前聚焦项 $n$:</span>
            <span className="font-mono font-bold text-emerald-900 w-8">{currentN}</span>
            <input
              type="range"
              min="1"
              max="24"
              step="1"
              value={currentN}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentN(parseInt(e.target.value));
              }}
              className="w-28 accent-emerald-800 cursor-pointer"
            />
          </div>
        </div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
          <span>{isPlaying ? '暂停步进' : '逐项动效扫描'}</span>
        </button>
      </div>

      {/* Canvas & Threshold Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* SVG Visualization */}
        <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
          <svg width={svgW} height={svgH} className="overflow-visible">
            {/* Epsilon Strip Zone (Amber Shade) */}
            <rect
              x="20"
              y={yEpsUpper}
              width={svgW - 25}
              height={Math.abs(yZero - yEpsUpper)}
              fill="rgba(245, 158, 11, 0.15)"
              stroke="rgba(245, 158, 11, 0.5)"
              strokeWidth="1"
              strokeDasharray="3 2"
            />

            {/* Zero Axis Line */}
            <line x1="20" y1={yZero} x2={svgW} y2={yZero} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

            {/* Vertical Threshold N Line (Red/Gold Line) */}
            {thresholdN >= 1 && thresholdN <= 24 && (
              <g>
                <line
                  x1={mapN(thresholdN)}
                  y1={0}
                  x2={mapN(thresholdN)}
                  y2={svgH}
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                />
                <text x={mapN(thresholdN) + 4} y="14" fill="#ef4444" fontSize="10" fontFamily="sans-serif" fontWeight="bold">
                  门槛项 N={thresholdN}
                </text>
              </g>
            )}

            {/* Render sequence dots */}
            {seqData.map(({ n, an, isInside }) => {
              const cx = mapN(n);
              const cy = mapA(an);
              const isCurrent = n === currentN;

              return (
                <g key={n}>
                  {/* Vertical stem line to zero axis */}
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={yZero}
                    stroke={isInside ? 'rgba(52, 211, 153, 0.25)' : 'rgba(239, 68, 68, 0.25)'}
                    strokeWidth="1"
                  />
                  {/* Point dot */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isCurrent ? 6 : 4}
                    fill={isInside ? '#10b981' : '#f43f5e'}
                    stroke={isCurrent ? '#ffffff' : 'none'}
                    strokeWidth={isCurrent ? 2 : 0}
                  />
                </g>
              );
            })}

            {/* Active Highlight Ring for currentN */}
            <circle
              cx={mapN(currentN)}
              cy={mapA(1 / currentN)}
              r="9"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              className="animate-ping"
            />
          </svg>

          {/* Canvas Legend */}
          <div className="flex items-center justify-center space-x-5 text-[11px] text-stone-300 mt-2 font-sans">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> <MathText text="未落入 ($n \le N$)" />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> <MathText text="完美落入管带 ($n > N$)" />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-500 border-b border-dashed" /> <MathText text={`门槛界限 $N = ${thresholdN}`} />
            </span>
          </div>
        </div>

        {/* Realtime Analytical Metrics */}
        <div className="space-y-3 font-sans text-xs">
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-xl space-y-1.5 text-stone-900">
            <div className="font-bold text-amber-950 flex items-center gap-1.5">
              <ArrowRight className="w-4 h-4 text-amber-700" />
              <span>后继项严格包络定理</span>
            </div>
            <p className="text-[11px] text-stone-700 leading-relaxed">
              <MathText text={`只要项数 $n \\ge ${thresholdN + 1}$，无论往后推算多少项，通项 $a_n = 1/n$ 永远不会再越出 $(-\\varepsilon, +\\varepsilon)$ 带！`} />
            </p>
          </div>

          <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1.5 border border-stone-800">
            <div className="text-stone-400 font-sans font-semibold">当前聚焦项数据 (n={currentN})：</div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span><MathText text={`通项值 $a_{${currentN}}$:`} /></span>
              <span className="text-emerald-400 font-bold">{(1 / currentN).toFixed(4)}</span>
            </div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span>对比容许误差 $\varepsilon$:</span>
              <span className="text-amber-400 font-bold">{epsilon.toFixed(4)}</span>
            </div>
            <div className="flex justify-between text-stone-300 pt-0.5 font-sans">
              <span>状态判断:</span>
              <span className={currentN > thresholdN ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {currentN > thresholdN ? '✓ 已落入管带内部' : '✕ 仍位于门槛 N 外部'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


/* ========================================================================
   SLICE 4 ANIMATION: 无穷远函数极限 ε-X 语言 (Approach to Infinity x -> +infty)
   ======================================================================== */
export const Slice4EpsilonXAnim: React.FC = () => {
  const [epsilon, setEpsilon] = useState<number>(0.15); // 0.05 to 0.40
  const [testX, setTestX] = useState<number>(10); // 1 to 45
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Function f(x) = (2x) / (x + 1) as x -> +infty, L = 2
  // |f(x) - 2| = 2/(x+1) < epsilon => x+1 > 2/epsilon => x > 2/epsilon - 1 = X
  const thresholdX = Math.max(1, Math.ceil(2 / epsilon - 1));

  // Auto sweep testX from 1 to 45
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setTestX((prev) => (prev >= 45 ? 1 : prev + 1));
      }, 150);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  const fx = (2 * testX) / (testX + 1);
  const isInsideTube = Math.abs(fx - 2) < epsilon;

  // SVG Mapping (x in [0, 50], y in [0, 2.5])
  const svgW = 340;
  const svgH = 200;
  const mapX = (x: number) => (x / 50) * (svgW - 40) + 25;
  const mapY = (y: number) => svgH - (y / 2.5) * (svgH - 30) - 15;

  const yTwo = mapY(2);
  const yEpsUpper = mapY(2 + epsilon);
  const yEpsLower = mapY(2 - epsilon);

  // Generate curve path for f(x) = 2x / (x + 1)
  const curvePts: string[] = [];
  for (let x = 0.5; x <= 50; x += 0.5) {
    const yVal = (2 * x) / (x + 1);
    curvePts.push(`${mapX(x).toFixed(1)},${mapY(yVal).toFixed(1)}`);
  }
  const curvePath = `M ${curvePts.join(' L ')}`;

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/80 p-3 rounded-xl border border-stone-200/90 text-xs">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">容许误差 $\varepsilon$:</span>
            <span className="font-mono font-bold text-amber-900 w-12">{epsilon.toFixed(2)}</span>
            <input
              type="range"
              min="0.05"
              max="0.40"
              step="0.01"
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
              className="w-28 accent-amber-800 cursor-pointer"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="font-semibold text-stone-800">自变量测试点 $x$:</span>
            <span className="font-mono font-bold text-sky-900 w-12">{testX}</span>
            <input
              type="range"
              min="1"
              max="48"
              step="1"
              value={testX}
              onChange={(e) => {
                setIsPlaying(false);
                setTestX(parseInt(e.target.value));
              }}
              className="w-28 accent-sky-800 cursor-pointer"
            />
          </div>
        </div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />}
          <span>{isPlaying ? '暂停扫频' : '连续逼近扫频'}</span>
        </button>
      </div>

      {/* Canvas & Threshold Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* SVG Visualization */}
        <div className="md:col-span-2 bg-stone-950 rounded-xl p-3 border border-stone-800 flex flex-col items-center">
          <svg width={svgW} height={svgH} className="overflow-visible">
            {/* Epsilon Horizontal Tube Zone */}
            <rect
              x="20"
              y={yEpsUpper}
              width={svgW - 25}
              height={Math.abs(yEpsLower - yEpsUpper)}
              fill="rgba(245, 158, 11, 0.15)"
              stroke="rgba(245, 158, 11, 0.5)"
              strokeWidth="1"
              strokeDasharray="3 2"
            />

            {/* Asymptote L = 2 Line */}
            <line x1="20" y1={yTwo} x2={svgW} y2={yTwo} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 2" />

            {/* Vertical Threshold X Line */}
            {thresholdX >= 1 && thresholdX <= 50 && (
              <g>
                <line
                  x1={mapX(thresholdX)}
                  y1={0}
                  x2={mapX(thresholdX)}
                  y2={svgH}
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                />
                <text x={mapX(thresholdX) + 4} y="14" fill="#ef4444" fontSize="10" fontFamily="sans-serif" fontWeight="bold">
                  控制界限 X={thresholdX}
                </text>
              </g>
            )}

            {/* Curve Path f(x) = 2x / (x + 1) */}
            <path d={curvePath} fill="none" stroke="#38bdf8" strokeWidth="2.5" />

            {/* Active Test Point P(x, f(x)) */}
            <g>
              <line x1={mapX(testX)} y1={mapY(fx)} x2={mapX(testX)} y2={svgH} stroke={isInsideTube ? '#10b981' : '#f43f5e'} strokeDasharray="2 2" />
              <circle
                cx={mapX(testX)}
                cy={mapY(fx)}
                r="6"
                fill={isInsideTube ? '#10b981' : '#f43f5e'}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          </svg>

          {/* Canvas Legend */}
          <div className="flex items-center justify-center space-x-5 text-[11px] text-stone-300 mt-2 font-sans">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-sky-400" />
              <MathText text="曲线 $f(x) = \frac{2x}{x+1}$" />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-amber-400 border-b border-dashed" />
              <MathText text="渐近线 $L=2$" />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-500 border-b border-dashed" />
              <MathText text={`控制界限 $X=${thresholdX}$`} />
            </span>
          </div>
        </div>

        {/* Realtime Analytical Metrics */}
        <div className="space-y-3 font-sans text-xs">
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-xl space-y-1.5 text-stone-900">
            <div className="font-bold text-amber-950 flex items-center gap-1.5">
              <ArrowRight className="w-4 h-4 text-amber-700" />
              <span>无穷远无例外合规定理</span>
            </div>
            <p className="text-[11px] text-stone-700 leading-relaxed">
              <MathText text={`当自变量 $x > X = ${thresholdX}$ 时，曲线 $f(x)$ 将无一例外地永远被锁死在渐近线 $(2-\\varepsilon, 2+\\varepsilon)$ 的管道内！`} />
            </p>
          </div>

          <div className="p-3 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] space-y-1.5 border border-stone-800">
            <div className="text-stone-400 font-sans font-semibold">当前点数值数据 (x={testX})：</div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span><MathText text="函数值 $f(x)$:" /></span>
              <span className="text-emerald-400 font-bold">{fx.toFixed(4)}</span>
            </div>
            <div className="flex justify-between border-b border-stone-800 pb-1">
              <span>偏差 $|f(x) - 2|$:</span>
              <span className="text-amber-400 font-bold">{Math.abs(fx - 2).toFixed(4)}</span>
            </div>
            <div className="flex justify-between text-stone-300 pt-0.5 font-sans">
              <span>判定结果:</span>
              <span className={testX > thresholdX ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {testX > thresholdX ? '✓ 已进入 (L-ε, L+ε) 管道' : '✕ 尚未越过控制门槛 X'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

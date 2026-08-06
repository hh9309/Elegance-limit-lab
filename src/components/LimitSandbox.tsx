import React, { useState, useMemo, useRef } from 'react';
import { PRESET_FUNCTIONS } from '../data/presets';
import { PresetFunction } from '../types';
import { MathView, MathText } from './MathView';
import { Sliders, Activity, Eye, Play, RotateCcw, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

export const LimitSandbox: React.FC = () => {
  const [selectedFunc, setSelectedFunc] = useState<PresetFunction>(PRESET_FUNCTIONS[0]);
  const [customExpr, setCustomExpr] = useState<string>('');
  const [useCustom, setUseCustom] = useState<boolean>(false);

  // Interactive parameters
  const [epsilon, setEpsilon] = useState<number>(selectedFunc.defaultEpsilon);
  const [delta, setDelta] = useState<number>(selectedFunc.defaultDelta);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [animating, setAnimating] = useState<boolean>(false);
  const [animProgress, setAnimProgress] = useState<number>(1); // 0 (far) to 1 (close)

  // Display toggles
  const [showTube, setShowTube] = useState<boolean>(true);
  const [showLeftRightTrajectories, setShowLeftRightTrajectories] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);

  const animationRef = useRef<number | null>(null);

  // Evaluate function value safely
  const evalFunc = (xVal: number): number | null => {
    try {
      if (useCustom) {
        // Safe evaluation context with Math object methods
        const expr = customExpr.replace(/\bsin\b/g, 'Math.sin')
          .replace(/\bcos\b/g, 'Math.cos')
          .replace(/\btan\b/g, 'Math.tan')
          .replace(/\bexp\b/g, 'Math.exp')
          .replace(/\blog\b/g, 'Math.log')
          .replace(/\bsqrt\b/g, 'Math.sqrt')
          .replace(/\babs\b/g, 'Math.abs')
          .replace(/\bpow\b/g, 'Math.pow');
        // eslint-disable-next-line no-new-func
        const fn = new Function('x', 'n', `try { return ${expr}; } catch(e) { return NaN; }`);
        const res = fn(xVal, xVal);
        return isFinite(res) && !isNaN(res) ? res : null;
      } else {
        // Preset function
        if (selectedFunc.isUndefinedAtTarget && Math.abs(xVal - selectedFunc.targetX) < 1e-6) {
          return null;
        }
        // eslint-disable-next-line no-new-func
        const fn = new Function('x', 'n', `return ${selectedFunc.expressionStr};`);
        const res = fn(xVal, xVal);
        return isFinite(res) && !isNaN(res) ? res : null;
      }
    } catch {
      return null;
    }
  };

  const targetX = useCustom ? 0 : selectedFunc.targetX;
  const targetL = useCustom ? 1 : selectedFunc.limitValue;
  const domain = useCustom ? [-4, 4] as [number, number] : selectedFunc.domain;
  const yRange = useCustom ? [-2, 3] as [number, number] : selectedFunc.yRange;

  // Handle function switch
  const handleSelectPreset = (fn: PresetFunction) => {
    setSelectedFunc(fn);
    setUseCustom(false);
    setEpsilon(fn.defaultEpsilon);
    setDelta(fn.defaultDelta);
    setAnimProgress(1);
  };

  // Animate approach
  const toggleAnimation = () => {
    if (animating) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      setAnimating(false);
    } else {
      setAnimating(true);
      let startTime: number | null = null;
      const duration = 4000; // 4s loop

      const step = (time: number) => {
        if (!startTime) startTime = time;
        const elapsed = time - startTime;
        const p = (elapsed % duration) / duration;
        // Ping-pong progress
        const pingPong = p < 0.5 ? p * 2 : (1 - p) * 2;
        setAnimProgress(0.05 + 0.95 * pingPong);
        animationRef.current = requestAnimationFrame(step);
      };
      animationRef.current = requestAnimationFrame(step);
    }
  };

  // Plotting Dimensions
  const svgWidth = 720;
  const svgHeight = 420;
  const padding = 40;

  const toSvgX = (x: number) => {
    return padding + ((x - domain[0]) / (domain[1] - domain[0])) * (svgWidth - 2 * padding);
  };

  const toSvgY = (y: number) => {
    return svgHeight - padding - ((y - yRange[0]) / (yRange[1] - yRange[0])) * (svgHeight - 2 * padding);
  };

  // Generate main curve points
  const curvePaths = useMemo(() => {
    const numSamples = 400;
    const step = (domain[1] - domain[0]) / numSamples;
    const points: { x: number; y: number | null; svgX: number; svgY: number | null }[] = [];

    for (let i = 0; i <= numSamples; i++) {
      const x = domain[0] + i * step;
      const y = evalFunc(x);
      points.push({
        x,
        y,
        svgX: toSvgX(x),
        svgY: y !== null ? toSvgY(y) : null,
      });
    }

    // Split paths at discontinuities or nulls
    const segments: string[] = [];
    let currentPath = '';

    points.forEach((pt) => {
      if (pt.y !== null && pt.svgY !== null) {
        if (!currentPath) {
          currentPath = `M ${pt.svgX} ${pt.svgY}`;
        } else {
          currentPath += ` L ${pt.svgX} ${pt.svgY}`;
        }
      } else {
        if (currentPath) {
          segments.push(currentPath);
          currentPath = '';
        }
      }
    });
    if (currentPath) segments.push(currentPath);

    return { points, segments };
  }, [domain, yRange, selectedFunc, useCustom, customExpr]);

  // Animated trajectory points (Left & Right approach)
  const animatedPoints = useMemo(() => {
    if (selectedFunc.type === 'sequence') {
      // Sequence points
      const nMax = Math.round(5 + 25 * animProgress);
      const seqPts: { n: number; val: number; svgX: number; svgY: number; inside: boolean }[] = [];
      for (let n = 1; n <= nMax; n++) {
        const val = evalFunc(n);
        if (val !== null) {
          seqPts.push({
            n,
            val,
            svgX: toSvgX(n),
            svgY: toSvgY(val),
            inside: Math.abs(val - targetL) < epsilon,
          });
        }
      }
      return { sequencePoints: seqPts };
    }

    // Continuous function left/right approach
    const dist = (1 - animProgress) * (domain[1] - domain[0]) * 0.4 + 0.001;
    const xLeft = targetX - dist;
    const xRight = targetX + dist;

    const yLeft = evalFunc(xLeft);
    const yRight = evalFunc(xRight);

    return {
      left: yLeft !== null ? { x: xLeft, y: yLeft, svgX: toSvgX(xLeft), svgY: toSvgY(yLeft) } : null,
      right: yRight !== null ? { x: xRight, y: yRight, svgX: toSvgX(xRight), svgY: toSvgY(yRight) } : null,
    };
  }, [animProgress, selectedFunc, targetX, targetL, epsilon, domain]);

  // Max deviation inside delta window check
  const deltaWindowStats = useMemo(() => {
    const windowPts = curvePaths.points.filter(
      (p) => Math.abs(p.x - targetX) <= delta && Math.abs(p.x - targetX) > 1e-5 && p.y !== null
    );
    if (windowPts.length === 0) return { maxDev: 0, satisfiesEpsilon: true };

    let maxDev = 0;
    let satisfies = true;
    windowPts.forEach((p) => {
      const dev = Math.abs(p.y! - targetL);
      if (dev > maxDev) maxDev = dev;
      if (dev >= epsilon) satisfies = false;
    });

    return { maxDev, satisfiesEpsilon: satisfies };
  }, [curvePaths.points, targetX, targetL, delta, epsilon]);

  return (
    <div className="space-y-6">
      {/* Top Controller Slices */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-200/80 text-stone-800 border border-stone-300/80 rounded-full text-xs font-semibold mb-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-700" />
              <span>模块 2 · 动态极限沙盒</span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 tracking-tight">
              <MathText text="极限网格与 $\varepsilon-\delta$ 逼近双轨管带模拟" />
            </h2>
          </div>

          {/* Preset Function Selector */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {PRESET_FUNCTIONS.map((fn) => (
              <button
                key={fn.id}
                onClick={() => handleSelectPreset(fn)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-all cursor-pointer ${
                  !useCustom && selectedFunc.id === fn.id
                    ? 'bg-stone-900 text-stone-100 border-stone-900 font-semibold shadow-2xs'
                    : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
                }`}
              >
                {fn.name}
              </button>
            ))}
            <button
              onClick={() => setUseCustom(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-all cursor-pointer ${
                useCustom
                  ? 'bg-stone-900 text-stone-100 border-stone-900 font-semibold shadow-2xs'
                  : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
              }`}
            >
              自定义公式
            </button>
          </div>
        </div>

        {/* Custom expression input if selected */}
        {useCustom && (
          <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80 flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs font-bold text-amber-950">
              <MathText text="输入函数 $f(x)$:" />
            </span>
            <input
              type="text"
              value={customExpr}
              onChange={(e) => setCustomExpr(e.target.value)}
              placeholder="例如: sin(x)/x, (x^2-1)/(x-1), exp(-1/(x*x))"
              className="flex-1 px-3 py-1.5 bg-white rounded-lg border border-amber-300 text-xs font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <span className="text-[11px] text-stone-600">支持 sin, cos, tan, exp, log, pow, sqrt</span>
          </div>
        )}

        {/* Math LaTeX Header & Sliders Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-stone-100/80 p-4 rounded-xl border border-stone-200/90 items-center">
          <div>
            <span className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1">当前表达式 & 极限标的</span>
            <div className="text-base font-bold text-stone-900">
              <MathView math={useCustom ? `f(x) = ${customExpr || 'sin(x)/x'}` : selectedFunc.latex} />
            </div>
            <p className="text-xs text-stone-600 mt-1 font-sans">
              <MathText text={`目标: $x \\to ${targetX}$, 极限估计值 $L = ${targetL.toFixed(3)}$`} />
            </p>
          </div>

          {/* Epsilon & Delta Controls */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-800">
              <span>
                <MathText text="纵向误差带宽 $\varepsilon$:" /> <strong className="text-amber-900 font-mono">{epsilon.toFixed(2)}</strong>
              </span>
            </div>
            <input
              type="range"
              min="0.02"
              max="0.8"
              step="0.01"
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
              className="w-full accent-amber-800 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-800">
              <span>
                <MathText text="横向窗口范围 $\delta$:" /> <strong className="text-stone-900 font-mono">{delta.toFixed(2)}</strong>
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="2.0"
              step="0.01"
              value={delta}
              onChange={(e) => setDelta(parseFloat(e.target.value))}
              className="w-full accent-stone-800 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Interactive Canvas/SVG Sandbox Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Canvas Plotter (3 columns) */}
        <div className="lg:col-span-3 bg-[#FAF8F5] rounded-2xl p-4 border border-stone-300/80 shadow-2xs space-y-3 relative overflow-hidden">
          {/* Canvas Toolbar & Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 pb-3 px-2">
            <div className="flex items-center space-x-2 text-xs font-semibold text-stone-800">
              <Eye className="w-4 h-4 text-amber-800" />
              <span>视图图层控制：</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-stone-700">
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTube}
                  onChange={(e) => setShowTube(e.target.checked)}
                  className="rounded text-amber-800 accent-amber-800"
                />
                <span>
                  <MathText text="$\varepsilon-\delta$ 邻域带" />
                </span>
              </label>
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLeftRightTrajectories}
                  onChange={(e) => setShowLeftRightTrajectories(e.target.checked)}
                  className="rounded text-amber-800 accent-amber-800"
                />
                <span>左右逼近轨迹</span>
              </label>
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="rounded text-amber-800 accent-amber-800"
                />
                <span>坐标辅助网格</span>
              </label>
            </div>

            <button
              onClick={toggleAnimation}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                animating
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-stone-900 text-white hover:bg-stone-800'
              }`}
            >
              {animating ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{animating ? '暂停动态逼近' : '播放动态逼近动画'}</span>
            </button>
          </div>

          {/* SVG Plot Graphics Container */}
          <div className="relative w-full overflow-hidden bg-stone-950 rounded-xl border border-stone-800 select-none">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto cursor-crosshair"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const mouseSvgX = ((e.clientX - rect.left) / rect.width) * svgWidth;
                const mathX = domain[0] + ((mouseSvgX - padding) / (svgWidth - 2 * padding)) * (domain[1] - domain[0]);
                setHoverX(mathX);
              }}
              onMouseLeave={() => setHoverX(null)}
            >
              {/* Grid Lines */}
              {showGrid && (
                <g stroke="#334155" strokeWidth="0.5" strokeDasharray="2 2">
                  {/* Vertical lines */}
                  {Array.from({ length: 9 }).map((_, i) => {
                    const gx = domain[0] + (i * (domain[1] - domain[0])) / 8;
                    const sx = toSvgX(gx);
                    return <line key={`v-${i}`} x1={sx} y1={padding} x2={sx} y2={svgHeight - padding} />;
                  })}
                  {/* Horizontal lines */}
                  {Array.from({ length: 7 }).map((_, i) => {
                    const gy = yRange[0] + (i * (yRange[1] - yRange[0])) / 6;
                    const sy = toSvgY(gy);
                    return <line key={`h-${i}`} x1={padding} y1={sy} x2={svgWidth - padding} y2={sy} />;
                  })}
                </g>
              )}

              {/* Axes (X and Y) */}
              <line
                x1={padding}
                y1={toSvgY(0)}
                x2={svgWidth - padding}
                y2={toSvgY(0)}
                stroke="#64748b"
                strokeWidth="1.5"
              />
              <line
                x1={toSvgX(0)}
                y1={padding}
                x2={toSvgX(0)}
                y2={svgHeight - padding}
                stroke="#64748b"
                strokeWidth="1.5"
              />

              {/* Axis Labels */}
              <text x={svgWidth - padding + 5} y={toSvgY(0) + 4} fill="#94a3b8" fontSize="11" fontFamily="sans-serif">
                x
              </text>
              <text x={toSvgX(0) - 10} y={padding - 10} fill="#94a3b8" fontSize="11" fontFamily="sans-serif">
                y
              </text>

              {/* Epsilon Neighborhood Tube Band (Y: L - epsilon to L + epsilon) */}
              {showTube && (
                <g>
                  <rect
                    x={padding}
                    y={toSvgY(targetL + epsilon)}
                    width={svgWidth - 2 * padding}
                    height={Math.abs(toSvgY(targetL - epsilon) - toSvgY(targetL + epsilon))}
                    fill="rgba(245, 158, 11, 0.15)"
                    stroke="rgba(245, 158, 11, 0.5)"
                    strokeWidth="1"
                    strokeDasharray="4 2"
                  />
                  <line
                    x1={padding}
                    y1={toSvgY(targetL)}
                    x2={svgWidth - padding}
                    y2={toSvgY(targetL)}
                    stroke="#f59e0b"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <text x={padding + 8} y={toSvgY(targetL + epsilon) - 4} fill="#fbbf24" fontSize="10" fontFamily="sans-serif">
                    L + ε = {(targetL + epsilon).toFixed(2)}
                  </text>
                  <text x={padding + 8} y={toSvgY(targetL - epsilon) + 12} fill="#fbbf24" fontSize="10" fontFamily="sans-serif">
                    L - ε = {(targetL - epsilon).toFixed(2)}
                  </text>
                </g>
              )}

              {/* Delta Window Band (X: x0 - delta to x0 + delta) */}
              {showTube && selectedFunc.type === 'function' && (
                <g>
                  <rect
                    x={toSvgX(targetX - delta)}
                    y={padding}
                    width={Math.abs(toSvgX(targetX + delta) - toSvgX(targetX - delta))}
                    height={svgHeight - 2 * padding}
                    fill="rgba(168, 162, 158, 0.15)"
                    stroke="rgba(214, 211, 209, 0.5)"
                    strokeWidth="1"
                    strokeDasharray="4 2"
                  />
                  <line
                    x1={toSvgX(targetX)}
                    y1={padding}
                    x2={toSvgX(targetX)}
                    y2={svgHeight - padding}
                    stroke="#e7e5e4"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                </g>
              )}

              {/* Curve Segments */}
              {curvePaths.segments.map((dPath, idx) => (
                <path key={idx} d={dPath} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
              ))}

              {/* Sequence Points if Sequence Type */}
              {selectedFunc.type === 'sequence' && animatedPoints.sequencePoints && (
                <g>
                  {animatedPoints.sequencePoints.map((pt) => (
                    <circle
                      key={pt.n}
                      cx={pt.svgX}
                      cy={pt.svgY}
                      r={pt.inside ? '4.5' : '3.5'}
                      fill={pt.inside ? '#34d399' : '#f43f5e'}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                  ))}
                </g>
              )}

              {/* Left/Right Trajectories Traversal Indicators */}
              {showLeftRightTrajectories && selectedFunc.type === 'function' && (
                <g>
                  {animatedPoints.left && (
                    <g>
                      <circle cx={animatedPoints.left.svgX} cy={animatedPoints.left.svgY} r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
                      <line
                        x1={animatedPoints.left.svgX}
                        y1={animatedPoints.left.svgY}
                        x2={toSvgX(targetX)}
                        y2={toSvgY(targetL)}
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                        opacity="0.7"
                      />
                    </g>
                  )}
                  {animatedPoints.right && (
                    <g>
                      <circle cx={animatedPoints.right.svgX} cy={animatedPoints.right.svgY} r="6" fill="#fbbf24" stroke="#ffffff" strokeWidth="2" />
                      <line
                        x1={animatedPoints.right.svgX}
                        y1={animatedPoints.right.svgY}
                        x2={toSvgX(targetX)}
                        y2={toSvgY(targetL)}
                        stroke="#fbbf24"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                        opacity="0.7"
                      />
                    </g>
                  )}
                </g>
              )}

              {/* Target Limit Hole Point or Solid Point */}
              <circle
                cx={toSvgX(targetX)}
                cy={toSvgY(targetL)}
                r="5"
                fill={selectedFunc.isUndefinedAtTarget ? '#0f172a' : '#22c55e'}
                stroke="#22c55e"
                strokeWidth="2.5"
              />

              {/* Hover Cursor Tracking Indicator */}
              {hoverX !== null && (
                <g>
                  <line
                    x1={toSvgX(hoverX)}
                    y1={padding}
                    x2={toSvgX(hoverX)}
                    y2={svgHeight - padding}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  {evalFunc(hoverX) !== null && (
                    <circle
                      cx={toSvgX(hoverX)}
                      cy={toSvgY(evalFunc(hoverX)!)}
                      r="4"
                      fill="#f43f5e"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              )}
            </svg>

            {/* Hover Floating Readout Badge */}
            {hoverX !== null && evalFunc(hoverX) !== null && (
              <div className="absolute bottom-3 left-3 bg-stone-900/90 text-stone-100 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-stone-700 text-xs font-mono space-x-3">
                <span>x = {hoverX.toFixed(3)}</span>
                <span>f(x) = {evalFunc(hoverX)!.toFixed(4)}</span>
                <span>|f(x) - L| = {Math.abs(evalFunc(hoverX)! - targetL).toFixed(4)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Info & Realtime Metrics Panel (1 column) */}
        <div className="space-y-4">
          {/* Epsilon-Delta Compliance Card */}
          <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-300/80 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-stone-900 border-b border-stone-200/80 pb-2 flex items-center justify-between">
              <span>
                <MathText text="$\varepsilon-\delta$ 严密性合规度" />
              </span>
              <Activity className="w-4 h-4 text-amber-800" />
            </h3>

            <div className={`p-3.5 rounded-xl border flex items-start space-x-3 text-xs ${
              deltaWindowStats.satisfiesEpsilon
                ? 'bg-emerald-50 text-emerald-950 border-emerald-300/80'
                : 'bg-amber-50 text-amber-950 border-amber-300/80'
            }`}>
              {deltaWindowStats.satisfiesEpsilon ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div className="font-sans">
                <p className="font-bold">
                  {deltaWindowStats.satisfiesEpsilon
                    ? '窗口完全满足控制条件！'
                    : '窗口内存在超越管道点！'}
                </p>
                <p className="mt-1 opacity-90 leading-relaxed">
                  <MathText
                    text={
                      deltaWindowStats.satisfiesEpsilon
                        ? `在 $x_0 \\pm \\delta$ (${delta.toFixed(2)}) 范围内，最高偏差仅为 ${deltaWindowStats.maxDev.toFixed(4)} < \\varepsilon (${epsilon.toFixed(2)})。`
                        : `在当前 $\\delta$ (${delta.toFixed(2)}) 范围内，最高偏差达到 ${deltaWindowStats.maxDev.toFixed(4)} \\ge \\varepsilon (${epsilon.toFixed(2)})，建议减小 $\\delta$。`
                    }
                  />
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono text-stone-800 pt-1">
              <div className="flex justify-between p-2 bg-stone-100/80 rounded-lg border border-stone-200/90">
                <span className="text-stone-600 font-sans">
                  <MathText text="目标极限点 $x_0$:" />
                </span>
                <span className="font-bold text-stone-900">{targetX}</span>
              </div>
              <div className="flex justify-between p-2 bg-stone-100/80 rounded-lg border border-stone-200/90">
                <span className="text-stone-600 font-sans">
                  <MathText text="极限估计值 $L$:" />
                </span>
                <span className="font-bold text-amber-900">{targetL.toFixed(4)}</span>
              </div>
              <div className="flex justify-between p-2 bg-stone-100/80 rounded-lg border border-stone-200/90">
                <span className="text-stone-600 font-sans">最高观测偏差:</span>
                <span className="font-bold text-stone-900">{deltaWindowStats.maxDev.toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Preset Function Detail Card */}
          {!useCustom && (
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-300/80 shadow-2xs space-y-2 text-xs">
              <h4 className="font-bold text-stone-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-800" />
                解析说明：
              </h4>
              <p className="text-stone-700 leading-relaxed font-sans">
                <MathText text={selectedFunc.description} />
              </p>
              {selectedFunc.discontinuityType && (
                <div className="mt-2 inline-block px-2.5 py-1 bg-stone-200/80 text-stone-800 border border-stone-300 rounded-md font-medium">
                  间断点分类: {selectedFunc.discontinuityType === 'removable' ? '可去间断点' : selectedFunc.discontinuityType === 'jump' ? '跳跃间断点' : '振荡间断点'}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


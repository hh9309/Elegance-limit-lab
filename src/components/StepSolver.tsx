import React, { useState } from 'react';
import { SOLVER_PROBLEMS } from '../data/presets';
import { SolverProblem } from '../types';
import { MathView, MathText } from './MathView';
import { Sparkles, CheckCircle2, ArrowRight, Play, RotateCcw, HelpCircle } from 'lucide-react';

export const StepSolver: React.FC = () => {
  const [selectedProblem, setSelectedProblem] = useState<SolverProblem>(SOLVER_PROBLEMS[0]);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(selectedProblem.steps.length - 1);
  const [isAutoStepping, setIsAutoStepping] = useState<boolean>(false);

  // Play animation step by step
  const handlePlaySteps = () => {
    setActiveStepIndex(0);
    setIsAutoStepping(true);
    let idx = 0;
    const timer = setInterval(() => {
      idx++;
      if (idx < selectedProblem.steps.length) {
        setActiveStepIndex(idx);
      } else {
        clearInterval(timer);
        setIsAutoStepping(false);
      }
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Category Selection */}
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-200/80 text-stone-800 border border-stone-300/80 rounded-full text-xs font-semibold mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span>模块 3 · 极限求解全拆解引擎</span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 tracking-tight">
              未定式破解与数列敛散性推导拆解
            </h2>
          </div>

          <button
            onClick={handlePlaySteps}
            disabled={isAutoStepping}
            className="flex items-center space-x-2 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-xl font-bold text-xs shadow-2xs transition-all cursor-pointer disabled:opacity-50"
          >
            {isAutoStepping ? (
              <RotateCcw className="w-4 h-4 animate-spin text-amber-400" />
            ) : (
              <Play className="w-4 h-4 fill-current text-amber-400" />
            )}
            <span>{isAutoStepping ? '推导步进演示中...' : '演示完整推导流程'}</span>
          </button>
        </div>

        {/* Problem Selection Slices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {SOLVER_PROBLEMS.map((prob) => {
            const isSelected = selectedProblem.id === prob.id;
            return (
              <button
                key={prob.id}
                onClick={() => {
                  setSelectedProblem(prob);
                  setActiveStepIndex(prob.steps.length - 1);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-stone-900 text-stone-100 border-stone-900 shadow-2xs'
                    : 'bg-stone-100/80 text-stone-700 border-stone-200/90 hover:bg-stone-200/70'
                }`}
              >
                <div className="text-[11px] font-semibold opacity-75 uppercase">
                  <MathText text={prob.categoryName} />
                </div>
                <div className="text-xs font-bold mt-1 line-clamp-1">
                  <MathText text={prob.title} />
                </div>
                <div className="mt-2 text-xs font-mono text-amber-400">
                  <MathView math={prob.problemLatex} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Problem Detail & Animated Step Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Problem Statement & Summary Card */}
        <div className="space-y-4">
          <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
            <div className="border-b border-stone-200/80 pb-3">
              <span className="text-xs font-semibold text-stone-600 uppercase">当前题目</span>
              <h3 className="text-lg font-bold text-stone-900 mt-1">
                <MathText text={selectedProblem.title} />
              </h3>
            </div>

            <div className="p-4 bg-stone-900 text-stone-100 rounded-xl space-y-2 text-center font-mono border border-stone-800">
              <div className="text-xs text-stone-400 font-sans">目标表达式与极限点</div>
              <MathView block math={selectedProblem.problemLatex} />
              <div className="text-xs text-amber-400 pt-1 font-sans">
                <MathText text={`逼近目标: $${selectedProblem.target}$`} />
              </div>
            </div>

            <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-xl space-y-2 text-xs text-amber-950 font-sans">
              <p className="font-bold flex items-center gap-1.5 text-amber-900">
                <HelpCircle className="w-4 h-4 text-amber-700" />
                解法战略指导：
              </p>
              <p className="leading-relaxed">
                <MathText text={selectedProblem.summary} />
              </p>
            </div>

            <div className="p-4 bg-emerald-50/80 border border-emerald-300/80 rounded-xl text-center space-y-1">
              <div className="text-xs font-bold text-emerald-950">最终推断极限值</div>
              <div className="text-2xl font-black text-emerald-800 font-mono">
                <MathView math={`L = ${selectedProblem.resultLatex}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Step Breakdown Flow (2 columns) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-stone-300/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-800" />
                推导拆解步骤 ({activeStepIndex + 1} / {selectedProblem.steps.length})
              </h3>
              <div className="flex items-center space-x-1">
                {selectedProblem.steps.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveStepIndex(idx)}
                    className={`w-6 h-6 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      activeStepIndex === idx
                        ? 'bg-amber-800 text-white'
                        : idx <= activeStepIndex
                        ? 'bg-amber-100 text-amber-950'
                        : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Render Steps */}
            <div className="space-y-4">
              {selectedProblem.steps.map((step, idx) => {
                const isVisible = idx <= activeStepIndex;
                const isCurrent = idx === activeStepIndex;

                if (!isVisible) return null;

                return (
                  <div
                    key={step.stepNumber}
                    className={`p-5 rounded-xl border transition-all duration-300 space-y-3 ${
                      isCurrent
                        ? 'bg-white border-amber-500 shadow-2xs ring-2 ring-amber-500/20'
                        : 'bg-stone-100/60 border-stone-200/90 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold font-mono">
                          {step.stepNumber}
                        </span>
                        <h4 className="text-sm font-bold text-stone-900">
                          <MathText text={step.title} />
                        </h4>
                      </div>
                      {step.keyRule && (
                        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${step.badgeColor || 'bg-stone-200 text-stone-800 border-stone-300'}`}>
                          <MathText text={step.keyRule} />
                        </span>
                      )}
                    </div>

                    <div className="p-3.5 bg-stone-900 text-stone-100 rounded-lg text-center font-mono border border-stone-800">
                      <MathView block math={step.latexMethod} />
                    </div>

                    <p className="text-xs text-stone-700 leading-relaxed font-sans pl-1">
                      <MathText text={step.explanation} />
                    </p>
                  </div>
                );
              })}
            </div>

            {activeStepIndex < selectedProblem.steps.length - 1 && (
              <button
                onClick={() => setActiveStepIndex((prev) => Math.min(selectedProblem.steps.length - 1, prev + 1))}
                className="w-full py-2.5 bg-stone-200/80 hover:bg-stone-300/80 text-stone-900 rounded-xl text-xs font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer border border-stone-300/80"
              >
                <span>下一步推导</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {activeStepIndex === selectedProblem.steps.length - 1 && (
              <div className="p-3 bg-emerald-50/80 text-emerald-950 border border-emerald-300/80 rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                推导完毕，已完美证实极限结果！
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


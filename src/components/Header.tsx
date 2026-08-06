import React from 'react';
import { ModuleId } from '../types';
import { MathText } from './MathView';
import {
  Compass,
  Sliders,
  Sparkles,
  BookOpen,
  Code2,
  Bot,
  FileSpreadsheet,
  Sigma,
} from 'lucide-react';

interface HeaderProps {
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
}

const MODULES: { id: ModuleId; num: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'philosophy', num: '1', label: '核心思想', icon: Compass },
  { id: 'sandbox', num: '2', label: '极限沙盒', icon: Sliders },
  { id: 'solver', num: '3', label: '求解全拆解', icon: Sparkles },
  { id: 'applications', num: '4', label: '经典应用', icon: BookOpen },
  { id: 'code', num: '5', label: '代码引擎', icon: Code2 },
  { id: 'ai', num: '6', label: 'AI 敛散诊断', icon: Bot },
  { id: 'report', num: '7', label: '报告导出', icon: FileSpreadsheet },
];

export const Header: React.FC<HeaderProps> = ({ activeModule, setActiveModule }) => {
  return (
    <header className="bg-[#FAF8F5] border-b border-stone-200/90 sticky top-0 z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3.5 gap-3">
          {/* Logo & Brand Title */}
          <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-stone-800 text-amber-100 flex items-center justify-center shadow-xs font-serif font-bold text-xl border border-stone-700">
                <Sigma className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-stone-900 tracking-tight flex items-center gap-2">
                  极限思想与微积分实验室
                  <span className="text-xs font-semibold px-2 py-0.5 bg-amber-100/80 text-amber-900 border border-amber-300/60 rounded-md">
                    v2.5
                  </span>
                </h1>
                <p className="text-xs text-stone-600 font-sans hidden sm:block mt-0.5">
                  <MathText text="以直代曲 · 无限逼近 · $\varepsilon-\delta$ 几何哲学与计算引擎" />
                </p>
              </div>
            </div>
          </div>

          {/* Sliced Navigation Modules Bar */}
          <nav className="flex items-center overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none space-x-1 bg-stone-200/60 p-1.5 rounded-xl border border-stone-300/70">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const isActive = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => setActiveModule(mod.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-stone-900 text-stone-100 shadow-2xs border border-stone-800 font-bold'
                      : 'text-stone-700 hover:text-stone-900 hover:bg-stone-200/80'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isActive ? 'bg-amber-600 text-white' : 'bg-stone-300/80 text-stone-700'
                  }`}>
                    {mod.num}
                  </span>
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-stone-600'}`} />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};


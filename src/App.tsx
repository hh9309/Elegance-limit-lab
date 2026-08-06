import React, { useState } from 'react';
import { ModuleId } from './types';
import { Header } from './components/Header';
import { CorePhilosophy } from './components/CorePhilosophy';
import { LimitSandbox } from './components/LimitSandbox';
import { StepSolver } from './components/StepSolver';
import { ClassicApplications } from './components/ClassicApplications';
import { CodeEngine } from './components/CodeEngine';
import { AIDiagnostics } from './components/AIDiagnostics';
import { ReportExporter } from './components/ReportExporter';
import { Sigma } from 'lucide-react';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('philosophy');

  return (
    <div className="min-h-screen bg-stone-50/80 text-stone-800 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Top Header & Sliced Module Selector */}
      <Header activeModule={activeModule} setActiveModule={setActiveModule} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeModule === 'philosophy' && <CorePhilosophy />}
        {activeModule === 'sandbox' && <LimitSandbox />}
        {activeModule === 'solver' && <StepSolver />}
        {activeModule === 'applications' && <ClassicApplications />}
        {activeModule === 'code' && <CodeEngine />}
        {activeModule === 'ai' && <AIDiagnostics />}
        {activeModule === 'report' && <ReportExporter />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-200 mt-12 py-6 text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-teal-700 text-white flex items-center justify-center font-serif font-bold text-xs">
              <Sigma className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-stone-700">极限思想与微积分实验室</span>
            <span>· 割圆为直，无限逼近</span>
          </div>

          <div className="flex items-center space-x-4 text-stone-400 font-mono text-[11px]">
            <span>KaTeX v0.16.8</span>
            <span>·</span>
            <span>SymPy Kernel</span>
            <span>·</span>
            <span>AI Multi-LLM Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

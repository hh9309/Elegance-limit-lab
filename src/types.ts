export type ModuleId =
  | 'philosophy'
  | 'sandbox'
  | 'solver'
  | 'applications'
  | 'code'
  | 'ai'
  | 'report';

export interface PresetFunction {
  id: string;
  name: string;
  latex: string;
  type: 'function' | 'sequence';
  expressionStr: string; // JavaScript math string e.g. "Math.sin(x)/x"
  targetX: number; // e.g. 0
  limitValue: number; // e.g. 1
  isUndefinedAtTarget?: boolean; // e.g. true for sin(x)/x at 0
  domain: [number, number]; // Plot x range e.g. [-3, 3]
  yRange: [number, number]; // Plot y range e.g. [-0.5, 2]
  description: string;
  discontinuityType?: 'removable' | 'jump' | 'infinite' | 'oscillatory' | 'none';
  defaultEpsilon: number;
  defaultDelta: number;
}

export interface LimitStep {
  stepNumber: number;
  title: string;
  latexMethod: string;
  explanation: string;
  keyRule?: string;
  badgeColor?: string;
}

export interface SolverProblem {
  id: string;
  category: 'indeterminate_lhopital' | 'infinitesimal' | 'squeeze' | 'one_infinity' | 'monotone_bounded' | 'recurrence';
  categoryName: string;
  title: string;
  problemLatex: string;
  target: string;
  resultLatex: string;
  summary: string;
  steps: LimitStep[];
}

export type ApplicationTab =
  | 'calculus'
  | 'taylor'
  | 'polygon'
  | 'compounding'
  | 'snowflake';

export interface SymPySnippet {
  id: string;
  title: string;
  category: string;
  code: string;
  description: string;
  expectedOutput: string;
}

export interface ReportData {
  title: string;
  studentName: string;
  date: string;
  selectedFunction: PresetFunction;
  epsilon: number;
  delta: number;
  solverProblem?: SolverProblem;
  aiDiagnosis?: string;
  taylorDegree?: number;
  notes: string;
}

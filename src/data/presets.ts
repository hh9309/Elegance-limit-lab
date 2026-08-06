import { PresetFunction, SolverProblem, SymPySnippet } from '../types';

export const PRESET_FUNCTIONS: PresetFunction[] = [
  {
    id: 'sinc',
    name: '经典第一重要极限',
    latex: 'f(x) = \\frac{\\sin x}{x}',
    type: 'function',
    expressionStr: 'Math.sin(x) / x',
    targetX: 0,
    limitValue: 1,
    isUndefinedAtTarget: true,
    domain: [-4, 4],
    yRange: [-0.5, 1.5],
    description: '在 x = 0 处无意义（可去间断点），但当 x 趋近于 0 时，正弦线段与弧长及正切线段被夹逼，极限精确等于 1。',
    discontinuityType: 'removable',
    defaultEpsilon: 0.15,
    defaultDelta: 0.95,
  },
  {
    id: 'e_limit',
    name: '第二重要极限 (指数形)',
    latex: 'f(x) = \\left(1 + \\frac{1}{x}\\right)^x',
    type: 'function',
    expressionStr: 'Math.pow(1 + 1/x, x)',
    targetX: 100, // representing infinity
    limitValue: Math.E, // ~2.71828
    domain: [1, 50],
    yRange: [1.5, 3.2],
    description: '连续复利与自然对数的基石。当 x 趋于无穷大时，底数趋于 1，指数趋于无穷大 ($1^\\infty$ 型未定式)，收敛于自然底数 e。',
    discontinuityType: 'none',
    defaultEpsilon: 0.2,
    defaultDelta: 15,
  },
  {
    id: 'removable_poly',
    name: '多项式分式可去间断',
    latex: 'f(x) = \\frac{x^2 - 1}{x - 1}',
    type: 'function',
    expressionStr: '(x*x - 1) / (x - 1)',
    targetX: 1,
    limitValue: 2,
    isUndefinedAtTarget: true,
    domain: [-1, 3],
    yRange: [0, 4],
    description: '因式分解化简 $(x-1)(x+1)/(x-1) = x+1$。在 x = 1 处形成一个“空心洞”，极限值为 2。',
    discontinuityType: 'removable',
    defaultEpsilon: 0.2,
    defaultDelta: 0.2,
  },
  {
    id: 'oscillatory',
    name: '高频振荡函数',
    latex: 'f(x) = \\sin\\left(\\frac{1}{x}\\right)',
    type: 'function',
    expressionStr: 'Math.sin(1 / x)',
    targetX: 0,
    limitValue: 0, // does not exist
    isUndefinedAtTarget: true,
    domain: [-0.5, 0.5],
    yRange: [-1.2, 1.2],
    description: '当 x 趋近 0 时，1/x 趋于无穷，正弦函数在 [-1, 1] 之间无限快速振荡，左右极限均不存在（振荡间断）。',
    discontinuityType: 'oscillatory',
    defaultEpsilon: 0.3,
    defaultDelta: 0.08,
  },
  {
    id: 'jump_sign',
    name: '跳跃间断点函数',
    latex: 'f(x) = \\frac{|x|}{x}',
    type: 'function',
    expressionStr: 'Math.abs(x) / x',
    targetX: 0,
    limitValue: 0, // left is -1, right is 1
    isUndefinedAtTarget: true,
    domain: [-2, 2],
    yRange: [-1.5, 1.5],
    description: '左极限当 x -> 0- 时为 -1，右极限当 x -> 0+ 时为 +1。左右极限不相等，形成有限跳跃间断。',
    discontinuityType: 'jump',
    defaultEpsilon: 0.2,
    defaultDelta: 0.5,
  },
  {
    id: 'dampened_osc',
    name: '夹逼定理典型 (振荡衰减)',
    latex: 'f(x) = x \\sin\\left(\\frac{1}{x}\\right)',
    type: 'function',
    expressionStr: 'x * Math.sin(1 / x)',
    targetX: 0,
    limitValue: 0,
    isUndefinedAtTarget: true,
    domain: [-0.8, 0.8],
    yRange: [-0.8, 0.8],
    description: '受包络线 $-|x| \\le x \\sin(1/x) \\le |x|$ 夹逼，尽管振荡剧烈，但振幅被 x 压缩至 0，极限精确为 0。',
    discontinuityType: 'removable',
    defaultEpsilon: 0.15,
    defaultDelta: 0.15,
  },
  {
    id: 'seq_harmonic',
    name: '交错调和数列',
    latex: 'a_n = \\frac{(-1)^{n+1}}{n}',
    type: 'sequence',
    expressionStr: 'Math.pow(-1, n+1) / n',
    targetX: 100, // n -> infinity
    limitValue: 0,
    domain: [1, 30],
    yRange: [-1.2, 1.2],
    description: '正负交替在 0 附近振荡衰减，对于任意 epsilon，只要项数 N > 1/epsilon，后续所有项均落入 ( -epsilon, +epsilon ) 带内。',
    defaultEpsilon: 0.1,
    defaultDelta: 10,
  },
];

export const SOLVER_PROBLEMS: SolverProblem[] = [
  {
    id: 'lhopital_1',
    category: 'indeterminate_lhopital',
    categoryName: '0/0 型洛必达法则',
    title: '三角与多项式混合 0/0 未定式',
    problemLatex: '\\lim_{x \\to 0} \\frac{\\tan x - x}{x - \\sin x}',
    target: 'x \\to 0',
    resultLatex: '2',
    summary: '直接代入呈现 0/0 型未定式。通过连续两次应用洛必达法则求导，或结合等价无穷小展开，快速锁定极限为 2。',
    steps: [
      {
        stepNumber: 1,
        title: '形态识别与验证',
        latexMethod: '\\lim_{x \\to 0} (\\tan x - x) = 0, \\quad \\lim_{x \\to 0} (x - \\sin x) = 0',
        explanation: '当 $x \\to 0$ 时，分子与分母均为 0，确定属于 $\\frac{0}{0}$ 型未定式，满足洛必达法则适用条件。',
        keyRule: '未定式检验',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      },
      {
        stepNumber: 2,
        title: '第一次应用洛必达法则（分子分母分别求导）',
        latexMethod: '\\lim_{x \\to 0} \\frac{(\\tan x - x)\'}{(x - \\sin x)\'} = \\lim_{x \\to 0} \\frac{\\sec^2 x - 1}{1 - \\cos x}',
        explanation: '利用三角导数公式 $(\\tan x)\' = \\sec^2 x$ 和 $(\\sin x)\' = \\cos x$。化简分子得 $\\sec^2 x - 1 = \\tan^2 x$。',
        keyRule: '求导法则',
        badgeColor: 'bg-teal-100 text-teal-800 border-teal-300',
      },
      {
        stepNumber: 3,
        title: '等价无穷小化简替换',
        latexMethod: '\\lim_{x \\to 0} \\frac{\\tan^2 x}{1 - \\cos x} = \\lim_{x \\to 0} \\frac{x^2}{\\frac{1}{2}x^2}',
        explanation: '当 $x \\to 0$ 时，$\\tan x \\sim x \\implies \\tan^2 x \\sim x^2$；$1 - \\cos x \\sim \\frac{1}{2}x^2$。替换后分子分母均消去 $x^2$。',
        keyRule: '等价无穷小',
        badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      },
      {
        stepNumber: 4,
        title: '化简得出最终极限',
        latexMethod: '\\lim_{x \\to 0} \\frac{x^2}{\\frac{1}{2}x^2} = \\frac{1}{1/2} = 2',
        explanation: '消去公因式 $x^2$，最终极限值为精确常数 2。',
        keyRule: '算术化简',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      },
    ],
  },
  {
    id: 'infinitesimal_1',
    category: 'infinitesimal',
    categoryName: '等价无穷小乘除替换',
    title: '复合等价无穷小求解',
    problemLatex: '\\lim_{x \\to 0} \\frac{\\ln(1 + x) \\cdot (e^x - 1)}{1 - \\cos(2x)}',
    target: 'x \\to 0',
    resultLatex: '\\frac{1}{2}',
    summary: '利用乘积因子可独立等价替换性质：\\ln(1+x) \\sim x, e^x-1 \\sim x, 1-\\cos(2x) \\sim \\frac{1}{2}(2x)^2 = 2x^2。',
    steps: [
      {
        stepNumber: 1,
        title: '因子等价分析',
        latexMethod: '\\ln(1+x) \\sim x, \\quad e^x - 1 \\sim x \\quad (x \\to 0)',
        explanation: '分子为乘积形式，各因子均可单独用其一阶等价无穷小替换：分子 $\\sim x \\cdot x = x^2$。',
        keyRule: '乘积因子替换规则',
        badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      },
      {
        stepNumber: 2,
        title: '分母余弦差化简',
        latexMethod: '1 - \\cos(u) \\sim \\frac{1}{2}u^2 \\implies 1 - \\cos(2x) \\sim \\frac{1}{2}(2x)^2 = 2x^2',
        explanation: '注意自变量为 $u = 2x$，因此分母等价于 $\\frac{1}{2} \\cdot 4x^2 = 2x^2$。',
        keyRule: '复合无穷小',
        badgeColor: 'bg-teal-100 text-teal-800 border-teal-300',
      },
      {
        stepNumber: 3,
        title: '代换并计算',
        latexMethod: '\\lim_{x \\to 0} \\frac{x \\cdot x}{2x^2} = \\lim_{x \\to 0} \\frac{x^2}{2x^2} = \\frac{1}{2}',
        explanation: '消去非零因子 $x^2$，直接得到极限值 1/2。',
        keyRule: '比值化简',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      },
    ],
  },
  {
    id: 'squeeze_1',
    category: 'squeeze',
    categoryName: '夹逼定理 (Squeeze Theorem)',
    title: 'n 项和数列极限',
    problemLatex: '\\lim_{n \\to \\infty} \\sum_{k=1}^n \\frac{1}{\\sqrt{n^2 + k}}',
    target: 'n \\to \\infty',
    resultLatex: '1',
    summary: '分子均为 1，分母介于 \\sqrt{n^2+1} 与 \\sqrt{n^2+n} 之间。通过放大缩小放缩法夹逼，两侧极限均收敛于 1。',
    steps: [
      {
        stepNumber: 1,
        title: '建立不等式放大与缩小',
        latexMethod: '\\frac{1}{\\sqrt{n^2 + n}} \\le \\frac{1}{\\sqrt{n^2 + k}} \\le \\frac{1}{\\sqrt{n^2 + 1}} \\quad (k = 1, 2, \\dots, n)',
        explanation: '由于分母 $\\sqrt{n^2+k}$ 随着 $k$ 的增大而增大，整体项随 $k$ 增大而减小。',
        keyRule: '单调放缩法',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      },
      {
        stepNumber: 2,
        title: '累加求和得两侧夹逼数列',
        latexMethod: '\\frac{n}{\\sqrt{n^2 + n}} \\le S_n \\le \\frac{n}{\\sqrt{n^2 + 1}}',
        explanation: '将 $n$ 个最小项和最大项相加，得到上下界数列 $L_n$ 和 $U_n$。',
        keyRule: '和式边界',
        badgeColor: 'bg-teal-100 text-teal-800 border-teal-300',
      },
      {
        stepNumber: 3,
        title: '计算两侧极限',
        latexMethod: '\\lim_{n \\to \\infty} \\frac{n}{\\sqrt{n^2 + n}} = 1, \\quad \\lim_{n \\to \\infty} \\frac{n}{\\sqrt{n^2 + 1}} = 1',
        explanation: '分子分母同除以 $n$，当 $n \\to \\infty$ 时，两侧数列均趋于 1。',
        keyRule: '两端求极',
        badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      },
      {
        stepNumber: 4,
        title: '由夹逼定理得出结论',
        latexMethod: '1 \\le \\lim_{n \\to \\infty} S_n \\le 1 \\implies \\lim_{n \\to \\infty} S_n = 1',
        explanation: '根据两边夹（三判官）定理，原数列极限必为 1。',
        keyRule: '夹逼定理结论',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      },
    ],
  },
  {
    id: 'recurrence_1',
    category: 'recurrence',
    categoryName: '单调有界与递推数列',
    title: '嵌套平方根递推数列',
    problemLatex: 'a_1 = \\sqrt{2}, \\quad a_{n+1} = \\sqrt{2 + a_n}',
    target: 'n \\to \\infty',
    resultLatex: '2',
    summary: '第一步证明单调递增 ($a_n < a_{n+1}$)，第二步证明有上界 ($a_n < 2$)，第三步由单调有界准则确立极限存在，最后解代数方程 L = \\sqrt{2+L}。',
    steps: [
      {
        stepNumber: 1,
        title: '归纳法证明有上界 $a_n < 2$',
        latexMethod: 'a_1 = \\sqrt{2} < 2; \\quad \\text{若 } a_k < 2 \\implies a_{k+1} = \\sqrt{2 + a_k} < \\sqrt{2+2} = 2',
        explanation: '由数学归纳法可知，数列所有项均被 2 严格控制。',
        keyRule: '有界性证明',
        badgeColor: 'bg-teal-100 text-teal-800 border-teal-300',
      },
      {
        stepNumber: 2,
        title: '证明单调递增 $a_{n+1} > a_n$',
        latexMethod: 'a_{n+1}^2 - a_n^2 = (2 + a_n) - a_n^2 = (2 - a_n)(1 + a_n) > 0',
        explanation: '因为 $a_n < 2$ 且 $a_n > 0$，所以 $a_{n+1}^2 - a_n^2 > 0$，数列单调递增。',
        keyRule: '单调性证明',
        badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      },
      {
        stepNumber: 3,
        title: '应用单调有界收敛准则',
        latexMethod: '\\exists L = \\lim_{n \\to \\infty} a_n',
        explanation: '单调有界数列必有极限。设极限为 $L$。',
        keyRule: '单调有界准则',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      },
      {
        stepNumber: 4,
        title: '两边取极限解代数方程',
        latexMethod: 'L = \\sqrt{2 + L} \\implies L^2 - L - 2 = 0 \\implies (L-2)(L+1) = 0',
        explanation: '因为 $a_n > 0$，舍去负根 $L = -1$，得到 $L = 2$。',
        keyRule: '极限方程求解',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      },
    ],
  },
];

export const SYMPY_SNIPPETS: SymPySnippet[] = [
  {
    id: 'sympy_basic_limit',
    title: '1. 符号极限求解 (sympy.limit)',
    category: '基础极限',
    code: `import sympy as sp

x = sp.Symbol('x')
# 第一重要极限 sin(x)/x 当 x -> 0
f = sp.sin(x) / x
lim_val = sp.limit(f, x, 0)

print(f"原函数: {f}")
print(f"当 x -> 0 时的极限为: {lim_val}")
`,
    description: '使用 SymPy 的 limit 函数，能够自动处理 0/0 未定式、无穷大及复数域极限。',
    expectedOutput: '原函数: sin(x)/x\n当 x -> 0 时的极限为: 1',
  },
  {
    id: 'sympy_left_right',
    title: '2. 左右极限与单侧逼近',
    category: '单侧极限',
    code: `import sympy as sp

x = sp.Symbol('x')
# 跳跃函数 |x|/x
f = sp.Abs(x) / x

left_lim = sp.limit(f, x, 0, dir='-')
right_lim = sp.limit(f, x, 0, dir='+')

print(f"x -> 0- 左极限: {left_lim}")
print(f"x -> 0+ 右极限: {right_lim}")
print(f"左右极限相等吗? {left_lim == right_lim}")
`,
    description: '使用 dir="-" 与 dir="+" 参数精确求取单侧极限，用于诊断跳跃间断点。',
    expectedOutput: 'x -> 0- 左极限: -1\nx -> 0+ 右极限: 1\n左右极限相等吗? False',
  },
  {
    id: 'sympy_taylor',
    title: '3. 泰勒级数展开 (sympy.series)',
    category: '泰勒展开',
    code: `import sympy as sp

x = sp.Symbol('x')
# e^x 在 x = 0 处展开至 5 阶
f = sp.exp(x)
taylor_poly = sp.series(f, x, 0, n=6).removeO()

print("e^x 的 5 阶泰勒逼近多项式:")
print(taylor_poly)
`,
    description: '使用 series 快速获取多项式逼近，并使用 removeO() 剥离 Big-O 佩亚诺余项。',
    expectedOutput: 'e^x 的 5 阶泰勒逼近多项式:\nx**5/120 + x**4/24 + x**3/6 + x**2/2 + x + 1',
  },
  {
    id: 'sympy_series_sum',
    title: '4. 无穷级数求和 (sympy.summation)',
    category: '级数求和',
    code: `import sympy as sp

n = sp.Symbol('n', integer=True, positive=True)
# 巴塞尔问题: sum_{n=1}^\infty 1/n^2 = pi^2 / 6
s = sp.summation(1 / n**2, (n, 1, sp.oo))

print("Basel 问题 sum_{n=1}^\\infty 1/n^2 的精准和:")
print(s)
`,
    description: 'SymPy 自带强悍的推导计算引擎，可直接解出欧拉证明的 Basel 问题。',
    expectedOutput: 'Basel 问题 sum_{n=1}^\\infty 1/n^2 的精准和:\npi**2/6',
  },
];

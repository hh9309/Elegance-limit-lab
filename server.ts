import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// AI Singularity and Convergence Diagnosis Route
app.post("/api/ai/diagnose", async (req, res) => {
  try {
    const { functionExpr, pointX, limitValue, limitType, additionalNotes, customApiKey, selectedModel } = req.body;

    const effectiveKey = customApiKey || process.env.GEMINI_API_KEY;
    if (!effectiveKey) {
      return res.status(400).json({
        error: "未指定 API-Key，所有大模型调用必须输入 API-Key 后才能调用。",
      });
    }

    const client = new GoogleGenAI({
      apiKey: effectiveKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const prompt = `你是一位顶尖的微积分与数学分析专家。请对以下函数/数列在指定点的极限、敛散性及奇异点（间断点）进行严密的数学分析与直观物理解释：

【目标对象】: ${functionExpr || "f(x) = sin(x)/x"}
【逼近目标/极限点】: x -> ${pointX ?? "0"}
【计算极限参考值】: ${limitValue ?? "未知"}
【极限类型】: ${limitType || "函数极限"}
${additionalNotes ? `【补充背景】: ${additionalNotes}` : ""}

请提供结构化的分析诊断报告（使用 Markdown 格式，适当引入 LaTeX 公式，如 $\\varepsilon-\\delta$ 或 $\\lim_{x \\to x_0} f(x)$），包含以下五个维度：

1. **奇异点/间断点分类诊断**：
   - 在该点的连续性状态（连续、可去间断、跳跃间断、无穷间断、振荡间断）
   - 左右极限 $\\lim_{x \\to x_0^-} f(x)$ 与 $\\lim_{x \\to x_0^+} f(x)$ 的具体表现及是否相等
2. **几何直观与物理图像**：
   - 用生动形象的比喻解释“以直代曲”或“无限逼近”在此处的几何表现
   - 图像在该点附近的局部拓扑特征
3. **严密数学验证 ($\\\\varepsilon-\\\\delta$ 或 $\\\\varepsilon-N$)**：
   - 给出对于给定的 $\\\\varepsilon > 0$，对应的 $\\\\delta(\\\\varepsilon)$ 或 $N(\\\\varepsilon)$ 显式关系式推导或估算思想
4. **常用解法与避坑指南**：
   - 破解该极限的核心工具（如洛必达法则、等价无穷小替换、泰勒展开、夹逼定理等）
   - 初学者极易犯错的坑（如盲目洛必达、忽略左右极限不相等、等价无穷小滥用于加减法等）
5. **前沿/工程拓展应用**：
   - 该极限/函数在信号处理、工程逼近、物理建模或分形几何中的应用

请保持语气专业严谨、切中要害、兼具启发性与教学美感。`;

    const modelName = selectedModel === "deepseek-v4-pro" ? "gemini-2.5-flash" : "gemini-2.5-flash";

    const response = await client.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        temperature: 0.3,
      },
    });

    const markdownOutput = response.text || "未获取到分析结果。";
    res.json({ result: markdownOutput });
  } catch (err: any) {
    console.error("AI Diagnose Error:", err);
    res.status(500).json({
      error: "AI 诊断请求失败：" + (err?.message || String(err)),
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

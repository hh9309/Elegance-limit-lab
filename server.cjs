var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var apiKey = process.env.GEMINI_API_KEY;
var aiClient = null;
if (apiKey) {
  aiClient = new import_genai.GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
app.post("/api/ai/diagnose", async (req, res) => {
  try {
    const { functionExpr, pointX, limitValue, limitType, additionalNotes, customApiKey, selectedModel } = req.body;
    const effectiveKey = customApiKey || process.env.GEMINI_API_KEY;
    if (!effectiveKey) {
      return res.status(400).json({
        error: "\u672A\u6307\u5B9A API-Key\uFF0C\u6240\u6709\u5927\u6A21\u578B\u8C03\u7528\u5FC5\u987B\u8F93\u5165 API-Key \u540E\u624D\u80FD\u8C03\u7528\u3002"
      });
    }
    const client = new import_genai.GoogleGenAI({
      apiKey: effectiveKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
    const prompt = `\u4F60\u662F\u4E00\u4F4D\u9876\u5C16\u7684\u5FAE\u79EF\u5206\u4E0E\u6570\u5B66\u5206\u6790\u4E13\u5BB6\u3002\u8BF7\u5BF9\u4EE5\u4E0B\u51FD\u6570/\u6570\u5217\u5728\u6307\u5B9A\u70B9\u7684\u6781\u9650\u3001\u655B\u6563\u6027\u53CA\u5947\u5F02\u70B9\uFF08\u95F4\u65AD\u70B9\uFF09\u8FDB\u884C\u4E25\u5BC6\u7684\u6570\u5B66\u5206\u6790\u4E0E\u76F4\u89C2\u7269\u7406\u89E3\u91CA\uFF1A

\u3010\u76EE\u6807\u5BF9\u8C61\u3011: ${functionExpr || "f(x) = sin(x)/x"}
\u3010\u903C\u8FD1\u76EE\u6807/\u6781\u9650\u70B9\u3011: x -> ${pointX ?? "0"}
\u3010\u8BA1\u7B97\u6781\u9650\u53C2\u8003\u503C\u3011: ${limitValue ?? "\u672A\u77E5"}
\u3010\u6781\u9650\u7C7B\u578B\u3011: ${limitType || "\u51FD\u6570\u6781\u9650"}
${additionalNotes ? `\u3010\u8865\u5145\u80CC\u666F\u3011: ${additionalNotes}` : ""}

\u8BF7\u63D0\u4F9B\u7ED3\u6784\u5316\u7684\u5206\u6790\u8BCA\u65AD\u62A5\u544A\uFF08\u4F7F\u7528 Markdown \u683C\u5F0F\uFF0C\u9002\u5F53\u5F15\u5165 LaTeX \u516C\u5F0F\uFF0C\u5982 $\\varepsilon-\\delta$ \u6216 $\\lim_{x \\to x_0} f(x)$\uFF09\uFF0C\u5305\u542B\u4EE5\u4E0B\u4E94\u4E2A\u7EF4\u5EA6\uFF1A

1. **\u5947\u5F02\u70B9/\u95F4\u65AD\u70B9\u5206\u7C7B\u8BCA\u65AD**\uFF1A
   - \u5728\u8BE5\u70B9\u7684\u8FDE\u7EED\u6027\u72B6\u6001\uFF08\u8FDE\u7EED\u3001\u53EF\u53BB\u95F4\u65AD\u3001\u8DF3\u8DC3\u95F4\u65AD\u3001\u65E0\u7A77\u95F4\u65AD\u3001\u632F\u8361\u95F4\u65AD\uFF09
   - \u5DE6\u53F3\u6781\u9650 $\\lim_{x \\to x_0^-} f(x)$ \u4E0E $\\lim_{x \\to x_0^+} f(x)$ \u7684\u5177\u4F53\u8868\u73B0\u53CA\u662F\u5426\u76F8\u7B49
2. **\u51E0\u4F55\u76F4\u89C2\u4E0E\u7269\u7406\u56FE\u50CF**\uFF1A
   - \u7528\u751F\u52A8\u5F62\u8C61\u7684\u6BD4\u55BB\u89E3\u91CA\u201C\u4EE5\u76F4\u4EE3\u66F2\u201D\u6216\u201C\u65E0\u9650\u903C\u8FD1\u201D\u5728\u6B64\u5904\u7684\u51E0\u4F55\u8868\u73B0
   - \u56FE\u50CF\u5728\u8BE5\u70B9\u9644\u8FD1\u7684\u5C40\u90E8\u62D3\u6251\u7279\u5F81
3. **\u4E25\u5BC6\u6570\u5B66\u9A8C\u8BC1 ($\\\\varepsilon-\\\\delta$ \u6216 $\\\\varepsilon-N$)**\uFF1A
   - \u7ED9\u51FA\u5BF9\u4E8E\u7ED9\u5B9A\u7684 $\\\\varepsilon > 0$\uFF0C\u5BF9\u5E94\u7684 $\\\\delta(\\\\varepsilon)$ \u6216 $N(\\\\varepsilon)$ \u663E\u5F0F\u5173\u7CFB\u5F0F\u63A8\u5BFC\u6216\u4F30\u7B97\u601D\u60F3
4. **\u5E38\u7528\u89E3\u6CD5\u4E0E\u907F\u5751\u6307\u5357**\uFF1A
   - \u7834\u89E3\u8BE5\u6781\u9650\u7684\u6838\u5FC3\u5DE5\u5177\uFF08\u5982\u6D1B\u5FC5\u8FBE\u6CD5\u5219\u3001\u7B49\u4EF7\u65E0\u7A77\u5C0F\u66FF\u6362\u3001\u6CF0\u52D2\u5C55\u5F00\u3001\u5939\u903C\u5B9A\u7406\u7B49\uFF09
   - \u521D\u5B66\u8005\u6781\u6613\u72AF\u9519\u7684\u5751\uFF08\u5982\u76F2\u76EE\u6D1B\u5FC5\u8FBE\u3001\u5FFD\u7565\u5DE6\u53F3\u6781\u9650\u4E0D\u76F8\u7B49\u3001\u7B49\u4EF7\u65E0\u7A77\u5C0F\u6EE5\u7528\u4E8E\u52A0\u51CF\u6CD5\u7B49\uFF09
5. **\u524D\u6CBF/\u5DE5\u7A0B\u62D3\u5C55\u5E94\u7528**\uFF1A
   - \u8BE5\u6781\u9650/\u51FD\u6570\u5728\u4FE1\u53F7\u5904\u7406\u3001\u5DE5\u7A0B\u903C\u8FD1\u3001\u7269\u7406\u5EFA\u6A21\u6216\u5206\u5F62\u51E0\u4F55\u4E2D\u7684\u5E94\u7528

\u8BF7\u4FDD\u6301\u8BED\u6C14\u4E13\u4E1A\u4E25\u8C28\u3001\u5207\u4E2D\u8981\u5BB3\u3001\u517C\u5177\u542F\u53D1\u6027\u4E0E\u6559\u5B66\u7F8E\u611F\u3002`;
    const modelName = selectedModel === "deepseek-v4-pro" ? "gemini-2.5-flash" : "gemini-2.5-flash";
    const response = await client.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        temperature: 0.3
      }
    });
    const markdownOutput = response.text || "\u672A\u83B7\u53D6\u5230\u5206\u6790\u7ED3\u679C\u3002";
    res.json({ result: markdownOutput });
  } catch (err) {
    console.error("AI Diagnose Error:", err);
    res.status(500).json({
      error: "AI \u8BCA\u65AD\u8BF7\u6C42\u5931\u8D25\uFF1A" + (err?.message || String(err))
    });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map

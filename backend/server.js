import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const CLAUDE_KEY = process.env.ANTHROPIC_API_KEY;

const STOCKS = [
  { name: "Waaree Energies", cmp: 2640, roe: 24.8, debt: 0.18, pe: 35, upto: 70, conf: 89 },
  { name: "Suzlon Energy", cmp: 54, roe: 31, debt: 0.0, pe: 28, upto: 60, conf: 82 },
  { name: "KPIT Tech", cmp: 1420, roe: 27, debt: 0.05, pe: 58, upto: 45, conf: 78 }
];

function score(s) {
  let val = 0;
  val += s.roe > 20 ? 2 : 1;
  val += s.debt < 0.5 ? 2 : 1;
  val += s.upto > 30 ? 2 : 1;
  val += s.pe < 40 ? 2 : 1;
  val += s.conf / 20;
  return Math.min(10, val);
}

app.get("/api/best-stock", (req, res) => {
  const best = STOCKS.map(s => ({ ...s, score: score(s) }))
    .sort((a, b) => b.score - a.score)[0];
  res.json(best);
});

async function callGPT(prompt) {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENAI_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    })
  });
  const d = await r.json();
  return d.choices?.[0]?.message?.content || "";
}

async function callClaude(prompt) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": CLAUDE_KEY,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    })
  });
  const d = await r.json();
  return d.content?.map(x => x.text).join("") || "";
}

app.post("/api/analyze", async (req, res) => {
  const { prompt } = req.body;

  try {
    const [gpt, claude] = await Promise.all([
      callGPT(prompt),
      callClaude(prompt)
    ]);

    res.json({ output: `🔥 FINAL ANSWER

${gpt}

---
📊 DEEP ANALYSIS
${claude}` });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log("Server running"));
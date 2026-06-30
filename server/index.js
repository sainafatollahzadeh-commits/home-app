import express from "express";
import { readFileSync } from "fs";

const app = express();
app.use(express.json());

function getApiKey() {
  if (process.env.ANTHROPIC_API_KEY) return { header: "x-api-key", value: process.env.ANTHROPIC_API_KEY };
  const tokenFile = process.env.CLAUDE_SESSION_INGRESS_TOKEN_FILE;
  if (tokenFile) {
    try { return { header: "Authorization", value: "Bearer " + readFileSync(tokenFile, "utf8").trim() }; } catch {}
  }
  return null;
}

app.post("/api/recipes", async (req, res) => {
  const auth = getApiKey();
  if (!auth) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY is not configured on the server." });
  }
  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Missing prompt." });
  }

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [auth.header]: auth.value,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 2500,
        messages: [{ role: "user", content: prompt }]
      })
    });

    const text = await upstream.text();
    res.status(upstream.status);
    res.set("Content-Type", "application/json");
    res.send(text);
  } catch (err) {
    res.status(502).json({ error: "Upstream request failed: " + (err?.message || "unknown") });
  }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => console.log(`recipe proxy listening on :${PORT}`));

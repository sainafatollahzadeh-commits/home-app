import express from "express";

const app = express();
app.use(express.json());

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

app.post("/api/recipes", async (req, res) => {
  if (!ANTHROPIC_API_KEY) {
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
        "x-api-key": ANTHROPIC_API_KEY,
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

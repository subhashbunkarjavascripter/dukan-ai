const fetch = require("node-fetch");
const db = require("../db/database");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "../../.env")
});


async function getBusinessInsights(userQuery) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    console.log("🔑 API KEY:", process.env.OPENROUTER_API_KEY);


    if (!apiKey) {
      return "API key missing hai bhai.";
    }

    const totalSales = db.prepare("SELECT SUM(total) as total FROM invoices WHERE is_deleted=0").get()?.total || 0;
    const lowStockCount = db.prepare("SELECT COUNT(*) as count FROM products WHERE stock <= 5").get()?.count || 0;

    const prompt = `
You are Hyntex AI.

RULE:
- Do NOT calculate anything
- Do NOT change numbers
- Just repeat given data in simple Hinglish

DATA:
Aaj ki total sales ₹${totalSales} hai.
Low stock items ${lowStockCount} hai.

User: ${userQuery}

Answer format:
"Aaj ki total sales ₹${totalSales} hai."
`;



    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "http://localhost",
    "X-Title": "Hyntex AI"
  },
  body: JSON.stringify({
    model: "meta-llama/llama-3-8b-instruct",
    messages: [
      {
        role: "system",
        content: "You are Hyntex AI, a smart Indian business assistant. Reply in short Hinglish."
      },
      {
        role: "user",
        content: prompt
      }
    ]
  })
});


    const data = await response.json();

    console.log("🔥 OPENROUTER RESPONSE:", data);

    if (data.choices && data.choices[0]) {
      return data.choices[0].message.content;
    }

    return "AI reply nahi de paaya bhai.";

  } catch (err) {
    console.error("❌ AI ERROR:", err);
    return "AI system error.";
  }
}

module.exports = { getBusinessInsights };

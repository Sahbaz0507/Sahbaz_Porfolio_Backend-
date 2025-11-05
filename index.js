require("dotenv").config();
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(express.json());
const FRONTEND = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({ origin: FRONTEND }));

// ✅ Initialize OpenAI client (NEW SDK syntax)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ✅ Profile context for AI responses
const profileContext = `
Sahbaz Ahmad - Web Developer from Kolkata, India.
Skills: React.js, Node.js, Express, MongoDB, MySQL, HTML, CSS, Tailwind, Bootstrap, Git, Deployment on Vercel/Render.
Experience: ONGC Winter Intern (Database & IT) Jan-Mar 2025. B.Tech Computer Science (2021-2025), Budge Budge Institute of Technology.
Projects: Online Blood Bank Management System (React, Node, MongoDB), Ahmad Laptops e-commerce, Login System (PHP, MySQL), etc.
Contact: sahbazahmad588@gmail.com, +91 98319 76930, GitHub: https://github.com/Sahbaz0507, LinkedIn: https://www.linkedin.com/in/sahbazahmad62049b235
Use this information to answer user queries about Sahbaz, his skills, projects, experience, and contact.
`;

// ✅ Chat Route
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array required" });
    }

    const systemMessage = {
      role: "system",
      content:
        "You are an assistant that answers questions about the web developer Sahbaz Ahmad using the provided profile context.",
    };

    const fullMessages = [
      systemMessage,
      { role: "system", content: profileContext },
      ...messages,
    ];

    const model = process.env.MODEL || "gpt-3.5-turbo";

    // ✅ Correct OpenAI call
    const response = await openai.chat.completions.create({
      model,
      messages: fullMessages,
      max_tokens: 500,
      temperature: 0.2,
    });

    const reply = response.choices[0].message;
    res.json({ reply });
  } catch (error) {
    console.error("Chat error:", error.message);
    res.status(500).json({ error: "Chat failed", details: error.message });
  }
});

// ✅ Root route
app.get("/", (req, res) => {
  res.send({ ok: true, msg: "Sahbaz Portfolio AI backend running 🚀" });
});

// ✅ Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`✅ Backend server running on port ${PORT}`)
);

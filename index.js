require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Configuration, OpenAIApi } = require('openai');

const app = express();
app.use(express.json());
const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({ origin: FRONTEND }));

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

// Basic profile/context about Sahbaz to prime the assistant
const profileContext = `
Sahbaz Ahmad - Web Developer from Kolkata, India.
Skills: React.js, Node.js, Express, MongoDB, MySQL, HTML, CSS, Tailwind, Bootstrap, Git, Deployment on Vercel/Render.
Experience: ONGC Winter Intern (Database & IT) Jan-Mar 2025. B.Tech Computer Science (2021-2025), Budge Budge Institute of Technology.
Projects: Online Blood Bank Management System (React, Node, MongoDB), Ahmad Laptops e-commerce, Login System (PHP, MySQL), etc.
Contact: sahbazahmad588@gmail.com, +91 98319 76930, GitHub: https://github.com/Sahbaz0507, LinkedIn: https://www.linkedin.com/in/sahbazahmad62049b235
Use this information to answer user queries about Sahbaz, his skills, projects, experience, and contact. When asked for code or technical steps, provide concise, practical guidance. If asked about personal opinions, stay neutral.
`;

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if(!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array required' });
    }
    // Prepend system prompt with profile context
    const systemMessage = { role: 'system', content: 'You are an assistant that answers questions about the web developer Sahbaz Ahmad. Use the provided profile context to reply helpfully and concisely.' };
    const profileMessage = { role: 'system', content: profileContext };
    const fullMessages = [systemMessage, profileMessage, ...messages];

    const model = process.env.MODEL || 'gpt-3.5-turbo';
    const resp = await openai.createChatCompletion({
      model,
      messages: fullMessages,
      max_tokens: 500,
      temperature: 0.2,
    });

    const assistant = resp.data.choices[0].message;
    res.json({ reply: assistant });
  } catch (err) {
    console.error('Chat error', err?.response?.data || err.message);
    res.status(500).json({ error: 'Chat failed', details: err?.response?.data || err.message });
  }
});

app.get('/', (req,res)=> res.send({ ok:true, msg:'CuraLink Portfolio AI backend running' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log(`Backend running on port ${PORT}`));

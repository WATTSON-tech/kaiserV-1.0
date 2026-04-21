require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(express.json());
app.use(express.static('public'));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// These are your "Secret Rules" that the public can't see
let systemConfigs = {
    role: "You are a helpful AI assistant.",
    tone: "Friendly and professional.",
    restrictions: "Do not answer questions about other AI models."
};

// This is the path for the Public Chat
app.post('/api/chat', async (req, res) => {
    try {
        const { prompt } = req.body;
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            systemInstruction: `Role: ${systemConfigs.role}. Tone: ${systemConfigs.tone}. Constraints: ${systemConfigs.restrictions}`
        });

        const result = await model.generateContent(prompt);
        res.json({ text: result.response.text() });
    } catch (error) {
        res.status(500).json({ error: "The robot is sleepy. Try again later." });
    }
});

// This is the path for YOUR Secret Settings
app.post('/api/admin/update', (req, res) => {
    const { role, tone, restrictions, password } = req.body;

    // CHANGE 'pizza123' to whatever secret password you want!
    if (password !== "JAMAL_AL_WUJOOD-LOVE_MOHAMMED") {
        return res.status(403).send("Wrong password! No entry!");
    }

    systemConfigs = { role, tone, restrictions };
    res.json({ message: "Robot brain updated!" });
});

app.listen(3000, () => console.log("Robot is awake at http://localhost:3000"));
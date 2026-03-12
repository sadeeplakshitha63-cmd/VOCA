const { GoogleGenerativeAI } = require("@google/generative-ai");
const express = require("express");
const dotenv = require("dotenv");
dotenv.config();

const app = express();
app.use(express.json());

// 1. Gemini API එක සෙට් කිරීම (ඔයාගේ API Key එක මෙතනට දෙන්න)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "YOUR_GEMINI_API_KEY");

app.post("/generate-lesson", async (req, res) => {
    const { topic, subject } = req.body;

    try {
        // 2. අපි කලින් හදපු Master Prompt එක මෙතනට දෙනවා
        const model = genAI.getGenerativeModel({ model: "gemini-pro"});

        const prompt = `
        You are the 'Antigravity Global Educator'. 
        Create a professional lesson on '${topic}' for the subject '${subject}' based on international standards (MIT, Oxford).
        Output MUST be in a valid JSON format with these keys: 
        level, subject, topic, sub_topic, content_markdown, examples, global_facts, keywords.
        Use Markdown for content and LaTeX for formulas.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        // JSON එක පමණක් වෙන් කර ගැනීම (සමහර විට AI එක වෙනත් විස්තරත් එවන නිසා)
        const jsonStart = text.indexOf('{');
        const jsonEnd = text.lastIndexOf('}') + 1;
        const finalJson = JSON.parse(text.substring(jsonStart, jsonEnd));

        // 3. මෙතනදී තමයි Database එකට සේව් කරන Logic එක ලියන්නේ
        // db.query("INSERT INTO lessons SET ?", finalJson); 

        console.log("✅ New Lesson Generated & Saved:", finalJson.topic);
        res.json({ success: true, data: finalJson });

    } catch (error) {
        console.error("❌ Error:", error);
        res.status(500).json({ success: false, message: "AI generation failed." });
    }
});

app.listen(3000, () => console.log("🚀 Antigravity AI Server running on port 3000"));

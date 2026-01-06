import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

/* ===== การจัดการ Path (เพื่อให้หาไฟล์หน้าเว็บเจอแน่นอน) ===== */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ===== ตั้งค่า App ===== */
dotenv.config();
const app = express();

/* ===== Middleware ===== */
app.use(cors());
app.use(express.json());
// เชื่อมต่อโฟลเดอร์สำหรับเก็บไฟล์หน้าเว็บ (HTML/CSS/JS)
app.use(express.static(path.join(__dirname, "public")));

/* ===== ตั้งค่า OpenAI ===== */
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/* ===== Chat API ===== */
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    // เช็กเบื้องต้นว่ามีข้อความส่งมาไหม
    if (!message) {
      return res.status(400).json({ reply: "กรุณาพิมพ์ข้อความก่อนนะ 🤍" });
    }

    const response = await client.responses.create({
      model: "gpt-4o-mini", // แนะนำให้ใช้ gpt-4o-mini (คุ้มค่าและฉลาด)
      input: [
        {
          role: "system",
          content: [{
            type: "input_text",
            text: "คุณคือ SOULMATE AI ผู้ช่วยสุขภาพใจ พูดอย่างอ่อนโยน สุภาพ และรับฟัง"
          }]
        },
        {
          role: "user",
          content: [{
            type: "input_text",
            text: message
          }]
        }
      ],
      max_output_tokens: 200,
    });

    // ดึงคำตอบจากโครงสร้างข้อมูลของ OpenAI
    const reply =
      response.output_text ||
      response.output?.[0]?.content?.[0]?.text ||
      "ฉันยังคิดคำตอบไม่ออกตอนนี้นะ 🤍";

    res.json({ reply });

  } catch (err) {
    console.error("AI Error:", err);
    res.status(500).json({ reply: "ขออภัย ระบบ AI มีปัญหาชั่วคราว 🤍" });
  }
});

/* ===== เริ่มรันเซิร์ฟเวอร์ ===== */
// ใช้ Port จากไฟล์ .env ถ้าไม่มีจะใช้ 3000 เป็นค่าเริ่มต้น
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
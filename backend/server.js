
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MODEL = "gemini-3.5-flash-lite";

// Check API key
if (!process.env.GEMINI_API_KEY) {
  console.error("Gemini API key missing. Check backend/.env");
  process.exit(1);
}

// Gemini initialization
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());

// File upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG and PNG files are allowed."));
    }
  }
});

// Backend test
app.get("/", (req, res) => {
  res.json({
    message: "MEDORA Backend is running!",
    status: "success"
  });
});

// Gemini API test
app.get("/api/ai/test", async (req, res) => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: "Reply with exactly: MEDORA AI Connected Successfully"
    });

    res.json({
      success: true,
      message: response.text
    });

  } catch (error) {
    console.log("ASLI ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Gemini connection failed.",
      error: error.message
    });
  }
});

// AI Assistant Chat
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { question, language, records, chatHistory } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question."
      });
    }

    const prompt = `
You are MEDORA, a helpful healthcare information assistant.

Respond in ${
      language === "Hindi"
        ? "simple Hindi written in Roman script"
        : "simple English"
    }.

Use the user's saved records below whenever relevant.
If a record is missing, never invent it.
If the question is unrelated to saved records, answer as a general health information assistant.

SAVED HEALTH RECORDS:
${JSON.stringify(records || {}, null, 2)}

RECENT CHAT:
${JSON.stringify(chatHistory || [], null, 2)}

USER QUESTION:
${question}

IMPORTANT SAFETY RULES:
- Never diagnose a disease.
- Never prescribe medicines or change medicine doses.
- Never invent medical report values or health history.
- Explain medical terms in simple language.
- Recommend discussing personal medical concerns with a qualified doctor.
- For urgent or severe symptoms, advise seeking immediate medical care.
- Be friendly, clear and concise.
`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt
    });

    res.json({
      success: true,
      answer: response.text || "I couldn't generate a response. Please try again."
    });

  } catch (error) {
    console.error("AI CHAT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message || "AI chat failed."
    });
  }
});

// Medical report analysis
app.post(
  "/api/reports/analyze",
  upload.single("report"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a medical report."
        });
      }

      const question =
        req.body.question ||
        "Explain this medical report in simple language.";

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `
You are MEDORA, a medical report explanation assistant.

Analyze the uploaded medical report.

Please:
1. Identify the type of medical report.
2. Explain medical terms in simple language.
3. Identify values outside the reference ranges shown.
4. Explain what the findings may mean without diagnosing.
5. Suggest questions the patient can ask their doctor.

Important rules:
- Never invent missing values.
- Do not diagnose diseases.
- Do not recommend changing medicines or treatments.
- Mention when a doctor should review the findings.
- If the report is unclear, mention that.

User question: ${question}
`
              },
              {
                inlineData: {
                  mimeType: req.file.mimetype,
                  data: req.file.buffer.toString("base64")
                }
              }
            ]
          }
        ]
      });

      res.json({
        success: true,
        answer: response.text
      });

    } catch (error) {
      console.error("REPORT ANALYSIS ERROR:", error);

      res.status(500).json({
        success: false,
        message: error.message || "Unable to analyze the report."
      });
    }
  }
);

// General error handler
app.use((error, req, res, next) => {
  console.error("SERVER ERROR:", error);

  res.status(400).json({
    success: false,
    message: error.message || "Something went wrong."
  });
});

// Start server
app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("MEDORA Backend Started!");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Gemini Model: ${MODEL}`);
  console.log("--------------------------------");
});

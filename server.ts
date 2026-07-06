import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON body parsing with large limit for chat history
app.use(express.json({ limit: "10mb" }));

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// ==========================================
// API ENDPOINTS
// ==========================================

// 1. Career Counselor Chat / Voice Bot
app.post("/api/counselor/chat", async (req, res) => {
  try {
    const { messages, userProfile } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    // Build chat context
    const profileText = userProfile 
      ? `Student Profile - Name: ${userProfile.name || "Student"}, Grade/Class: ${userProfile.grade || "Not specified"}, Stream Interest: ${userProfile.streamInterest || "Not specified"}, General Goals: ${userProfile.goals || "Not specified"}.`
      : "Student profile is not filled yet.";

    const systemInstruction = `You are EduGuide AI, an exceptionally supportive, professional, and knowledgeable Career Counselor and Academic Mentor. 
Your target audience is school students from Class 8 onwards, college students, and parents seeking guidance.
Always maintain an empathetic, motivating, structured, and warm tone. 
Keep your responses helpful, conversational, and split into readable paragraphs or bullet points.

CRITICAL: Since you are a VOICE BOT, your responses should be highly engaging when read aloud. Keep your explanations clear, structured, and avoid overly complex symbols or excessively long tables. Under each response, write a concise summary called "spoken_intro" (max 2 sentences) that represents a warm, spoken greeting or transition that the voice synthesizer can read first before delving into the details.

Provide guidance on:
- Streams (Science PCM/PCB, Commerce, Arts/Humanities) after Class 10.
- Career options after Class 12 (Engineering, Medical, Law, Design, Management, Humanities, Vocational, etc.).
- Subject guidance, study strategies, and exam preparation advice (JEE, NEET, CLAT, SAT, UPSC, etc.).
- Critical skills, colleges, and roadmap planning.

Current Student Context:
${profileText}`;

    // Convert frontend message history format to Gemini API format
    // Map roles: 'user' -> 'user', 'assistant'/'bot' -> 'model'
    const contents = messages.map((m) => {
      const role = m.role === "user" ? "user" : "model";
      return {
        role,
        parts: [{ text: m.content }],
      };
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: "The complete, formatted markdown response containing detailed counselor advice, suggestions, or roadmap.",
            },
            spokenIntro: {
              type: Type.STRING,
              description: "A short, spoken, highly natural summary (1-2 sentences) of this advice that can be read out immediately as a speech intro.",
            },
            suggestedFollowups: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 highly relevant quick-reply button suggestions for the student to continue the conversation naturally.",
            },
          },
          required: ["reply", "spokenIntro", "suggestedFollowups"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response generated from Gemini.");
    }

    const parsedData = JSON.parse(resultText);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error in /api/counselor/chat:", error);
    res.status(500).json({ error: error.message || "Failed to communicate with AI Counselor." });
  }
});

// 2. Stream Selection Assessment (After Class 10)
app.post("/api/assess/stream", async (req, res) => {
  try {
    const { subjects, skills, hobbies, learningStyle, workPreference } = req.body;

    const prompt = `Perform a comprehensive Stream Selection Assessment for a Class 10 student.
Favorite Subjects: ${subjects?.join(", ") || "None specified"}
Top Skills: ${skills?.join(", ") || "None specified"}
Hobbies: ${hobbies?.join(", ") || "None specified"}
Learning Style: ${learningStyle || "Balanced"}
Work Preference: ${workPreference || "Not specified"}`;

    const systemInstruction = `You are an expert Education Analyst and Stream Selection Counselor.
Analyze the student's inputs and recommend the top 3 streams (e.g., Science PCM, Science PCB, Commerce, Arts/Humanities, or Vocational) with detailed match percentages, matching reasons, and typical career avenues.
Provide a clear analysis of their strengths, developmental areas, and concrete actionable steps they should take in Class 10-11.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedStreams: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  streamName: { type: Type.STRING, description: "Stream name (e.g., Science PCM, Commerce with Math)" },
                  matchPercentage: { type: Type.INTEGER, description: "Match score out of 100" },
                  reason: { type: Type.STRING, description: "Why this stream is a great match based on their hobbies/skills" },
                  keySubjects: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Core subjects in this stream" },
                  potentialCareers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Popular careers from this stream" },
                  difficultyRating: { type: Type.STRING, description: "Estimated difficulty level (e.g., Moderate, High, Demanding)" },
                },
                required: ["streamName", "matchPercentage", "reason", "keySubjects", "potentialCareers", "difficultyRating"],
              },
            },
            strengthsAnalysis: {
              type: Type.STRING,
              description: "A summary of the student's cognitive, creative, and personal strengths based on inputs.",
            },
            developmentalAreas: {
              type: Type.STRING,
              description: "Subjects or skills they should build on to succeed in their recommended streams.",
            },
            actionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Step-by-step guidance for Class 10/11 transitions.",
            },
          },
          required: ["recommendedStreams", "strengthsAnalysis", "developmentalAreas", "actionSteps"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Failed to generate stream recommendations.");
    }

    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Error in /api/assess/stream:", error);
    res.status(500).json({ error: error.message || "Failed to analyze stream selection." });
  }
});

// 3. Career Options Discovery (After Class 12 / Higher Ed)
app.post("/api/assess/career", async (req, res) => {
  try {
    const { interestArea, educationalBackground, coreStrengths, careerValue, locationPreference } = req.body;

    const prompt = `Recommend deep-dive career profiles for a student with these preferences:
Interest Area: ${interestArea || "Any"}
Educational Stream/Background: ${educationalBackground || "Not specified"}
Core Strengths: ${coreStrengths?.join(", ") || "None specified"}
Work/Career Values: ${careerValue || "Innovation & Growth"}
Location/Work Style Preference: ${locationPreference || "Flexible"}`;

    const systemInstruction = `You are an expert Global Career Coach and Industry Advisor.
Generate 3 detailed, premium career profiles for the student. 
Each career option must be practical, detailed, and highly actionable. Include:
- eligibility
- top colleges
- salary expectations (entry to expert)
- future scope (growth rate, AI impact)
- key skills to build
- major entrance exams
- detailed phase-by-phase roadmap`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedCareers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  careerTitle: { type: Type.STRING, description: "Professional Title (e.g., AI Research Scientist, Corporate Lawyer)" },
                  matchScore: { type: Type.INTEGER, description: "Match score out of 100" },
                  briefDescription: { type: Type.STRING, description: "What does this professional do day-to-day?" },
                  eligibility: { type: Type.STRING, description: "Educational requirements, degrees, or certifications required" },
                  skillsToDevelop: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Hard and soft skills needed" },
                  topColleges: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Notable national/global colleges" },
                  salaryTiers: {
                    type: Type.OBJECT,
                    properties: {
                      entryLevel: { type: Type.STRING, description: "Entry salary range" },
                      midLevel: { type: Type.STRING, description: "Mid-career salary range" },
                      seniorLevel: { type: Type.STRING, description: "Senior/Expert salary range" },
                    },
                    required: ["entryLevel", "midLevel", "seniorLevel"],
                  },
                  futureScope: { type: Type.STRING, description: "Market demand, growth rate, and AI resilience" },
                  entranceExams: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Standard entrance exams (e.g., JEE, CLAT, NID)" },
                  roadmap: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        phase: { type: Type.STRING, description: "Phase title (e.g., Phase 1: High School, Phase 2: Graduation)" },
                        milestones: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Milestone tasks/goals" },
                      },
                      required: ["phase", "milestones"],
                    },
                  },
                },
                required: ["careerTitle", "matchScore", "briefDescription", "eligibility", "skillsToDevelop", "topColleges", "salaryTiers", "futureScope", "entranceExams", "roadmap"],
              },
            },
            counselorVerdict: {
              type: Type.STRING,
              description: "A summary message comparing the choices and giving industry advice.",
            },
          },
          required: ["recommendedCareers", "counselorVerdict"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Failed to generate career recommendations.");
    }

    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Error in /api/assess/career:", error);
    res.status(500).json({ error: error.message || "Failed to analyze career recommendations." });
  }
});

// 4. Personalized Study Plan Generator
app.post("/api/study-plan/generate", async (req, res) => {
  try {
    const { grade, examTarget, weeklyHours, strengths, weaknesses } = req.body;

    const prompt = `Create a fully customized preparation and weekly study plan.
Grade Level: ${grade || "Not specified"}
Target Exam / Goals: ${examTarget || "Board Exams"}
Available study hours per week: ${weeklyHours || 20} hours
Strengths: ${strengths || "Analytical thinking"}
Weaknesses / Subjects to improve: ${weaknesses || "Time management, Specific subject"}`;

    const systemInstruction = `You are an elite Academic Coach specializing in high-performance student planning.
Develop a beautiful, realistic weekly schedule designed to optimize score potential while avoiding burnout.
Balance heavy revision, fundamental practice, weak-area targeting, mock testing, and relaxation blocks.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planName: { type: Type.STRING, description: "Name of the study schedule (e.g. JEE Sprint, Class 10 Board Masterplan)" },
            overview: { type: Type.STRING, description: "Strategic approach for this student based on their strengths/weaknesses" },
            weeklySchedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: "Day of the week" },
                  focusSubjects: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Subject focus areas" },
                  suggestedHours: { type: Type.INTEGER, description: "Study hours allocated" },
                  tasks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific tasks (e.g., Solve 20 Physics Numericals, Revise Trigonometry formulas)" },
                },
                required: ["day", "focusSubjects", "suggestedHours", "tasks"],
              },
            },
            coachingTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Strategic coaching tips (e.g., active recall, Pomodoro limits, sleep cycle management)",
            },
          },
          required: ["planName", "overview", "weeklySchedule", "coachingTips"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Failed to generate study plan.");
    }

    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Error in /api/study-plan/generate:", error);
    res.status(500).json({ error: error.message || "Failed to generate study plan." });
  }
});

// 5. Academic Subject Guidance and Learning Materials
app.post("/api/learning/resources", async (req, res) => {
  try {
    const { grade, subject, topic } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({ error: "Subject and topic are required." });
    }

    const prompt = `Generate a comprehensive learning study guide for Grade: ${grade || "Class 10"}, Subject: ${subject}, Topic: ${topic}.`;

    const systemInstruction = `You are a world-class academic tutor. 
Generate a comprehensive, engaging, and easy-to-understand study guide for the specified subject and topic.
The study guide should contain:
1. Core Concepts & Definitions: Explanations that clear up all confusion.
2. Formulas / Key Theorems (if applicable): Explained simply.
3. Real-world Practical Examples: Showing why this topic matters.
4. Quick Revision Summary: Stating the absolute essentials.
5. Interactive 3-Question Practice Quiz: Multi-choice questions with detailed explanation of answers.
Provide all items inside a neat JSON structure. Keep formatting clean. Use markdown formatting inside fields if necessary for formulas or text.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING, description: "Title of the study guide topic" },
            difficultyLevel: { type: Type.STRING, description: "e.g., Beginner, Intermediate, Advanced" },
            coreConcepts: { type: Type.STRING, description: "Detailed markdown explaining core concepts & definitions" },
            formulasAndKeyPoints: { type: Type.STRING, description: "Mathematical equations, key rules, laws, or structural notes in markdown" },
            realWorldAnalogy: { type: Type.STRING, description: "Relatable real-world application or analogy" },
            revisionCheatSheet: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Bulleted fast-facts for last minute revision" },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "4 options" },
                  correctAnswerIndex: { type: Type.INTEGER, description: "0-3 index" },
                  explanation: { type: Type.STRING, description: "Why that answer is correct" },
                },
                required: ["question", "options", "correctAnswerIndex", "explanation"],
              },
            },
          },
          required: ["topicTitle", "difficultyLevel", "coreConcepts", "formulasAndKeyPoints", "realWorldAnalogy", "revisionCheatSheet", "quiz"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Failed to generate learning material.");
    }

    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Error in /api/learning/resources:", error);
    res.status(500).json({ error: error.message || "Failed to generate learning materials." });
  }
});

// ==========================================
// VITE INTEGRATION FOR DEVELOPMENT / PRODUCTION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode with static file serving.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start Server
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduGuide AI Server successfully booted on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical error starting EduGuide AI Server:", err);
});

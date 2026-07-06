import React, { useState } from "react";
import { LearningResourceResult, QuizQuestion } from "../types";
import { 
  BookOpen, 
  HelpCircle, 
  Award, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Clock, 
  Sparkles,
  BookMarked,
  Lightbulb
} from "lucide-react";
import ReactMarkdown from "react-markdown";

// Core subjects & predefined topics for quick loading
const PREDEFINED_TOPICS = [
  { grade: "Class 10", subject: "Mathematics", topic: "Quadratic Equations" },
  { grade: "Class 10", subject: "Science (Physics)", topic: "Reflection and Refraction of Light" },
  { grade: "Class 12", subject: "Science (Chemistry)", topic: "Chemical Kinetics & Rates of Reaction" },
  { grade: "Class 11", subject: "Economics", topic: "Law of Demand and Elasticity" },
  { grade: "Competitive Prep", subject: "JEE Mathematics", topic: "Limits, Continuity & Differentiability" },
  { grade: "Competitive Prep", subject: "NEET Biology", topic: "Cell Division and Cell Cycle" },
  { grade: "Competitive Prep", subject: "CLAT Legal Reasoning", topic: "Law of Torts & Negligence" }
];

export default function LearningHub() {
  // Mode: "custom" or predefined
  const [grade, setGrade] = useState("Class 10");
  const [subject, setSubject] = useState("Science");
  const [customTopic, setCustomTopic] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [guide, setGuide] = useState<LearningResourceResult | null>(null);

  // Quiz interactive state
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]); // indexes of answers selected
  const [quizSubmitted, setQuizSubmitted] = useState<boolean[]>([]); // track if question is answered
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const handleFetchGuide = async (g: string, s: string, t: string) => {
    if (!t.trim()) {
      alert("Please enter a study topic.");
      return;
    }

    setLoading(true);
    setGuide(null);
    setSelectedAnswers([]);
    setQuizSubmitted([]);
    setQuizScore(0);
    setQuizCompleted(false);

    try {
      const res = await fetch("/api/learning/resources", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ grade: g, subject: s, topic: t })
      });

      if (!res.ok) throw new Error("Failed to generate study guide.");
      const data = await res.json();
      setGuide(data);
      // Initialize interactive quiz trackers
      setSelectedAnswers(new Array(data.quiz.length).fill(-1));
      setQuizSubmitted(new Array(data.quiz.length).fill(false));
    } catch (err) {
      console.error(err);
      alert("Something went wrong generating that study guide. Please try a different topic.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPredefined = (item: typeof PREDEFINED_TOPICS[0]) => {
    setGrade(item.grade);
    setSubject(item.subject);
    setCustomTopic(item.topic);
    handleFetchGuide(item.grade, item.subject, item.topic);
  };

  const handleAnswerSelect = (qIdx: number, oIdx: number) => {
    if (quizSubmitted[qIdx]) return; // locked once answered
    setSelectedAnswers(prev => {
      const copy = [...prev];
      copy[qIdx] = oIdx;
      return copy;
    });
  };

  const handleSubmitQuestion = (qIdx: number, correctAnswerIndex: number) => {
    if (selectedAnswers[qIdx] === -1 || quizSubmitted[qIdx]) return;

    setQuizSubmitted(prev => {
      const copy = [...prev];
      copy[qIdx] = true;
      return copy;
    });

    if (selectedAnswers[qIdx] === correctAnswerIndex) {
      setQuizScore(prev => prev + 1);
    }

    // Check if entire quiz is answered
    const allAnswered = selectedAnswers.every((ans, idx) => {
      if (idx === qIdx) return true; // checking the newly submitted one
      return quizSubmitted[idx];
    });

    if (allAnswered) {
      setQuizCompleted(true);
    }
  };

  return (
    <div id="learning-hub-section" className="space-y-6">
      {/* Search and curations panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Topic Generator */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5 h-fit">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Dynamic AI Study Companion
            </h3>
            <p className="text-slate-500 text-xs">
              Generate an instant learning guide, key formula sheet, and interactive MCQ test for any topic!
            </p>
          </div>

          <div className="space-y-4 pt-1">
            {/* Grade selection */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Target Grade / Standard
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs outline-none font-medium text-slate-700 transition"
              >
                <option value="Class 8">Class 8th / Middle School</option>
                <option value="Class 9">Class 9th</option>
                <option value="Class 10">Class 10th (Secondary)</option>
                <option value="Class 11">Class 11th</option>
                <option value="Class 12">Class 12th (Higher Secondary)</option>
                <option value="Competitive Prep">Competitive Exam Prep</option>
              </select>
            </div>

            {/* Subject name */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Physics, Economics, Organic Chemistry, JEE Maths..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs outline-none font-medium text-slate-700 transition"
              />
            </div>

            {/* Topic Input */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Syllabus Topic to study
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g. Newton's laws, Photosynthesis, Inductive Effect..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3.5 py-3 text-xs outline-none font-medium text-slate-700 transition"
              />
            </div>

            <button
              onClick={() => handleFetchGuide(grade, subject, customTopic)}
              disabled={loading || !customTopic.trim() || !subject.trim()}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Clock className="w-4 h-4 animate-spin" />
                  Generating Textbook Guides...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Study Guide & Quiz
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right curation: Predefined topics */}
        <div className="lg:col-span-2 bg-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-indigo-400" />
              Syllabus & Competitive Exam Library
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-[550px]">
              Instantly load expert guides for high school core subjects or major Indian/Global entrance exams (JEE, NEET, CLAT). Click any topic card to begin studying rates, formulas, and mock questions.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-3">
              {PREDEFINED_TOPICS.map((item) => (
                <div
                  key={item.topic}
                  onClick={() => handleSelectPredefined(item)}
                  className="bg-slate-800 hover:bg-slate-700/80 border border-slate-700/50 hover:border-indigo-500/40 rounded-xl p-4 cursor-pointer transition-all duration-150 flex items-center justify-between"
                >
                  <div className="space-y-1 max-w-[80%]">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] uppercase font-bold text-indigo-300 bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-500/10">
                        {item.grade}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium truncate">{item.subject}</span>
                    </div>
                    <h4 className="font-bold text-xs text-white truncate">{item.topic}</h4>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 mt-6 flex items-center justify-between text-[11px] text-slate-400">
            <span>Our AI covers State Boards, CBSE, ICSE, IB, JEE, and NEET syllabus.</span>
            <span>Study Guides update to 2026.</span>
          </div>
        </div>
      </div>

      {/* Guide display (Render when guide is present) */}
      {guide && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Main content: study materials (Concepts & Formulas) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-xl">{guide.topicTitle}</h3>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    Subject Level: <span className="font-bold text-indigo-600">{guide.difficultyLevel}</span>
                  </p>
                </div>
                <div className="bg-indigo-50 text-indigo-700 font-semibold text-xs px-3 py-1 rounded-full border border-indigo-100">
                  Topic Guide Ready
                </div>
              </div>

              {/* Analogy Box */}
              <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 flex gap-4">
                <Lightbulb className="w-7 h-7 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-1">
                  <h4 className="font-bold text-amber-900 text-xs uppercase tracking-wider">Visual Analogy (Simplified concept)</h4>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    {guide.realWorldAnalogy}
                  </p>
                </div>
              </div>

              {/* Core concept markdown content */}
              <div className="space-y-3.5">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2 flex items-center gap-2">
                  <FileText className="w-4.5 h-4.5 text-indigo-600" />
                  Core Concepts & Explanations
                </h4>
                <div className="prose prose-slate prose-sm leading-relaxed max-w-none text-slate-700 prose-headings:font-bold prose-headings:text-slate-900 prose-strong:text-indigo-900 prose-ul:list-disc prose-ul:pl-4">
                  <ReactMarkdown>{guide.coreConcepts}</ReactMarkdown>
                </div>
              </div>

              {/* Formula & Rule sheets */}
              <div className="space-y-3.5 bg-slate-50/50 border border-slate-100 p-5 rounded-2xl">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4.5 h-4.5 text-indigo-600" />
                  Formulas, Key Theorems & Crucial Constants
                </h4>
                <div className="prose prose-indigo prose-sm leading-relaxed max-w-none text-slate-800">
                  <ReactMarkdown>{guide.formulasAndKeyPoints}</ReactMarkdown>
                </div>
              </div>

              {/* Revision list */}
              <div className="space-y-3.5">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
                  Rapid-Revision Cheat Sheet
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {guide.revisionCheatSheet.map((item, idx) => (
                    <li key={idx} className="text-xs text-slate-600 flex items-start gap-2.5 bg-slate-50 p-3 border border-slate-100 rounded-xl">
                      <span className="w-5 h-5 bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="pt-0.5">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right sidebar: Interactive 3-Question Quiz */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm space-y-6">
              <div className="space-y-1 border-b border-slate-800 pb-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-base flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-emerald-400" />
                    Self-Assessment Quiz
                  </h4>
                  {quizCompleted && (
                    <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-2.5 py-0.5 rounded-full">
                      Score: {quizScore} / {guide.quiz.length}
                    </span>
                  )}
                </div>
                <p className="text-slate-400 text-xs">
                  Test your understanding instantly. Locking in responses generates step-by-step explanations.
                </p>
              </div>

              <div className="space-y-6">
                {guide.quiz.map((q, qIdx) => {
                  const hasSubmitted = quizSubmitted[qIdx];
                  const selectedOpt = selectedAnswers[qIdx];
                  return (
                    <div key={qIdx} className="space-y-3.5 border-b border-slate-800/80 pb-6 last:border-b-0 last:pb-0">
                      <h5 className="font-bold text-xs text-slate-200 leading-relaxed flex gap-2">
                        <span className="text-emerald-400">Q{qIdx + 1}.</span>
                        {q.question}
                      </h5>

                      {/* Options */}
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = selectedOpt === oIdx;
                          const isCorrect = q.correctAnswerIndex === oIdx;

                          // Dynamic styles
                          let btnStyle = "bg-slate-800 text-slate-300 border-slate-750 hover:bg-slate-750";
                          if (isSelected) {
                            if (hasSubmitted) {
                              btnStyle = isCorrect 
                                ? "bg-emerald-950/80 text-emerald-300 border-emerald-500" 
                                : "bg-red-950/80 text-red-300 border-red-500";
                            } else {
                              btnStyle = "bg-indigo-950/80 text-indigo-300 border-indigo-500";
                            }
                          } else if (hasSubmitted && isCorrect) {
                            // Highlight the correct answer if user got it wrong
                            btnStyle = "bg-emerald-950/40 text-emerald-300 border-emerald-500/40 border-dashed";
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleAnswerSelect(qIdx, oIdx)}
                              disabled={hasSubmitted}
                              className={`w-full text-left p-3 rounded-xl border text-xs transition duration-150 flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {hasSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                              {hasSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Lock in button */}
                      {!hasSubmitted && (
                        <button
                          onClick={() => handleSubmitQuestion(qIdx, q.correctAnswerIndex)}
                          disabled={selectedOpt === -1}
                          className="w-full py-2 bg-slate-800 hover:bg-emerald-600 disabled:bg-slate-850 text-slate-300 disabled:text-slate-500 font-bold rounded-lg text-[11px] transition-colors cursor-pointer"
                        >
                          Lock in Response
                        </button>
                      )}

                      {/* Explanation */}
                      {hasSubmitted && (
                        <div className="p-3 bg-slate-850 border border-slate-800 rounded-xl space-y-1">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">counselor Explanation</span>
                          <p className="text-[10px] text-slate-300 leading-relaxed">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Final Score Celebration */}
              {quizCompleted && (
                <div className="p-5 bg-gradient-to-r from-emerald-950 to-teal-950 border border-emerald-500/30 rounded-2xl text-center space-y-2">
                  <Award className="w-8 h-8 text-emerald-400 mx-auto animate-bounce" />
                  <h5 className="font-bold text-sm text-white">Assessment Complete!</h5>
                  <p className="text-xs text-emerald-300">
                    You scored <strong className="text-white text-sm">{quizScore} out of {guide.quiz.length}</strong> correct.
                  </p>
                  <p className="text-[11px] text-emerald-400 max-w-[220px] mx-auto italic">
                    {quizScore === 3 
                      ? "Perfect! You have completely mastered this concept." 
                      : "Great effort! Review the study guide explanations and try another topic."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

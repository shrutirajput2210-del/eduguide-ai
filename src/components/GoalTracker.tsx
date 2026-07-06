import React, { useState, useEffect } from "react";
import { 
  Target, 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle, 
  Award, 
  BarChart, 
  Heart, 
  Zap, 
  ShieldAlert, 
  Sparkles,
  ChevronRight
} from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

interface College {
  id: string;
  name: string;
  exam: string;
  targetCutoff: string;
  confidence: "High" | "Medium" | "Needs Work";
}

interface MockScore {
  id: string;
  testName: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
}

interface Habit {
  id: string;
  name: string;
  checked: boolean;
}

export default function GoalTracker() {
  // 1. Target Colleges State
  const [colleges, setColleges] = useState<College[]>([]);
  const [newColName, setNewColName] = useState("");
  const [newColExam, setNewColExam] = useState("");
  const [newColCutoff, setNewColCutoff] = useState("");
  const [newColConf, setNewColConf] = useState<"High" | "Medium" | "Needs Work">("Medium");

  // 2. Mock Test State
  const [mockScores, setMockScores] = useState<MockScore[]>([]);
  const [newTestName, setNewTestName] = useState("");
  const [newScore, setNewScore] = useState<number>(0);
  const [newTotal, setNewTotal] = useState<number>(100);
  const [newDate, setNewDate] = useState("");

  // 3. Habits State
  const [habits, setHabits] = useState<Habit[]>([]);

  // Load defaults on mount
  useEffect(() => {
    // Default target colleges
    setColleges([
      { id: "col-1", name: "IIT Bombay", exam: "JEE Advanced", targetCutoff: "Top 500 Rank", confidence: "Medium" },
      { id: "col-2", name: "BITS Pilani", exam: "BITSAT", targetCutoff: "320+ Marks", confidence: "High" },
      { id: "col-3", name: "Delhi Technological University (DTU)", exam: "JEE Main", targetCutoff: "99+ Percentile", confidence: "High" }
    ]);

    // Default mock scores
    setMockScores([
      { id: "score-1", testName: "JEE Main Mock 1", score: 180, total: 300, percentage: 60, date: "Jun 1" },
      { id: "score-2", testName: "JEE Main Mock 2", score: 210, total: 300, percentage: 70, date: "Jun 15" },
      { id: "score-3", testName: "JEE Main Mock 3", score: 205, total: 300, percentage: 68, date: "Jul 1" }
    ]);

    // Default habits
    setHabits([
      { id: "h-1", name: "Solved 15 Subject MCQs", checked: false },
      { id: "h-2", name: "Read national current affairs", checked: false },
      { id: "h-3", name: "Active Recall revision of 1 topic", checked: false },
      { id: "h-4", name: "Slept 7+ hours for brain wellness", checked: false }
    ]);
  }, []);

  // Handlers for Target Colleges
  const handleAddCollege = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;

    const newCol: College = {
      id: Date.now().toString(),
      name: newColName,
      exam: newColExam || "Syllabus based",
      targetCutoff: newColCutoff || "Not specified",
      confidence: newColConf
    };

    setColleges(prev => [...prev, newCol]);
    setNewColName("");
    setNewColExam("");
    setNewColCutoff("");
    setNewColConf("Medium");
  };

  const handleDeleteCollege = (id: string) => {
    setColleges(prev => prev.filter(c => c.id !== id));
  };

  // Handlers for Mock Scores
  const handleAddScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestName.trim() || newTotal <= 0) return;

    const percent = Math.round((newScore / newTotal) * 100);
    const newMock: MockScore = {
      id: Date.now().toString(),
      testName: newTestName,
      score: newScore,
      total: newTotal,
      percentage: percent,
      date: newDate || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })
    };

    setMockScores(prev => [...prev, newMock]);
    setNewTestName("");
    setNewScore(0);
    setNewTotal(100);
    setNewDate("");
  };

  const handleDeleteScore = (id: string) => {
    setMockScores(prev => prev.filter(s => s.id !== id));
  };

  // Handlers for Habits
  const handleToggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, checked: !h.checked } : h));
  };

  // Analytics
  const avgPercentage = mockScores.length > 0 
    ? Math.round(mockScores.reduce((acc, curr) => acc + curr.percentage, 0) / mockScores.length)
    : 0;

  const scoreTrend = mockScores.length >= 2 
    ? (mockScores[mockScores.length - 1].percentage - mockScores[mockScores.length - 2].percentage)
    : 0;

  return (
    <div id="goal-tracker-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Column: Target Colleges and Daily Habits */}
      <div className="lg:col-span-2 space-y-6">
        {/* Target Colleges Tracker */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              Target Colleges & Aim Trackers
            </h3>
            <span className="text-xs text-slate-400 font-medium">Aspiration list</span>
          </div>

          {/* List of colleges */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {colleges.map((col) => (
              <div 
                key={col.id} 
                className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex justify-between items-start transition hover:border-indigo-200"
              >
                <div className="space-y-1 max-w-[80%]">
                  <h4 className="font-bold text-slate-800 text-sm truncate">{col.name}</h4>
                  <p className="text-[11px] text-slate-400 font-medium">Exam Target: <strong className="text-slate-600">{col.exam}</strong></p>
                  <p className="text-[11px] text-indigo-600 font-semibold bg-indigo-50/50 border border-indigo-100/50 rounded-lg px-2 py-0.5 inline-block mt-1">
                    Cutoff: {col.targetCutoff}
                  </p>
                </div>

                <div className="flex flex-col items-end justify-between h-full gap-2 shrink-0">
                  <button 
                    onClick={() => handleDeleteCollege(col.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    title="Remove College"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    col.confidence === "High" 
                      ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" 
                      : col.confidence === "Medium"
                        ? "bg-indigo-500/10 text-indigo-600 border border-indigo-500/20"
                        : "bg-red-500/10 text-red-600 border border-red-500/20"
                  }`}>
                    {col.confidence} Prep
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Add College Form */}
          <form onSubmit={handleAddCollege} className="bg-slate-50 rounded-2xl p-4.5 border border-slate-150 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">College / Institution Name</label>
              <input 
                type="text" 
                value={newColName} 
                onChange={(e) => setNewColName(e.target.value)} 
                placeholder="e.g. IIT Bombay, AIIMS Delhi" 
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Entrance Exam</label>
              <input 
                type="text" 
                value={newColExam} 
                onChange={(e) => setNewColExam(e.target.value)} 
                placeholder="e.g. JEE, NEET" 
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
              />
            </div>
            <button 
              type="submit" 
              className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 shadow-xs transition"
            >
              <Plus className="w-4 h-4" />
              Add Target
            </button>
          </form>
        </div>

        {/* Mock Test Score Progression Line Chart */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <BarChart className="w-5 h-5 text-indigo-600" />
              Mock Test Score Analytics
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                Avg: <strong className="text-slate-800">{avgPercentage}%</strong>
              </span>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                scoreTrend >= 0 
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                  : "bg-red-50 text-red-600 border border-red-100"
              }`}>
                {scoreTrend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {scoreTrend >= 0 ? `+${scoreTrend}%` : `${scoreTrend}%`} Last
              </span>
            </div>
          </div>

          {/* Recharts Line Chart */}
          <div className="h-[230px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockScores} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94A3B8" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94A3B8" }} />
                <Tooltip formatter={(v) => [`${v}%`, "Percentage Score"]} labelStyle={{ fontSize: 11 }} />
                <Line 
                  type="monotone" 
                  dataKey="percentage" 
                  stroke="#4F46E5" 
                  strokeWidth={3} 
                  activeDot={{ r: 6 }} 
                  dot={{ r: 4, stroke: "#4F46E5", strokeWidth: 2, fill: "#fff" }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Score entry logs */}
          <form onSubmit={handleAddScore} className="bg-slate-50 border border-slate-150 p-4 rounded-2xl flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[140px] space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Test Name</label>
              <input 
                type="text" 
                value={newTestName} 
                onChange={(e) => setNewTestName(e.target.value)} 
                placeholder="e.g. NEET Mock 5" 
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
              />
            </div>
            <div className="w-[80px] space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Your Score</label>
              <input 
                type="number" 
                value={newScore} 
                onChange={(e) => setNewScore(parseInt(e.target.value) || 0)} 
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none text-center"
              />
            </div>
            <div className="w-[80px] space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Total Marks</label>
              <input 
                type="number" 
                value={newTotal} 
                onChange={(e) => setNewTotal(parseInt(e.target.value) || 100)} 
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none text-center"
              />
            </div>
            <button 
              type="submit" 
              className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition cursor-pointer shrink-0"
            >
              Log Score
            </button>
          </form>
        </div>
      </div>

      {/* Right Column: High Performance Daily Habits */}
      <div className="space-y-6">
        {/* Academic Habits Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-600 animate-pulse" />
              Daily Counseling habits
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">High-performance routines recommended by counselors.</p>
          </div>

          <div className="space-y-2.5">
            {habits.map((h) => (
              <div 
                key={h.id}
                onClick={() => handleToggleHabit(h.id)}
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                  h.checked 
                    ? "bg-emerald-50/40 border-emerald-100 text-slate-400" 
                    : "bg-slate-50 border-slate-150 hover:border-slate-250 text-slate-700"
                }`}
              >
                <div className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition ${
                  h.checked ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-300"
                }`}>
                  {h.checked && <CheckCircle className="w-3.5 h-3.5" />}
                </div>
                <span className={`text-xs font-semibold leading-normal ${h.checked ? "line-through" : ""}`}>
                  {h.name}
                </span>
              </div>
            ))}
          </div>

          {/* Advice block */}
          <div className="p-4 bg-indigo-50 border border-indigo-100/50 rounded-2xl space-y-2">
            <h5 className="font-bold text-indigo-950 text-xs flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
              Counselor's Tip of the Day
            </h5>
            <p className="text-[11px] text-indigo-800 leading-relaxed font-medium">
              "Mock testing is most valuable when you spend double the time analyzing mistakes. Never let a wrong question pass without rewriting the complete concept in your revision handbook."
            </p>
          </div>
        </div>

        {/* Motivational Streak */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xs text-center space-y-3">
          <Award className="w-10 h-10 text-emerald-400 mx-auto animate-bounce" />
          <h4 className="font-bold text-sm">Academic Streak active</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            You logged mock scores and ticked habits for <strong>3 days in a row!</strong> Maintain your consistency to build solid exam temperament.
          </p>
        </div>
      </div>
    </div>
  );
}

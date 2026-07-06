import React, { useState } from "react";
import { StudyPlanInput, StudyPlanResult } from "../types";
import { 
  Calendar, 
  Clock, 
  Award, 
  HelpCircle, 
  BookOpen, 
  Compass, 
  CheckSquare, 
  TrendingUp, 
  Plus, 
  X,
  FileText,
  Activity,
  CheckCircle,
  ArrowRight
} from "lucide-react";

interface StudyPlannerProps {
  onAskCounselor: (question: string) => void;
}

export default function StudyPlanner({ onAskCounselor }: StudyPlannerProps) {
  const [inputs, setInputs] = useState<StudyPlanInput>({
    grade: "Class 10",
    examTarget: "CBSE Board Exams",
    weeklyHours: 25,
    strengths: "Logical reasoning & Analytical math",
    weaknesses: "Physics Numerical equations & memorizing Dates in History"
  });

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<StudyPlanResult | null>(null);

  // Completed tasks tracking
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/study-plan/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(inputs)
      });

      if (!res.ok) throw new Error("Plan generation failed");
      const data = await res.json();
      setPlan(data);
      setCompletedTasks({}); // reset trackers
    } catch (err) {
      console.error(err);
      alert("Failed to generate study plan. Please verify inputs and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = (taskKey: string) => {
    setCompletedTasks(prev => ({
      ...prev,
      [taskKey]: !prev[taskKey]
    }));
  };

  const totalTasks = plan?.weeklySchedule.reduce((acc, curr) => acc + curr.tasks.length, 0) || 0;
  const completedCount = Object.values(completedTasks).filter(Boolean).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div id="study-planner-section" className="space-y-6">
      {/* Overview Intro */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-950 rounded-2xl p-6 text-white shadow-md">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Calendar className="w-7 h-7 text-teal-400" />
          AI Study Masterplanner
        </h2>
        <p className="text-slate-300 text-sm max-w-[650px] mt-2">
          Generic timetables do not work. Enter your goals, target exam schedules, and weaknesses to generate a highly scientific weekly revision roadmap customized for you.
        </p>
      </div>

      {!plan ? (
        <form onSubmit={handleGeneratePlan} className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Standard profile */}
            <div className="space-y-5">
              {/* Grade */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Academic Grade Level
                </label>
                <select
                  value={inputs.grade}
                  onChange={(e) => setInputs(prev => ({ ...prev, grade: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm outline-none font-medium text-slate-700 transition"
                >
                  <option value="Class 8">Class 8th</option>
                  <option value="Class 9">Class 9th</option>
                  <option value="Class 10">Class 10th (Secondary)</option>
                  <option value="Class 11">Class 11th</option>
                  <option value="Class 12">Class 12th (Boards)</option>
                  <option value="Undergraduate">College / Undergraduate</option>
                </select>
              </div>

              {/* Target Exam */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Target Exam or Learning Goal
                </label>
                <input
                  type="text"
                  value={inputs.examTarget}
                  onChange={(e) => setInputs(prev => ({ ...prev, examTarget: e.target.value }))}
                  placeholder="e.g. CBSE 10th Boards, JEE Advanced, NEET, CLAT, School Finals..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm outline-none font-medium text-slate-700 transition"
                />
              </div>

              {/* Available hours slider */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Available study hours per week</span>
                  <span className="text-indigo-600 font-extrabold text-sm">{inputs.weeklyHours} Hrs</span>
                </label>
                <p className="text-[10px] text-slate-400 mb-3">Excluding school/coaching hours. Keep it realistic!</p>
                <input
                  type="range"
                  min="10"
                  max="60"
                  step="5"
                  value={inputs.weeklyHours}
                  onChange={(e) => setInputs(prev => ({ ...prev, weeklyHours: parseInt(e.target.value) }))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 px-0.5">
                  <span>10 hrs (Light revision)</span>
                  <span>35 hrs (Balanced Sprint)</span>
                  <span>60 hrs (Heavy prep)</span>
                </div>
              </div>
            </div>

            {/* Right: Strengths & Weaknesses */}
            <div className="space-y-5">
              {/* Strengths */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  What are your academic strengths or easy subjects?
                </label>
                <textarea
                  rows={3}
                  value={inputs.strengths}
                  onChange={(e) => setInputs(prev => ({ ...prev, strengths: e.target.value }))}
                  placeholder="e.g. Creative writing, grasping Algebra formulas easily, Biology topics"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs outline-none font-medium text-slate-700 transition placeholder:text-slate-400"
                />
              </div>

              {/* Weaknesses */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  What subjects or areas do you struggle with?
                </label>
                <textarea
                  rows={3}
                  value={inputs.weaknesses}
                  onChange={(e) => setInputs(prev => ({ ...prev, weaknesses: e.target.value }))}
                  placeholder="e.g. Physics organic numerical equations, remembering History dates, managing exam time"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs outline-none font-medium text-slate-700 transition placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-400 max-w-[350px]">
              Our algorithm integrates high-retention techniques (spaced repetition, Pomodoro breaks) to maximize score potential.
            </span>
            <button
              type="submit"
              disabled={loading || !inputs.examTarget.trim()}
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 font-semibold rounded-xl text-xs flex items-center gap-2 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Clock className="w-4 h-4 animate-spin" />
                  Generating Masterplan...
                </>
              ) : (
                <>
                  Generate My Study Plan
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* Plan display dashboard */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Main timeline schedule */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Strategy */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[9px] uppercase font-bold text-indigo-600 tracking-wider bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                    Active Study Masterplan
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-lg mt-1">{plan.planName}</h3>
                </div>
                <button
                  onClick={() => setPlan(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-bold"
                >
                  Edit Inputs
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-4">
                <strong>Strategic Coaching Concept:</strong> {plan.overview}
              </p>
            </div>

            {/* Interactive Timeline Calendar */}
            <div className="space-y-4">
              <h4 className="font-bold text-slate-900 text-sm px-1">Your Interactive Weekly Schedule</h4>
              
              <div className="space-y-3">
                {plan.weeklySchedule.map((dayPlan, idx) => (
                  <div
                    key={dayPlan.day}
                    className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col md:flex-row md:items-start gap-4 transition duration-150 hover:border-slate-200"
                  >
                    {/* Day / Hours */}
                    <div className="md:w-[130px] shrink-0 border-b md:border-b-0 md:border-r border-slate-100 pb-3 md:pb-0 md:pr-4">
                      <div className="font-bold text-indigo-950 text-base">{dayPlan.day}</div>
                      <div className="text-xs text-slate-400 font-medium mt-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        {dayPlan.suggestedHours} Hours
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {dayPlan.focusSubjects.map((sub) => (
                          <span key={sub} className="text-[9px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded">
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Specific Tasks checkboxes */}
                    <div className="flex-1 space-y-2.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scheduled Tasks</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {dayPlan.tasks.map((task, tIdx) => {
                          const taskKey = `${dayPlan.day}-${tIdx}`;
                          const isDone = completedTasks[taskKey];
                          return (
                            <div
                              key={tIdx}
                              onClick={() => handleToggleTask(taskKey)}
                              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                                isDone 
                                  ? "bg-emerald-50/50 border-emerald-100 text-slate-400" 
                                  : "bg-slate-50/50 hover:bg-slate-50 border-slate-150 text-slate-700 hover:border-slate-250"
                              }`}
                            >
                              <div className={`w-4.5 h-4.5 rounded-md flex items-center justify-center border shrink-0 transition ${
                                isDone 
                                  ? "bg-emerald-600 border-emerald-600 text-white" 
                                  : "bg-white border-slate-300"
                              }`}>
                                {isDone && <CheckCircle className="w-3.5 h-3.5" />}
                              </div>
                              <span className={`text-xs leading-relaxed font-medium ${isDone ? "line-through" : ""}`}>
                                {task}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right sidebar: stats and coaching tips */}
          <div className="space-y-6">
            {/* Task Tracking Stats */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Activity className="w-4.5 h-4.5 text-indigo-600 animate-pulse" />
                Plan Progress Tracker
              </h4>

              <div className="space-y-3 text-center">
                <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-50 border-4 border-slate-100">
                  <span className="text-xl font-black text-slate-800">{progressPercent}%</span>
                </div>
                <div className="text-xs text-slate-500 font-semibold">
                  Completed {completedCount} of {totalTasks} tasks
                </div>

                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 italic">
                  {progressPercent === 100 
                    ? "Exceptional work! You are 100% prepared for this week." 
                    : "Check off schedules as you complete revision blocks to stay on track."}
                </p>
              </div>
            </div>

            {/* Strategic Coaching Tips */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-teal-400 flex items-center gap-2">
                <Award className="w-4.5 h-4.5" />
                High-Performance revision Advice
              </h4>

              <ul className="space-y-3 pl-1">
                {plan.coachingTips.map((tip, idx) => (
                  <li key={idx} className="text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
                    <span className="text-teal-400 font-extrabold shrink-0">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Discuss schedules with Bot */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 text-center space-y-3">
              <h4 className="font-bold text-indigo-950 text-sm">Need help with topics?</h4>
              <p className="text-xs text-indigo-800">
                Facing challenges in keeping up with this study plan? Let our AI Counselor adapt this schedule or break down topics.
              </p>
              <button
                onClick={() => onAskCounselor(`I generated an AI Study Masterplan for ${inputs.examTarget} targeting ${inputs.weeklyHours} hours per week. I'm finding it slightly challenging to manage my weaknesses: ${inputs.weaknesses}. Can you help me break down a lighter routine for my weak areas first, or give some motivation?`)}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <FileText className="w-4 h-4" />
                Discuss routine with Counselor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from "react";
import { StreamAssessmentInput, StreamAssessmentResult } from "../types";
import { 
  Compass, 
  Check, 
  HelpCircle, 
  ChevronRight, 
  Award, 
  Activity, 
  ArrowRight,
  TrendingUp,
  Brain,
  Search,
  CheckCircle,
  FileText,
  RefreshCw
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

// Hardcoded available options for high fidelity checkboxes
const SUBJECT_OPTIONS = [
  "Mathematics", "Physics", "Chemistry", "Biology", 
  "History & Civics", "Geography", "English & Literature", 
  "Economics & Civics", "Computer Science", "Art & Creative Writing"
];

const SKILL_OPTIONS = [
  "Problem Solving & Math", "Creative Storytelling", "Public Speaking", 
  "Logical Analysis", "Coding / App Design", "Art / Sketching", 
  "Teaching / Empathy", "Data Visualization", "Leadership & Teamwork"
];

const HOBBY_OPTIONS = [
  "Reading non-fiction", "Sketching or painting", "Building electronics / DIY", 
  "Debating or MUN", "Video gaming / strategy", "Writing stories / blogs", 
  "Playing musical instruments", "Community volunteering", "Organizing events"
];

const LEARNING_STYLES = [
  { value: "Visual", label: "Visual (Charts, Diagrams, Mind Maps)" },
  { value: "Auditory", label: "Auditory (Lectures, Podcasts, Group Discussions)" },
  { value: "Kinesthetic", label: "Kinesthetic (Lab experiments, DIY projects, Hands-on)" },
  { value: "Logical", label: "Logical (Solving equations, Step-by-step proofs)" }
];

const WORK_SETTINGS = [
  { value: "Desk Job", label: "Corporate Desk / Modern Tech Office" },
  { value: "Field Work", label: "Dynamic Fieldwork / Travelling / Outdoors" },
  { value: "Creative Studio", label: "Art Studios / Design Labs / Film Sets" },
  { value: "Research Lab", label: "Scientific Research Labs / Medical Centers" }
];

interface StreamSelectorProps {
  onAskCounselor: (question: string) => void;
}

export default function StreamSelector({ onAskCounselor }: StreamSelectorProps) {
  const [inputs, setInputs] = useState<StreamAssessmentInput>({
    subjects: [],
    skills: [],
    hobbies: [],
    learningStyle: "Visual",
    workPreference: "Desk Job"
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StreamAssessmentResult | null>(null);

  // Helper to toggle items in array
  const toggleSelection = (field: "subjects" | "skills" | "hobbies", item: string) => {
    setInputs(prev => {
      const current = [...prev[field]];
      const index = current.indexOf(item);
      if (index > -1) {
        current.splice(index, 1);
      } else {
        current.push(item);
      }
      return { ...prev, [field]: current };
    });
  };

  const handleAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputs.subjects.length === 0 || inputs.skills.length === 0) {
      alert("Please select at least 1 favorite subject and 1 skill to proceed.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/assess/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(inputs)
      });

      if (!res.ok) throw new Error("Assessment calculation failed");
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetAssessment = () => {
    setInputs({
      subjects: [],
      skills: [],
      hobbies: [],
      learningStyle: "Visual",
      workPreference: "Desk Job"
    });
    setResult(null);
  };

  // Recharts color gradient mapping
  const colors = ["#4F46E5", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];

  // Prepare chart data
  const chartData = result?.recommendedStreams.map((r) => ({
    name: r.streamName,
    "Match Score": r.matchPercentage
  })) || [];

  return (
    <div id="stream-selector-section" className="space-y-6">
      {/* Intro Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-950 rounded-2xl p-6 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Compass className="w-7 h-7 text-indigo-400" />
              Class 10 Stream Decider
            </h2>
            <p className="text-slate-300 text-sm max-w-[650px]">
              Choosing between Science, Commerce, and Arts is one of the most critical decisions of your student life. Let our AI perform an advanced psychometric analysis to recommend your ideal academic stream.
            </p>
          </div>
          {result && (
            <button
              onClick={resetAssessment}
              className="px-4 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/30 rounded-xl text-xs font-semibold transition"
            >
              Take Assessment Again
            </button>
          )}
        </div>
      </div>

      {!result ? (
        <form onSubmit={handleAssessment} className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left: Checkboxes */}
            <div className="space-y-6">
              {/* Section 1: Favorite Subjects */}
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-md flex items-center justify-center">1</span>
                  What school subjects do you enjoy studying most?
                </label>
                <p className="text-[11px] text-slate-400 mb-3">Select all that apply</p>
                <div className="grid grid-cols-2 gap-2">
                  {SUBJECT_OPTIONS.map((sub) => {
                    const isSelected = inputs.subjects.includes(sub);
                    return (
                      <button
                        type="button"
                        key={sub}
                        onClick={() => toggleSelection("subjects", sub)}
                        className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                            : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                          isSelected ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-300"
                        }`}>
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                        <span className="truncate">{sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Core Skills */}
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-md flex items-center justify-center">2</span>
                  Which skills do you feel you are best at?
                </label>
                <p className="text-[11px] text-slate-400 mb-3">Select all that apply</p>
                <div className="grid grid-cols-2 gap-2">
                  {SKILL_OPTIONS.map((skill) => {
                    const isSelected = inputs.skills.includes(skill);
                    return (
                      <button
                        type="button"
                        key={skill}
                        onClick={() => toggleSelection("skills", skill)}
                        className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                            : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                          isSelected ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-300"
                        }`}>
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                        <span className="truncate">{skill}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: Hobbies */}
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-md flex items-center justify-center">3</span>
                  How do you spend your free time? (Hobbies)
                </label>
                <p className="text-[11px] text-slate-400 mb-3">Select all that apply</p>
                <div className="grid grid-cols-2 gap-2">
                  {HOBBY_OPTIONS.map((hob) => {
                    const isSelected = inputs.hobbies.includes(hob);
                    return (
                      <button
                        type="button"
                        key={hob}
                        onClick={() => toggleSelection("hobbies", hob)}
                        className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                            : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                          isSelected ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-300"
                        }`}>
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                        <span className="truncate">{hob}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Select elements */}
            <div className="space-y-6">
              {/* Section 4: Learning Style */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-md flex items-center justify-center">4</span>
                  What is your favorite learning style?
                </label>
                <p className="text-[11px] text-slate-400 mb-3">How do you digest and remember concepts best?</p>
                <div className="space-y-2">
                  {LEARNING_STYLES.map((style) => (
                    <label
                      key={style.value}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                        inputs.learningStyle === style.value
                          ? "bg-white border-indigo-500 shadow-sm text-indigo-800"
                          : "bg-white border-slate-200 hover:border-slate-300 text-slate-600"
                      }`}
                    >
                      <input
                        type="radio"
                        name="learningStyle"
                        value={style.value}
                        checked={inputs.learningStyle === style.value}
                        onChange={() => setInputs(prev => ({ ...prev, learningStyle: style.value }))}
                        className="text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                      />
                      <span className="text-xs font-medium">{style.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Section 5: Work Settings */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-md flex items-center justify-center">5</span>
                  What is your preferred work setting?
                </label>
                <p className="text-[11px] text-slate-400 mb-3">Where do you imagine yourself working in the future?</p>
                <div className="space-y-2">
                  {WORK_SETTINGS.map((set) => (
                    <label
                      key={set.value}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                        inputs.workPreference === set.value
                          ? "bg-white border-indigo-500 shadow-sm text-indigo-800"
                          : "bg-white border-slate-200 hover:border-slate-300 text-slate-600"
                      }`}
                    >
                      <input
                        type="radio"
                        name="workPreference"
                        value={set.value}
                        checked={inputs.workPreference === set.value}
                        onChange={() => setInputs(prev => ({ ...prev, workPreference: set.value }))}
                        className="text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                      />
                      <span className="text-xs font-medium">{set.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-400 max-w-[400px]">
              Our counselor will run your responses through an advanced pedagogical filter comparing over 45 academic disciplines.
            </div>
            <button
              type="submit"
              disabled={loading || inputs.subjects.length === 0 || inputs.skills.length === 0}
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 font-semibold rounded-xl text-sm shadow-sm hover:shadow transition flex items-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Analyzing Strengths...
                </>
              ) : (
                <>
                  Analyze My Stream
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* Result Panel */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Overall matches and Strengths */}
          <div className="lg:col-span-2 space-y-6">
            {/* Visual Match percentages */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
              <h3 className="font-semibold text-slate-900 text-base mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                Your Recommended Stream Breakdown
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
                <div className="md:col-span-3 h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={chartData}
                      margin={{ top: 10, right: 20, left: 20, bottom: 5 }}
                    >
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={110} tick={{ fontSize: 11, fill: '#475569', fontWeight: 500 }} />
                      <Tooltip formatter={(v) => [`${v}%`, 'Match Rate']} />
                      <Bar dataKey="Match Score" radius={[0, 8, 8, 0]} barSize={20}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="md:col-span-2 space-y-3.5">
                  <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">Top Match Stream</span>
                    <h4 className="text-lg font-bold text-indigo-950 mt-0.5">{result.recommendedStreams[0].streamName}</h4>
                    <p className="text-xs text-indigo-800 mt-1">Excellent fit based on interests in {inputs.subjects.slice(0, 2).join(" & ")} and strengths in {inputs.skills[0]}.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* In-depth recommended cards */}
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base px-1">Detailed Stream Guides</h3>
              {result.recommendedStreams.map((stream, idx) => (
                <div
                  key={stream.streamName}
                  className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs flex flex-col md:flex-row gap-5 relative overflow-hidden"
                >
                  <div className={`absolute top-0 left-0 w-1.5 h-full`} style={{ backgroundColor: colors[idx % colors.length] }} />
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-lg">{stream.streamName}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-slate-100 text-slate-700 font-medium px-2.5 py-1 rounded-full border border-slate-200">
                          Difficulty: {stream.difficultyRating}
                        </span>
                        <span className="text-sm font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-xl">
                          {stream.matchPercentage}% Match
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{stream.reason}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Core Subjects</span>
                        <div className="flex flex-wrap gap-1.5">
                          {stream.keySubjects.map((s) => (
                            <span key={s} className="text-[11px] bg-slate-50 text-slate-700 font-medium px-2 py-0.5 rounded-md border border-slate-150">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Potential Career Avenues</span>
                        <div className="flex flex-wrap gap-1.5">
                          {stream.potentialCareers.map((c) => (
                            <span key={c} className="text-[11px] bg-indigo-50/40 text-indigo-800 font-medium px-2 py-0.5 rounded-md border border-indigo-100/50">
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Strengths, developmental areas and Action Steps */}
          <div className="space-y-6">
            {/* Cognitive Analysis */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-indigo-950 font-semibold text-base">
                <Brain className="w-5 h-5 text-indigo-600" />
                Cognitive Analysis
              </div>

              <div className="space-y-3">
                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Your Key Strengths</h5>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-3">
                    {result.strengthsAnalysis}
                  </p>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Developmental Areas</h5>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-3">
                    {result.developmentalAreas}
                  </p>
                </div>
              </div>
            </div>

            {/* Step-by-Step Transition Guide */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 font-semibold text-base">
                <Activity className="w-5 h-5 text-emerald-400" />
                Actionable Transition Roadmap
              </div>

              <div className="space-y-3 relative before:absolute before:top-2.5 before:bottom-2 before:left-3 before:w-0.5 before:bg-slate-800">
                {result.actionSteps.map((step, i) => (
                  <div key={i} className="flex gap-3 relative z-10">
                    <div className="w-6.5 h-6.5 rounded-full bg-slate-800 border border-slate-700 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">
                      {i + 1}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed pt-0.5">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Action to Counsel Bot */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 space-y-3 text-center">
              <h4 className="font-semibold text-indigo-950 text-sm">Need a second opinion?</h4>
              <p className="text-xs text-indigo-800">
                You can talk to the AI Career Counselor specifically about these assessment results!
              </p>
              <button
                onClick={() => onAskCounselor(`Based on my Class 10 stream selector assessment, my top recommendation was ${result.recommendedStreams[0].streamName} with a ${result.recommendedStreams[0].matchPercentage}% match. I love studying ${inputs.subjects.join(", ")} and my skills are ${inputs.skills.join(", ")}. Can you help me plan what subjects to opt for, and detail the high paying jobs in this field?`)}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-1.5"
              >
                <FileText className="w-4 h-4" />
                Discuss Results with AI Counselor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

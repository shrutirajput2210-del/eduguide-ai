import React, { useState } from "react";
import { CareerAssessmentInput, CareerRecommendation, CareerAssessmentResult } from "../types";
import { 
  GraduationCap, 
  Search, 
  MapPin, 
  DollarSign, 
  TrendingUp, 
  Award, 
  Milestone, 
  Compass, 
  ChevronDown, 
  ChevronUp, 
  HelpCircle,
  Clock,
  ExternalLink,
  BookOpen,
  Sparkles
} from "lucide-react";

const INTEREST_AREAS = [
  "Technology & Software", "Medicine & Healthcare", "Finance & Banking", 
  "Creative Arts, Animation & UIUX", "Law & Public Policy", "Corporate Management", 
  "Civil Services & Governance", "Aviation & Defense", "Biological Sciences & Research"
];

const BACKGROUND_OPTIONS = [
  "Science (PCM)", "Science (PCB)", "Commerce with Mathematics", 
  "Commerce without Mathematics", "Humanities / Arts", "Vocational / Applied Arts"
];

const STRENGTH_OPTIONS = [
  "Mathematical Calculation", "Creative Design & Writing", "Public Speaking", 
  "Scientific Investigation", "Organizing & Leadership", "Coding / System Architecture", 
  "Legal Analysis / Debate", "Teaching / Empathy"
];

const VALUES = [
  { value: "Salary & Stability", label: "High Income & Job Stability" },
  { value: "Creativity & Innovation", label: "Creative Freedom & Innovation" },
  { value: "Social Impact", label: "Social Impact & Helping Others" },
  { value: "Work-Life Balance", label: "Work-Life Balance & Remote Options" }
];

interface CareerOptionsProps {
  onAskCounselor: (question: string) => void;
}

export default function CareerOptions({ onAskCounselor }: CareerOptionsProps) {
  // Mode toggle: "discover" (assessment) or "search" (direct explorer)
  const [activeTab, setActiveTab] = useState<"discover" | "search">("discover");
  
  // Discover Assessment Form state
  const [inputs, setInputs] = useState<CareerAssessmentInput>({
    interestArea: "Technology & Software",
    educationalBackground: "Science (PCM)",
    coreStrengths: [],
    careerValue: "Salary & Stability",
    locationPreference: "Metropolitan/Global"
  });

  const [assessLoading, setAssessLoading] = useState(false);
  const [assessResult, setAssessResult] = useState<CareerAssessmentResult | null>(null);

  // Search/Lookup state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<CareerRecommendation | null>(null);

  // Expansion tracker for career option list
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  // Suggested direct search items for quick lookup
  const SUGGESTED_SEARCHES = [
    "Data Scientist", "Robotics Engineer", "Corporate Lawyer", 
    "UX Architect", "Investment Banker", "Aeronautical Engineer", 
    "Clinical Psychologist", "Product Manager"
  ];

  const handleToggleStrength = (strength: string) => {
    setInputs(prev => {
      const current = [...prev.coreStrengths];
      const index = current.indexOf(strength);
      if (index > -1) {
        current.splice(index, 1);
      } else {
        current.push(strength);
      }
      return { ...prev, coreStrengths: current };
    });
  };

  const handleAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputs.coreStrengths.length === 0) {
      alert("Please select at least 1 core strength to run the discovery engine.");
      return;
    }

    setAssessLoading(true);
    try {
      const res = await fetch("/api/assess/career", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(inputs)
      });

      if (!res.ok) throw new Error("Career recommendations failed");
      const data = await res.json();
      setAssessResult(data);
      setExpandedIndex(0); // auto expand first career recommendation
    } catch (err) {
      console.error(err);
    } finally {
      setAssessLoading(false);
    }
  };

  const handleDirectSearch = async (career: string) => {
    setSearchQuery(career);
    setSearchLoading(true);
    try {
      const res = await fetch("/api/assess/career", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          interestArea: career,
          educationalBackground: "Any",
          coreStrengths: ["Direct Search Keyword Search"],
          careerValue: "Innovation",
          locationPreference: "Global"
        })
      });

      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      if (data?.recommendedCareers && data.recommendedCareers.length > 0) {
        setSearchResult(data.recommendedCareers[0]);
      } else {
        alert("Could not find specific details for that career. Try another search!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    handleDirectSearch(searchQuery);
  };

  const resetAssessment = () => {
    setInputs({
      interestArea: "Technology & Software",
      educationalBackground: "Science (PCM)",
      coreStrengths: [],
      careerValue: "Salary & Stability",
      locationPreference: "Metropolitan/Global"
    });
    setAssessResult(null);
  };

  return (
    <div id="career-options-section" className="space-y-6">
      {/* Tab Switcher */}
      <div className="bg-white border border-slate-100 p-2 rounded-2xl flex gap-2 shadow-xs">
        <button
          onClick={() => setActiveTab("discover")}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "discover"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <Compass className="w-4.5 h-4.5" />
          Discover Careers (Match Assessment)
        </button>
        <button
          onClick={() => setActiveTab("search")}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "search"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <Search className="w-4.5 h-4.5" />
          Career Dictionary & Timeline Search
        </button>
      </div>

      {/* Mode 1: DISCOVER MATCH ASSESSMENT */}
      {activeTab === "discover" && (
        <div className="space-y-6">
          {!assessResult ? (
            <form onSubmit={handleAssessmentSubmit} className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs space-y-8">
              <div className="space-y-2 border-b border-slate-100 pb-5">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-6 h-6 text-indigo-600" />
                  Post-Class 12 Career Discovery Engine
                </h2>
                <p className="text-slate-500 text-xs">
                  Fill in your academic preferences and career goals to get an AI-generated match profile of careers perfectly customized for you.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left fields */}
                <div className="space-y-6">
                  {/* Interest Area */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Primary Field of Interest
                    </label>
                    <select
                      value={inputs.interestArea}
                      onChange={(e) => setInputs(prev => ({ ...prev, interestArea: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm outline-none font-medium text-slate-700 transition"
                    >
                      {INTEREST_AREAS.map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  {/* Academic Background */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Your High School Stream / Background
                    </label>
                    <select
                      value={inputs.educationalBackground}
                      onChange={(e) => setInputs(prev => ({ ...prev, educationalBackground: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm outline-none font-medium text-slate-700 transition"
                    >
                      {BACKGROUND_OPTIONS.map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  {/* Core Value */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      What is your highest career value?
                    </label>
                    <div className="space-y-2">
                      {VALUES.map((v) => (
                        <label
                          key={v.value}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all bg-slate-50/30 ${
                            inputs.careerValue === v.value
                              ? "bg-white border-indigo-500 shadow-xs text-indigo-800"
                              : "border-slate-200 hover:border-slate-300 text-slate-600"
                          }`}
                        >
                          <input
                            type="radio"
                            name="careerValue"
                            value={v.value}
                            checked={inputs.careerValue === v.value}
                            onChange={() => setInputs(prev => ({ ...prev, careerValue: v.value }))}
                            className="text-indigo-600 focus:ring-indigo-500 w-4.5 h-4.5"
                          />
                          <span className="text-xs font-medium">{v.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right fields */}
                <div className="space-y-6">
                  {/* Core Strengths Multi-Select */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Select your core cognitive strengths (Select all that apply)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {STRENGTH_OPTIONS.map((s) => {
                        const isSel = inputs.coreStrengths.includes(s);
                        return (
                          <button
                            type="button"
                            key={s}
                            onClick={() => handleToggleStrength(s)}
                            className={`flex items-center gap-2 px-3 py-2.5 text-xs font-medium rounded-xl border text-left transition-all ${
                              isSel
                                ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                                : "bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                            }`}
                          >
                            <span className="truncate">{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Work Style / Location */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Location / Work Style Preference
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Metropolitan/Global", "Local/Remote", "No Preference"].map((loc) => {
                        const isSel = inputs.locationPreference === loc;
                        return (
                          <button
                            type="button"
                            key={loc}
                            onClick={() => setInputs(prev => ({ ...prev, locationPreference: loc }))}
                            className={`px-3 py-3 text-xs font-semibold rounded-xl border text-center transition-all ${
                              isSel
                                ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {loc}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="pt-5 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs text-slate-400 max-w-[400px]">
                  Requires complete matching filters. Your recommended careers contain in-depth timelines, salary curves, and exam syllabus details.
                </div>
                <button
                  type="submit"
                  disabled={assessLoading || inputs.coreStrengths.length === 0}
                  className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 font-semibold rounded-xl text-sm shadow-sm transition flex items-center gap-2 cursor-pointer"
                >
                  {assessLoading ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      Computing Professional Fits...
                    </>
                  ) : (
                    <>
                      Discover My Careers
                      <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Results Panel */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Recommendations List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-slate-900 text-base">Your Recommended Professional Fits</h3>
                  <button
                    onClick={resetAssessment}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
                  >
                    Change Assessment Filters
                  </button>
                </div>

                {assessResult.recommendedCareers.map((career, index) => {
                  const isExpanded = expandedIndex === index;
                  return (
                    <div
                      key={career.careerTitle}
                      className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden transition-all duration-150"
                    >
                      {/* Header (Expandable Trigger) */}
                      <div
                        onClick={() => setExpandedIndex(isExpanded ? null : index)}
                        className={`p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition ${
                          isExpanded ? "border-b border-slate-100" : ""
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-base flex items-center gap-2">
                              {career.careerTitle}
                              <span className="text-[11px] font-semibold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100">
                                {career.matchScore}% Match
                              </span>
                            </h4>
                            <p className="text-xs text-slate-500 line-clamp-1 max-w-[400px]">
                              {career.briefDescription}
                            </p>
                          </div>
                        </div>

                        <div>
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                      </div>

                      {/* Expanded Panel */}
                      {isExpanded && (
                        <div className="p-6 space-y-6">
                          {/* Top Specs Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Eligibility</span>
                              <p className="text-xs font-semibold text-slate-700 leading-relaxed">{career.eligibility}</p>
                            </div>

                            <div className="p-4 bg-indigo-50/40 border border-indigo-100/50 rounded-xl space-y-1">
                              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Entrance Exams</span>
                              <p className="text-xs font-semibold text-indigo-900 leading-relaxed">{career.entranceExams.join(", ") || "None/Merit based"}</p>
                            </div>

                            <div className="p-4 bg-emerald-50/40 border border-emerald-100/50 rounded-xl space-y-1">
                              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Future Demand</span>
                              <p className="text-xs font-semibold text-emerald-900 leading-relaxed">{career.futureScope}</p>
                            </div>
                          </div>

                          {/* Salary Expectation Tiers */}
                          <div className="space-y-3.5">
                            <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                              <DollarSign className="w-4 h-4 text-emerald-600" />
                              Salary Packages (National / Global Average)
                            </h5>
                            <div className="grid grid-cols-3 gap-3">
                              <div className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 text-center">
                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Entry Level</span>
                                <div className="text-sm font-extrabold text-slate-700 mt-0.5">{career.salaryTiers.entryLevel}</div>
                              </div>
                              <div className="border border-indigo-100 rounded-xl p-3 bg-indigo-50/20 text-center">
                                <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-wider">Mid Career</span>
                                <div className="text-sm font-extrabold text-indigo-700 mt-0.5">{career.salaryTiers.midLevel}</div>
                              </div>
                              <div className="border border-emerald-100 rounded-xl p-3 bg-emerald-50/20 text-center">
                                <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">Senior / Expert</span>
                                <div className="text-sm font-extrabold text-emerald-700 mt-0.5">{career.salaryTiers.seniorLevel}</div>
                              </div>
                            </div>
                          </div>

                          {/* Colleges & Skills */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                              <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                                <GraduationCap className="w-4 h-4 text-indigo-600" />
                                Recommended Colleges / Institutes
                              </h5>
                              <ul className="space-y-1.5 pl-1">
                                {career.topColleges.map((col, idx) => (
                                  <li key={idx} className="text-xs text-slate-600 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                                    {col}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-2">
                              <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                                <Award className="w-4 h-4 text-indigo-600" />
                                Critical Skills to Build
                              </h5>
                              <div className="flex flex-wrap gap-1.5">
                                {career.skillsToDevelop.map((sk) => (
                                  <span key={sk} className="text-xs bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-lg border border-slate-200">
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Timeline Roadmap */}
                          <div className="space-y-4 pt-2 border-t border-slate-100">
                            <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                              <Milestone className="w-4.5 h-4.5 text-indigo-600" />
                              Phase-by-Phase Preparation Roadmap
                            </h5>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {career.roadmap.map((rd, rdIdx) => (
                                <div key={rdIdx} className="bg-slate-50 border border-slate-100 rounded-xl p-4 relative space-y-2">
                                  <div className="absolute -top-2.5 left-4 px-2 py-0.5 bg-indigo-600 text-white rounded font-bold text-[9px] uppercase">
                                    Phase {rdIdx + 1}
                                  </div>
                                  <h6 className="font-bold text-slate-900 text-xs pt-1">{rd.phase}</h6>
                                  <ul className="space-y-1">
                                    {rd.milestones.map((mil, milIdx) => (
                                      <li key={milIdx} className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
                                        <span className="text-indigo-500 font-bold shrink-0">✓</span>
                                        {mil}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Discuss on Counsel */}
                          <div className="pt-2 flex justify-end">
                            <button
                              onClick={() => onAskCounselor(`Based on my career explorer discovery, I'm highly interested in becoming a ${career.careerTitle}. It has a ${career.matchScore}% match score. Can we discuss the exact degree choices, future placement stats, and how I can build key skills like ${career.skillsToDevelop.slice(0, 3).join(", ")} starting today?`)}
                              className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100 hover:border-indigo-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                              Ask AI Counselor about {career.careerTitle}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Counselor Verdict */}
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 font-bold text-base border-b border-indigo-500/30 pb-3">
                    <Award className="w-5 h-5 text-indigo-400" />
                    AI Advisor Verdict
                  </div>
                  <p className="text-xs text-indigo-200 leading-relaxed whitespace-pre-wrap">
                    {assessResult.counselorVerdict}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-3">
                  <h4 className="font-bold text-slate-800 text-sm">Have a specific dream role?</h4>
                  <p className="text-xs text-slate-500">
                    If you already have a career choice in mind, switch to the search tab and fetch its complete preparation syllabus and roadmap instantly!
                  </p>
                  <button
                    onClick={() => setActiveTab("search")}
                    className="py-2 px-4 bg-white hover:bg-slate-100 text-slate-700 font-semibold border border-slate-200 rounded-xl text-xs shadow-xs transition"
                  >
                    Go to Direct Search
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: CAREER DICTIONARY DIRECT SEARCH */}
      {activeTab === "search" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs space-y-6">
            <div className="space-y-2 text-center max-w-[550px] mx-auto">
              <h2 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2">
                <Search className="w-6 h-6 text-indigo-600" />
                Explore Any Career Instantly
              </h2>
              <p className="text-slate-500 text-xs">
                Type in any profession or specialization to unlock deep-dive details, entrance exam syllabi, and step-by-step launch plans.
              </p>
            </div>

            {/* Search Input Box */}
            <form onSubmit={handleSearchSubmit} className="max-w-[600px] mx-auto flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Space Scientist, Cyber Security Expert, Chartered Accountant, AI Artist..."
                className="flex-1 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white outline-none rounded-xl px-4 py-3 text-sm text-slate-800 transition"
              />
              <button
                type="submit"
                disabled={searchLoading || !searchQuery.trim()}
                className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {searchLoading ? <Clock className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Explore
              </button>
            </form>

            {/* Suggested Tags */}
            <div className="max-w-[650px] mx-auto text-center space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Popular Specializations</span>
              <div className="flex flex-wrap justify-center gap-1.5">
                {SUGGESTED_SEARCHES.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleDirectSearch(tag)}
                    className="text-xs bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 text-slate-600 px-3 py-1.5 rounded-full transition cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Search Result details */}
          {searchResult && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs space-y-8 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-5 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                    Direct Search Profile
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900 mt-2">{searchResult.careerTitle}</h3>
                  <p className="text-slate-500 text-sm mt-1 max-w-[600px]">{searchResult.briefDescription}</p>
                </div>
                <button
                  onClick={() => onAskCounselor(`I looked up ${searchResult.careerTitle} in the Career Dictionary. It sounds exciting! Can you detail what a typical day looks like, what subjects I should focus on in school, and tell me some of the most competitive colleges that offer degrees in this field?`)}
                  className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold border border-indigo-100 rounded-xl text-xs flex items-center gap-1.5 transition-colors self-start md:self-center"
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Discuss with AI Counselor
                </button>
              </div>

              {/* Dynamic specs layout */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 bg-slate-50 border border-slate-150 rounded-2xl space-y-2">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-indigo-600" />
                    Eligibility Path
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{searchResult.eligibility}</p>
                </div>

                <div className="p-5 bg-indigo-50/30 border border-indigo-100/50 rounded-2xl space-y-2">
                  <h4 className="font-bold text-indigo-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Entrance Exams & Tests
                  </h4>
                  <p className="text-xs text-indigo-900 leading-relaxed font-semibold">
                    {searchResult.entranceExams.join(", ") || "No specific entrance exams listed. Direct/Merit admission."}
                  </p>
                </div>

                <div className="p-5 bg-emerald-50/40 border border-emerald-100/50 rounded-2xl space-y-2">
                  <h4 className="font-bold text-emerald-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    Future Demand & AI Impact
                  </h4>
                  <p className="text-xs text-emerald-900 leading-relaxed">{searchResult.futureScope}</p>
                </div>
              </div>

              {/* Salary Tiers */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-150 space-y-4">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-4.5 h-4.5 text-emerald-600" />
                  Expected Compensation Milestones
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Starting / Junior Role</span>
                    <div className="text-base font-extrabold text-slate-700 mt-1">{searchResult.salaryTiers.entryLevel}</div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Average for fresh graduates</p>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-indigo-500 font-bold uppercase">Mid-Level Experience (5-10 Yrs)</span>
                    <div className="text-base font-extrabold text-indigo-700 mt-1">{searchResult.salaryTiers.midLevel}</div>
                    <p className="text-[10px] text-indigo-400 mt-0.5">Includes specialist bonuses</p>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-emerald-600 font-bold uppercase">Lead / Principal Partner</span>
                    <div className="text-base font-extrabold text-emerald-700 mt-1">{searchResult.salaryTiers.seniorLevel}</div>
                    <p className="text-[10px] text-emerald-400 mt-0.5">Includes equity, profit sharing, or tech lead premiums</p>
                  </div>
                </div>
              </div>

              {/* Colleges and Skills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-4.5 h-4.5 text-indigo-600" />
                    Key Skill Syllabus
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {searchResult.skillsToDevelop.map((sk) => (
                      <span key={sk} className="text-xs bg-slate-100 text-slate-700 font-semibold px-3 py-1.5 rounded-xl border border-slate-200">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4.5 h-4.5 text-indigo-600" />
                    Premier Global & National Institutes
                  </h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-1">
                    {searchResult.topColleges.map((col, idx) => (
                      <li key={idx} className="text-xs text-slate-600 flex items-center gap-2 bg-slate-50/50 p-2 border border-slate-100 rounded-lg">
                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0" />
                        <span className="truncate">{col}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Roadmap */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Milestone className="w-4.5 h-4.5 text-indigo-600" />
                  Your Career Roadmap to launch
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {searchResult.roadmap.map((rd, rdIdx) => (
                    <div key={rdIdx} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 relative space-y-3 shadow-xs">
                      <div className="absolute -top-3 left-4 px-2.5 py-1 bg-indigo-600 text-white rounded font-bold text-[9px] uppercase tracking-wider shadow-xs">
                        Step {rdIdx + 1}
                      </div>
                      <h5 className="font-bold text-slate-900 text-sm pt-2">{rd.phase}</h5>
                      <ul className="space-y-2">
                        {rd.milestones.map((mil, milIdx) => (
                          <li key={milIdx} className="text-xs text-slate-500 leading-relaxed flex items-start gap-2">
                            <span className="text-indigo-600 font-bold shrink-0">✓</span>
                            <span>{mil}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

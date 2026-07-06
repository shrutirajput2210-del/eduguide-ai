import React, { useState, useEffect } from "react";
import { UserProfile } from "./types";
import CounselorBot from "./components/CounselorBot";
import StreamSelector from "./components/StreamSelector";
import CareerOptions from "./components/CareerOptions";
import StudyPlanner from "./components/StudyPlanner";
import LearningHub from "./components/LearningHub";
import GoalTracker from "./components/GoalTracker";
import { 
  Compass, 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  Target, 
  MessageSquare, 
  User, 
  Edit3, 
  Check, 
  Sparkles, 
  BookMarked,
  Award,
  LogOut,
  ChevronRight
} from "lucide-react";

export default function App() {
  // 1. Core Profile State (Persisted locally)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileForm, setProfileForm] = useState<UserProfile>({
    name: "",
    grade: "Class 10",
    streamInterest: "Exploring",
    goals: ""
  });
  
  // Edit Profile modal toggle
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // 2. Navigation Tab state
  const [activeTab, setActiveTab] = useState<"counselor" | "stream" | "career" | "planner" | "learning" | "goals">("counselor");

  // 3. Callback cross-tab communication state
  const [botTriggerQuestion, setBotTriggerQuestion] = useState<string | null>(null);

  // Load profile from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("eduguide_profile");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUserProfile(parsed);
        setProfileForm(parsed);
      } catch (e) {
        console.error("Failed to load local profile", e);
      }
    }
  }, []);

  // Save profile helper
  const handleSaveProfile = (profileData: UserProfile) => {
    localStorage.setItem("eduguide_profile", JSON.stringify(profileData));
    setUserProfile(profileData);
    setIsEditingProfile(false);
  };

  // Cross-tab prompt trigger to Chat Bot
  const handleAskCounselorFromTab = (question: string) => {
    // 1. Switch active tab to Bot
    setActiveTab("counselor");
    // 2. Set trigger question to pass down to CounselorBot component
    setBotTriggerQuestion(question);
  };

  // Profile setup submission
  const handleSetupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      alert("Please enter your name.");
      return;
    }
    handleSaveProfile(profileForm);
  };

  // Log out / Reset
  const handleResetApp = () => {
    if (window.confirm("Are you sure you want to reset your profile and goal trackers?")) {
      localStorage.clear();
      setUserProfile(null);
      setProfileForm({
        name: "",
        grade: "Class 10",
        streamInterest: "Exploring",
        goals: ""
      });
      setActiveTab("counselor");
    }
  };

  // Format date header
  const getHeaderDate = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  // Onboarding Wizard (Rendered if no profile exists)
  if (!userProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl max-w-[600px] w-full overflow-hidden flex flex-col md:flex-row">
          {/* Cover branding panel */}
          <div className="bg-slate-900 text-white p-8 md:w-[220px] flex flex-col justify-between shrink-0">
            <div className="space-y-4">
              <div className="bg-indigo-600 w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-md">
                EG
              </div>
              <h1 className="text-xl font-extrabold tracking-tight">EduGuide AI</h1>
              <p className="text-slate-400 text-xs leading-relaxed">
                Your personal AI counselor, academic mentor, and high-performance study planner.
              </p>
            </div>
            
            <div className="text-[10px] text-slate-500 pt-6">
              © 2026 EduGuide AI Systems
            </div>
          </div>

          {/* Form Wizard */}
          <form onSubmit={handleSetupSubmit} className="p-8 flex-1 space-y-6">
            <div className="space-y-1.5">
              <span className="text-[10px] bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-indigo-700">
                Aspiration Onboarding
              </span>
              <h2 className="text-lg font-black text-slate-900">Set Up Your Academic Profile</h2>
              <p className="text-xs text-slate-500">
                Help our counselor understand your grade and goals to optimize stream and career matches.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 uppercase tracking-wider block text-[10px]">What is your name?</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 outline-none transition font-medium"
                />
              </div>

              {/* Grade */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 uppercase tracking-wider block text-[10px]">Current Grade / Standard</label>
                <select
                  value={profileForm.grade}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, grade: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 outline-none font-medium text-slate-600 transition"
                >
                  <option value="Class 8">Class 8th</option>
                  <option value="Class 9">Class 9th</option>
                  <option value="Class 10">Class 10th (Secondary)</option>
                  <option value="Class 11">Class 11th</option>
                  <option value="Class 12">Class 12th (Boards)</option>
                  <option value="Undergraduate">Undergraduate / College</option>
                  <option value="Other">Other / General</option>
                </select>
              </div>

              {/* Streams Interest */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 uppercase tracking-wider block text-[10px]">Preferred Stream / Interest</label>
                <select
                  value={profileForm.streamInterest}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, streamInterest: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 outline-none font-medium text-slate-600 transition"
                >
                  <option value="Science PCM">Science PCM (Math, Physics, Chemistry)</option>
                  <option value="Science PCB">Science PCB (Biology, Physics, Chemistry)</option>
                  <option value="Commerce">Commerce & Accounts</option>
                  <option value="Humanities & Arts">Humanities, Literature & Arts</option>
                  <option value="Exploring">Exploring / Unsure / Need Counseling</option>
                </select>
              </div>

              {/* Primary Goals */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 uppercase tracking-wider block text-[10px]">Your Ultimate Career / Academic Goal</label>
                <input
                  type="text"
                  value={profileForm.goals}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, goals: e.target.value }))}
                  placeholder="e.g. Join IIT, enter Design school, prepare for UPSC..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-3 outline-none transition font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-md hover:shadow-lg transition cursor-pointer"
            >
              Get Started with EduGuide AI
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Left Sidebar - persistent on desktop */}
      <aside className="w-64 bg-indigo-950 text-white flex flex-col border-r border-indigo-900 shrink-0 hidden md:flex animate-fadeIn">
        {/* Branding */}
        <div className="p-6 flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center shrink-0 shadow-md">
            <Sparkles className="w-5.5 h-5.5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">EduGuide AI</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {/* Chat Bot */}
          <button
            onClick={() => setActiveTab("counselor")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "counselor"
                ? "bg-indigo-800/50 text-white font-semibold border-l-2 border-indigo-400 pl-3.5"
                : "text-indigo-200 hover:bg-indigo-900/50"
            }`}
          >
            <MessageSquare className="w-4.5 h-4.5 opacity-80" />
            <span>AI Counselor Bot</span>
          </button>

          {/* Stream Decider */}
          <button
            onClick={() => setActiveTab("stream")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "stream"
                ? "bg-indigo-800/50 text-white font-semibold border-l-2 border-indigo-400 pl-3.5"
                : "text-indigo-200 hover:bg-indigo-900/50"
            }`}
          >
            <Compass className="w-4.5 h-4.5 opacity-80" />
            <span>Class 10 Stream Decider</span>
          </button>

          {/* Career Explorer */}
          <button
            onClick={() => setActiveTab("career")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "career"
                ? "bg-indigo-800/50 text-white font-semibold border-l-2 border-indigo-400 pl-3.5"
                : "text-indigo-200 hover:bg-indigo-900/50"
            }`}
          >
            <GraduationCap className="w-4.5 h-4.5 opacity-80" />
            <span>Career Options</span>
          </button>

          {/* Study Planner */}
          <button
            onClick={() => setActiveTab("planner")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "planner"
                ? "bg-indigo-800/50 text-white font-semibold border-l-2 border-indigo-400 pl-3.5"
                : "text-indigo-200 hover:bg-indigo-900/50"
            }`}
          >
            <Calendar className="w-4.5 h-4.5 opacity-80" />
            <span>Study Masterplanner</span>
          </button>

          {/* Learning Hub */}
          <button
            onClick={() => setActiveTab("learning")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "learning"
                ? "bg-indigo-800/50 text-white font-semibold border-l-2 border-indigo-400 pl-3.5"
                : "text-indigo-200 hover:bg-indigo-900/50"
            }`}
          >
            <BookOpen className="w-4.5 h-4.5 opacity-80" />
            <span>Subject Learning Hub</span>
          </button>

          {/* Goal Tracker */}
          <button
            onClick={() => setActiveTab("goals")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "goals"
                ? "bg-indigo-800/50 text-white font-semibold border-l-2 border-indigo-400 pl-3.5"
                : "text-indigo-200 hover:bg-indigo-900/50"
            }`}
          >
            <Target className="w-4.5 h-4.5 opacity-80" />
            <span>Goals & Mock Analytics</span>
          </button>
        </nav>

        {/* Current Goal Widget */}
        <div className="p-4 mb-4 mx-4 bg-indigo-900/40 rounded-xl border border-indigo-800/60 shrink-0">
          <p className="text-[10px] text-indigo-300 uppercase tracking-widest font-bold mb-1.5">Current Goal</p>
          <p className="text-xs font-semibold leading-normal text-white truncate">
            {userProfile.goals || "Explore Careers"}
          </p>
          <div className="mt-3 h-1.5 w-full bg-indigo-950 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-indigo-400 animate-pulse"></div>
          </div>
        </div>

        {/* User profile section at bottom of sidebar */}
        <div className="p-4 border-t border-indigo-900 flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-950 flex items-center justify-center font-black text-xs uppercase shrink-0">
            {userProfile.name[0]}
          </div>
          <div className="flex-1 overflow-hidden text-left">
            <p className="text-sm font-semibold truncate text-white">{userProfile.name}</p>
            <p className="text-[11px] text-indigo-300 truncate">{userProfile.grade} • {userProfile.streamInterest}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button 
              onClick={() => setIsEditingProfile(true)}
              className="text-indigo-300 hover:text-white p-1 transition-colors"
              title="Edit Academic Profile"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetApp}
              className="text-indigo-300 hover:text-red-400 p-1 transition-colors"
              title="Reset Profile & Data"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile icon when sidebar is hidden */}
            <div className="md:hidden bg-indigo-600 p-2 rounded-xl text-white shadow-sm shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-base md:text-lg font-bold text-slate-800 tracking-tight">
              {activeTab === "counselor" && "AI Counselor Bot"}
              {activeTab === "stream" && "Class 10 Stream Decider"}
              {activeTab === "career" && "Career Roadmap Explorer"}
              {activeTab === "planner" && "Academic Study Masterplanner"}
              {activeTab === "learning" && "Adaptive Subject Learning Hub"}
              {activeTab === "goals" && "Aspiration & Mock Test Analytics"}
            </h1>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="hidden sm:inline text-xs text-slate-400 font-semibold bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md">
              {getHeaderDate()}
            </span>
            <button
              onClick={() => setIsEditingProfile(true)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-lg text-xs font-semibold transition"
              title="Edit Profile"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Sub-Navigation Bar */}
        <div className="md:hidden bg-indigo-950 border-b border-indigo-900 px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-none shrink-0">
          <button
            onClick={() => setActiveTab("counselor")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
              activeTab === "counselor" ? "bg-indigo-600 text-white shadow-sm" : "bg-indigo-900/50 text-indigo-200 border border-indigo-800/50"
            }`}
          >
            Counselor
          </button>
          <button
            onClick={() => setActiveTab("stream")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
              activeTab === "stream" ? "bg-indigo-600 text-white shadow-sm" : "bg-indigo-900/50 text-indigo-200 border border-indigo-800/50"
            }`}
          >
            Stream Decider
          </button>
          <button
            onClick={() => setActiveTab("career")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
              activeTab === "career" ? "bg-indigo-600 text-white shadow-sm" : "bg-indigo-900/50 text-indigo-200 border border-indigo-800/50"
            }`}
          >
            Careers
          </button>
          <button
            onClick={() => setActiveTab("planner")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
              activeTab === "planner" ? "bg-indigo-600 text-white shadow-sm" : "bg-indigo-900/50 text-indigo-200 border border-indigo-800/50"
            }`}
          >
            Planner
          </button>
          <button
            onClick={() => setActiveTab("learning")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
              activeTab === "learning" ? "bg-indigo-600 text-white shadow-sm" : "bg-indigo-900/50 text-indigo-200 border border-indigo-800/50"
            }`}
          >
            Learning
          </button>
          <button
            onClick={() => setActiveTab("goals")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
              activeTab === "goals" ? "bg-indigo-600 text-white shadow-sm" : "bg-indigo-900/50 text-indigo-200 border border-indigo-800/50"
            }`}
          >
            Goals
          </button>
        </div>

        {/* Dynamic Inner Tab Viewport */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50">
          <div className="max-w-6xl mx-auto w-full space-y-6">
            {activeTab === "counselor" && (
              <CounselorBot 
                userProfile={userProfile} 
                triggerQuestion={botTriggerQuestion}
                onClearTrigger={() => setBotTriggerQuestion(null)}
              />
            )}

            {activeTab === "stream" && (
              <StreamSelector onAskCounselor={handleAskCounselorFromTab} />
            )}

            {activeTab === "career" && (
              <CareerOptions onAskCounselor={handleAskCounselorFromTab} />
            )}

            {activeTab === "planner" && (
              <StudyPlanner onAskCounselor={handleAskCounselorFromTab} />
            )}

            {activeTab === "learning" && (
              <LearningHub />
            )}

            {activeTab === "goals" && (
              <GoalTracker />
            )}
          </div>
        </div>
      </main>

      {/* Profile Modification Overlay Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 max-w-[450px] w-full shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">Modify Academic Profile</h3>
              <button 
                onClick={() => setIsEditingProfile(false)}
                className="text-slate-400 hover:text-slate-600 p-1 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-400 uppercase tracking-wider block text-[9px]">Student Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 font-semibold text-slate-700 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400 uppercase tracking-wider block text-[9px]">Class / Standard</label>
                <select
                  value={profileForm.grade}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, grade: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 font-semibold text-slate-700 outline-none"
                >
                  <option value="Class 8">Class 8th</option>
                  <option value="Class 9">Class 9th</option>
                  <option value="Class 10">Class 10th (Secondary)</option>
                  <option value="Class 11">Class 11th</option>
                  <option value="Class 12">Class 12th (Boards)</option>
                  <option value="Undergraduate">Undergraduate / College</option>
                  <option value="Other">Other / General</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400 uppercase tracking-wider block text-[9px]">Stream of Choice</label>
                <select
                  value={profileForm.streamInterest}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, streamInterest: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 font-semibold text-slate-700 outline-none"
                >
                  <option value="Science PCM">Science PCM</option>
                  <option value="Science PCB">Science PCB</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Humanities & Arts">Humanities & Arts</option>
                  <option value="Exploring">Exploring / Unsure</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400 uppercase tracking-wider block text-[9px]">Target Goals</label>
                <input
                  type="text"
                  value={profileForm.goals}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, goals: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 font-semibold text-slate-700 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-250 text-slate-600 rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveProfile(profileForm)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

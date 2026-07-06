import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, UserProfile } from "../types";
import { 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  User, 
  Sparkles, 
  Bot,
  MessageSquare
} from "lucide-react";
import ReactMarkdown from "react-markdown";

interface CounselorBotProps {
  userProfile: UserProfile;
  triggerQuestion?: string | null;
  onClearTrigger?: () => void;
}

export default function CounselorBot({ userProfile, triggerQuestion, onClearTrigger }: CounselorBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }

    // Load initial messages
    setMessages([
      {
        id: "welcome",
        role: "model",
        content: `Hello ${userProfile.name || "there"}! 👋 I am **EduGuide AI**, your personal AI Career Counselor and Academic Mentor. 

I can help you:
1. **Choose the perfect stream** (Science, Commerce, Arts) after Class 10.
2. **Discover rewarding career options** matching your passion.
3. **Decide entrance exams & target colleges** after Class 12.
4. **Create a balanced study masterplan** and learn challenging topics easily.

Feel free to ask me anything or select a topic below to start!`,
        spokenIntro: `Hello ${userProfile.name || "there"}! I'm EduGuide AI, your career counselor. How can I guide you today?`,
        suggestedFollowups: [
          "Help me choose a stream after Class 10",
          "What are the best career options after Class 12 Science?",
          "How do I prepare for competitive exams like JEE/NEET?",
          "Explain the roadmap to become a Software Engineer"
        ],
        timestamp: new Date()
      }
    ]);
  }, [userProfile.name]);

  // Handle SpeechSynthesis (Text-To-Speech)
  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Stop current speech
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Choose a high quality English voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(
      v => v.lang.startsWith("en-") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
    ) || voices.find(v => v.lang.startsWith("en-"));
    
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Stop speaking
  const stopSpeaking = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Speak welcome message if user toggles voice on later
  useEffect(() => {
    if (voiceEnabled && messages.length === 1 && messages[0].spokenIntro && !isSpeaking) {
      // Small timeout to allow voices to load
      const timer = setTimeout(() => {
        speakText(messages[0].spokenIntro || "");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [voiceEnabled, messages]);

  // Toggle listening
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      stopSpeaking();
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error("Failed to start speech recognition", err);
      }
    }
  };

  // Send message
  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    stopSpeaking();
    
    // Create user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/counselor/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          userProfile
        })
      });

      if (!response.ok) {
        throw new Error("Failed to get counselor response.");
      }

      const data = await response.json();
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: data.reply,
        spokenIntro: data.spokenIntro,
        suggestedFollowups: data.suggestedFollowups,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);
      
      // Auto speak the summary
      if (voiceEnabled && data.spokenIntro) {
        speakText(data.spokenIntro);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: "I apologize, but I am facing an issue connecting to my core processing systems right now. Please try again in a moment, or check your internet connection.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Handle cross-tab automatic question submission
  useEffect(() => {
    if (triggerQuestion) {
      handleSend(triggerQuestion);
      if (onClearTrigger) onClearTrigger();
    }
  }, [triggerQuestion]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    stopSpeaking();
    setMessages([
      {
        id: "welcome-reset",
        role: "model",
        content: `Chat session refreshed! Ready for your academic and career questions, ${userProfile.name || "Student"}.`,
        spokenIntro: `Ready for your questions. What's on your mind?`,
        suggestedFollowups: [
          "How to plan Class 10 board prep?",
          "High salary courses after Class 12 Commerce",
          "ROADMAP: Become an Aeronautical Engineer",
          "What is CLAT exam and its syllabus?"
        ],
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div id="counselor-bot-panel" className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[650px] overflow-hidden">
      {/* Bot Header */}
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Bot className="w-6 h-6" />
            </div>
            {isSpeaking && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
              </span>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-base flex items-center gap-1.5">
              AI Career Counselor
              <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-medium px-1.5 py-0.5 rounded-full border border-indigo-400/20">
                Voice Enabled
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              {isSpeaking ? "Speaking advisor summary..." : "Empathetic academic guidance"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Voice Output Toggle */}
          <button
            onClick={() => {
              if (voiceEnabled) {
                stopSpeaking();
                setVoiceEnabled(false);
              } else {
                setVoiceEnabled(true);
              }
            }}
            className={`p-2 rounded-lg transition-colors duration-150 ${
              voiceEnabled ? "bg-slate-800 text-teal-400 hover:bg-slate-700" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
            }`}
            title={voiceEnabled ? "Mute Advisor Voice" : "Unmute Advisor Voice"}
          >
            {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          {/* Reset button */}
          <button
            onClick={clearChat}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors duration-150"
            title="Refresh Counsel Session"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Waveform Visualization when speaking */}
      {isSpeaking && (
        <div className="bg-emerald-50 border-b border-emerald-100 py-2.5 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-emerald-600 animate-bounce" />
            <span className="text-xs font-medium text-emerald-800">
              Voice Readout Active:
            </span>
            <p className="text-xs text-emerald-600 line-clamp-1 max-w-[400px] italic">
              "{messages[messages.length - 1]?.spokenIntro}"
            </p>
          </div>
          <button 
            onClick={stopSpeaking}
            className="text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-2 py-0.5 rounded transition-colors"
          >
            Mute Speech
          </button>
        </div>
      )}

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-6">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-4 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              m.role === "user" 
                ? "bg-slate-800 text-white" 
                : "bg-indigo-100 text-indigo-700"
            }`}>
              {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[80%] flex flex-col space-y-1`}>
              <div className={`rounded-2xl px-5 py-3.5 shadow-sm border text-sm ${
                m.role === "user"
                  ? "bg-indigo-600 text-white border-indigo-700 rounded-tr-none"
                  : "bg-white text-slate-800 border-slate-100 rounded-tl-none"
              }`}>
                {m.role === "user" ? (
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                ) : (
                  <div className="prose prose-slate max-w-none prose-sm leading-relaxed prose-headings:font-semibold prose-headings:text-slate-900 prose-p:my-2 prose-ul:list-disc prose-ul:pl-4 prose-strong:text-indigo-900 prose-strong:font-bold">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                )}
              </div>
              
              {/* Voice playback button for counselor response */}
              {m.role === "model" && m.spokenIntro && (
                <button
                  onClick={() => speakText(m.spokenIntro || "")}
                  className="self-start flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 mt-1.5 font-medium transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Read Spoken Summary
                </button>
              )}

              {/* Suggestions */}
              {m.role === "model" && m.suggestedFollowups && m.suggestedFollowups.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {m.suggestedFollowups.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(q)}
                      className="text-xs bg-white hover:bg-slate-100 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 rounded-full px-3 py-1.5 font-medium shadow-xs transition-all duration-150 text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-5 py-4 max-w-[80%] shadow-sm">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Sparkles className="w-4 h-4 text-indigo-500 animate-spin" />
                <span>EduGuide AI is analyzing your inquiry...</span>
              </div>
              <div className="flex space-x-1.5 mt-2.5">
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input controls */}
      <div className="p-4 bg-white border-t border-slate-100 space-y-3">
        {isListening && (
          <div className="flex items-center justify-between bg-red-50 border border-red-100 px-4 py-2 rounded-xl text-xs text-red-700 animate-pulse">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-red-600 rounded-full animate-ping"></span>
              <span>Listening to your voice... Speak clearly now</span>
            </div>
            <button 
              onClick={toggleListening}
              className="font-semibold text-red-800 hover:underline"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Mic Button */}
          <button
            onClick={toggleListening}
            className={`p-3.5 rounded-xl border transition-all ${
              isListening 
                ? "bg-red-600 text-white border-red-700 animate-pulse shadow-md" 
                : "bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200"
            }`}
            title={isListening ? "Stop Speaking" : "Dictate your question"}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={isListening ? "Listening..." : "Ask about streams, careers, college prep, or study planning..."}
            disabled={loading}
            className="flex-1 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white outline-none rounded-xl px-4 py-3.5 text-sm text-slate-800 transition-all placeholder:text-slate-400"
          />

          {/* Send Button */}
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="p-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 rounded-xl font-medium transition-colors cursor-pointer shadow-sm disabled:shadow-none flex items-center justify-center shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Tip: Tap the mic button to ask questions with your voice.</span>
          <span>Powered by Gemini 3.5 & Web Speech API</span>
        </div>
      </div>
    </div>
  );
}

export interface UserProfile {
  name: string;
  grade: string; // "Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Undergraduate", "Other"
  streamInterest: string;
  goals: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  spokenIntro?: string;
  suggestedFollowups?: string[];
  timestamp: Date;
}

export interface StreamAssessmentInput {
  subjects: string[];
  skills: string[];
  hobbies: string[];
  learningStyle: string; // "Visual", "Auditory", "Kinesthetic", "Logical"
  workPreference: string; // "Desk Job", "Field Work", "Creative Studio", "Research Lab"
}

export interface StreamRecommendation {
  streamName: string;
  matchPercentage: number;
  reason: string;
  keySubjects: string[];
  potentialCareers: string[];
  difficultyRating: string;
}

export interface StreamAssessmentResult {
  recommendedStreams: StreamRecommendation[];
  strengthsAnalysis: string;
  developmentalAreas: string;
  actionSteps: string[];
}

export interface CareerAssessmentInput {
  interestArea: string;
  educationalBackground: string;
  coreStrengths: string[];
  careerValue: string; // "Salary & Stability", "Creativity & Innovation", "Social Impact", "Work-Life Balance"
  locationPreference: string; // "Metropolitan/Global", "Local/Remote", "No Preference"
}

export interface CareerRecommendation {
  careerTitle: string;
  matchScore: number;
  briefDescription: string;
  eligibility: string;
  skillsToDevelop: string[];
  topColleges: string[];
  salaryTiers: {
    entryLevel: string;
    midLevel: string;
    seniorLevel: string;
  };
  futureScope: string;
  entranceExams: string[];
  roadmap: Array<{
    phase: string;
    milestones: string[];
  }>;
}

export interface CareerAssessmentResult {
  recommendedCareers: CareerRecommendation[];
  counselorVerdict: string;
}

export interface StudyPlanInput {
  grade: string;
  examTarget: string; // e.g. "Board Exams", "JEE", "NEET", "CLAT", "SAT", "School Exams"
  weeklyHours: number;
  strengths: string;
  weaknesses: string;
}

export interface DaySchedule {
  day: string;
  focusSubjects: string[];
  suggestedHours: number;
  tasks: string[];
}

export interface StudyPlanResult {
  planName: string;
  overview: string;
  weeklySchedule: DaySchedule[];
  coachingTips: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface LearningResourceResult {
  topicTitle: string;
  difficultyLevel: string;
  coreConcepts: string; // Markdown formatted
  formulasAndKeyPoints: string; // Markdown formatted
  realWorldAnalogy: string;
  revisionCheatSheet: string[];
  quiz: QuizQuestion[];
}

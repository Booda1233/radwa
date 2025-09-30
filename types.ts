
export interface Student {
    id: string;
    name: string;
    grade: string;
    dob: string;
    notes: string;
    quizzes: Quiz[];
    attendance: AttendanceRecord[];
    weaknessAnalysis: MistakeAnalysis[];
}

export interface AttendanceRecord {
    date: string;
}

export interface MistakeAnalysis {
    topic: string;
    count: number;
    examples: string[];
}

export interface Quiz {
    id: string;
    date: string;
    score: number;
    maxScore: number;
    questions: QuizQuestion[];
    quizImageBase64?: string;
    feedback: string;
}

export interface QuizQuestion {
    questionText: string;
    studentAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
}

export interface AIGradedQuiz {
    overallScore: number;
    maxScore: number;
    overallFeedback: string;
    gradedQuestions: {
        question: string;
        studentAnswer: string;
        correctAnswer: string;
        isCorrect: boolean;
        explanation: string;
    }[];
}

export type Language = 'en' | 'ar';

export type Translations = {
    [key: string]: string;
};

export interface LocalizationContextType {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (key: string) => string;
    direction: 'ltr' | 'rtl';
}
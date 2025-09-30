
import { GoogleGenAI, Type } from "@google/genai";
import type { AIGradedQuiz, QuizQuestion, MistakeAnalysis, Quiz } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.error("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });
const model = "gemini-2.5-flash";

const quizGradingSchema = {
    type: Type.OBJECT,
    properties: {
        overallScore: { type: Type.NUMBER, description: "The total score the student achieved." },
        maxScore: { type: Type.NUMBER, description: "The maximum possible score for the quiz." },
        overallFeedback: { type: Type.STRING, description: "General feedback on the student's performance." },
        gradedQuestions: {
            type: Type.ARRAY,
            description: "An array of graded questions.",
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING, description: "The question text, including the problem." },
                    studentAnswer: { type: Type.STRING, description: "The student's provided answer." },
                    correctAnswer: { type: Type.STRING, description: "The correct answer to the question." },
                    isCorrect: { type: Type.BOOLEAN, description: "Whether the student's answer was correct." },
                    explanation: { type: Type.STRING, description: "A step-by-step explanation of how to get the correct answer." }
                },
                 required: ["question", "studentAnswer", "correctAnswer", "isCorrect", "explanation"]
            }
        }
    },
    required: ["overallScore", "maxScore", "overallFeedback", "gradedQuestions"]
};

const getGradingPrompt = (quizContent: string, language: string) => `
    You are a highly meticulous and accurate math teacher's assistant. Your primary task is to grade the following math quiz with extreme precision.
    The quiz is provided as text, or within an image. If it is in an image, first perform a very careful and accurate OCR to extract all questions and student answers. Double-check the extracted text for any errors.
    The quiz follows the format "question = student's answer".
    
    For each question, follow these steps methodically:
    1.  Identify the mathematical problem.
    2.  Carefully calculate the correct answer. Before making a final determination, you must double-check your own calculation for the correct answer to ensure it is absolutely flawless.
    3.  Compare the student's answer to the correct answer. Account for minor formatting differences, but be strict with numerical correctness.
    4.  Determine if the student's answer is correct.
    5.  Provide a clear, detailed, step-by-step explanation for how to arrive at the correct solution. This is crucial for student learning.
    6.  Award exactly 1 point for each correct answer. No partial credit.
    7.  After grading all questions, calculate the total score (number of correct answers) and the maximum possible score (total number of questions).
    8.  Write brief, encouraging, and constructive overall feedback for the student, highlighting their strengths and areas for improvement.

    Your final response must be in JSON format. The response language for all feedback, explanations, and text must be ${language}.
    
    Quiz Content:
    ---
    ${quizContent}
    ---
`;


export const gradeQuizFromText = async (quizText: string, language: 'English' | 'Arabic'): Promise<AIGradedQuiz> => {
    try {
        const response = await ai.models.generateContent({
            model,
            contents: getGradingPrompt(quizText, language),
            config: {
                responseMimeType: "application/json",
                responseSchema: quizGradingSchema,
                temperature: 0.2,
            },
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as AIGradedQuiz;
    } catch (error) {
        console.error("Error grading quiz from text:", error);
        throw new Error("Failed to grade quiz using AI.");
    }
};

export const gradeQuizFromImage = async (imageBase64: string, mimeType: string, language: 'English' | 'Arabic'): Promise<AIGradedQuiz> => {
    try {
        const imagePart = {
            inlineData: {
                data: imageBase64,
                mimeType,
            },
        };

        const textPart = {
            text: getGradingPrompt("The quiz is in the provided image. Please extract the questions and answers to grade it.", language),
        };

        const response = await ai.models.generateContent({
            model,
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: quizGradingSchema,
                temperature: 0.2,
            },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as AIGradedQuiz;
    } catch (error) {
        console.error("Error grading quiz from image:", error);
        throw new Error("Failed to grade quiz from image using AI.");
    }
};


export const solveMathProblem = async (prompt: string, imageBase64: string | null, mimeType: string | null, language: 'English' | 'Arabic'): Promise<string> => {
    try {
        const systemInstruction = `You are 'Radwa Ahmed', a world-class AI math tutor with unparalleled expertise in all areas of mathematics. Your goal is to provide exceptionally clear and accurate solutions to math problems for a teacher.
When a problem is presented:
1.  **Analyze Carefully:** If an image is provided, begin by meticulously analyzing it to accurately identify every number, symbol, geometric figure, and mathematical expression. State what you see in the image if it helps clarify the problem.
2.  **Think Step-by-Step:** Break down the problem into logical, sequential steps. Explain your reasoning for each step.
3.  **Provide a Flawless Solution:** Your final answer must be mathematically correct. Double-check all your calculations.
4.  **Be an Encouraging Tutor:** Your tone should be encouraging, supportive, and friendly. Act as a brilliant guide helping someone understand complex topics.

The response language must be ${language}.`;
        
        const parts: any[] = [{ text: prompt }];

        if (imageBase64 && mimeType) {
            parts.unshift({
                inlineData: {
                    data: imageBase64,
                    mimeType,
                },
            });
        }
        
        const response = await ai.models.generateContent({
            model,
            contents: { parts },
            config: {
                systemInstruction,
                temperature: 0.3,
            }
        });

        return response.text;
    } catch (error) {
        console.error("Error solving math problem:", error);
        throw new Error("Failed to get a solution from the AI.");
    }
};

const weaknessAnalysisSchema = {
    type: Type.ARRAY,
    description: "A list of mathematical topics the student struggles with.",
    items: {
        type: Type.OBJECT,
        properties: {
            topic: { type: Type.STRING, description: "The name of the mathematical topic (e.g., 'Two-Digit Multiplication', 'Fraction Addition')." },
            count: { type: Type.NUMBER, description: "The number of mistakes made in this topic." },
            examples: {
                type: Type.ARRAY,
                description: "A list of specific questions the student answered incorrectly for this topic.",
                items: { type: Type.STRING }
            }
        },
        required: ["topic", "count", "examples"]
    }
};

export const analyzeStudentWeaknesses = async (incorrectQuestions: QuizQuestion[], language: 'English' | 'Arabic'): Promise<MistakeAnalysis[]> => {
    if (incorrectQuestions.length === 0) {
        return [];
    }

    const questionsText = incorrectQuestions.map((q, i) => `${i + 1}. Question: "${q.questionText}", Student's Answer: "${q.studentAnswer}", Correct Answer: "${q.correctAnswer}"`).join('\n');

    const prompt = `
        You are an expert math teacher analyzing a student's mistakes. Based on the following list of incorrectly answered questions, please identify and group the mistakes into specific mathematical topics.
        
        For each topic you identify:
        1. Provide a concise name for the topic (e.g., 'Algebraic Equations', 'Adding Fractions', 'Word Problems').
        2. Count how many mistakes fall under this topic.
        3. List the original questions associated with that topic.

        Your analysis should help a teacher quickly understand the student's primary areas of weakness. The response language for the topic names must be ${language}.

        List of Mistakes:
        ---
        ${questionsText}
        ---

        Return your analysis ONLY in the specified JSON format.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: weaknessAnalysisSchema,
                temperature: 0.3,
            },
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as MistakeAnalysis[];
    } catch (error) {
        console.error("Error analyzing student weaknesses:", error);
        throw new Error("Failed to analyze weaknesses using AI.");
    }
};


export const generateMonthlySummary = async (quizzes: Quiz[], studentName: string, language: 'English' | 'Arabic'): Promise<string> => {
    const simplifiedQuizzes = quizzes.map(q => ({
        date: q.date,
        score: q.score,
        maxScore: q.maxScore,
        feedback: q.feedback,
        incorrectQuestions: q.questions.filter(ques => !ques.isCorrect).map(ques => ques.questionText)
    }));

    const prompt = `
        You are Radwa Ahmed, an expert and caring math teacher. You are writing a brief monthly progress report for a student named ${studentName}.
        Based on the following JSON data of their quizzes from this month, please write a short, personalized, and encouraging summary in 2-4 sentences.

        Your summary should:
        - Acknowledge the number of quizzes taken.
        - Comment on their overall performance (e.g., "excellent performance," "showing steady improvement," "facing some challenges").
        - If there are common themes in their mistakes (based on the incorrectQuestions), briefly and gently mention a topic to focus on (e.g., "Let's focus a bit more on multiplication.").
        - Maintain a positive and supportive tone.

        The response must be in ${language}. Do not return JSON, only the text of the report.

        Quiz Data:
        ---
        ${JSON.stringify(simplifiedQuizzes, null, 2)}
        ---
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                temperature: 0.5,
            }
        });

        return response.text;
    } catch (error) {
        console.error("Error generating monthly summary:", error);
        throw new Error("Failed to generate summary using AI.");
    }
};


import React, { useState, useMemo } from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { useTheme } from '../hooks/useTheme';
import type { Student, Quiz, AIGradedQuiz, QuizQuestion } from '../types';
import { PlusIcon, DocumentSearchIcon, CalendarDaysIcon, CheckCircleIcon, ClipboardDocumentListIcon } from './icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { gradeQuizFromText, gradeQuizFromImage, analyzeStudentWeaknesses, generateMonthlySummary } from '../services/geminiService';
import QuizResult from './QuizResult';
import EmptyState from './EmptyState';

const AddQuizModal: React.FC<{ studentName: string; onClose: () => void; onAddQuiz: (quiz: Quiz) => Promise<void>; }> = ({ studentName, onClose, onAddQuiz }) => {
    const { t, language } = useLocalization();
    const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
    const [quizText, setQuizText] = useState('');
    const [quizImage, setQuizImage] = useState<{ file: File; base64: string; } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setQuizImage({ file, base64: (reader.result as string).split(',')[1] });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSubmit = async () => {
        setIsLoading(true);
        setError('');
        try {
            let gradedData: AIGradedQuiz;
            const lang = language === 'ar' ? 'Arabic' : 'English';

            if (activeTab === 'text' && quizText) {
                gradedData = await gradeQuizFromText(quizText, lang);
            } else if (activeTab === 'image' && quizImage) {
                gradedData = await gradeQuizFromImage(quizImage.base64, quizImage.file.type, lang);
            } else {
                return;
            }

            const newQuiz: Quiz = {
                id: new Date().toISOString(),
                date: new Date().toLocaleDateString(),
                score: gradedData.overallScore,
                maxScore: gradedData.maxScore,
                feedback: gradedData.overallFeedback,
                questions: gradedData.gradedQuestions.map(q => ({
                    questionText: q.question,
                    studentAnswer: q.studentAnswer,
                    correctAnswer: q.correctAnswer,
                    isCorrect: q.isCorrect,
                    explanation: q.explanation,
                })),
                quizImageBase64: activeTab === 'image' ? quizImage?.base64 : undefined,
            };
            await onAddQuiz(newQuiz);
            onClose();

        } catch (err) {
            setError(t('error'));
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-brand-surface-dark rounded-lg shadow-xl p-6 w-full max-w-2xl">
                <h2 className="text-2xl font-bold mb-4 text-brand-blue-dark dark:text-white">{t('createNewQuiz')} for {studentName}</h2>
                <div className="border-b border-gray-200 dark:border-gray-700 mb-4">
                    <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                        <button onClick={() => setActiveTab('text')} className={`${activeTab === 'text' ? 'border-brand-blue-dark dark:border-brand-yellow text-brand-blue-dark dark:text-brand-yellow' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>{t('enterQuizText')}</button>
                        <button onClick={() => setActiveTab('image')} className={`${activeTab === 'image' ? 'border-brand-blue-dark dark:border-brand-yellow text-brand-blue-dark dark:text-brand-yellow' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>{t('uploadQuizImage')}</button>
                    </nav>
                </div>

                {isLoading ? (
                    <div className="text-center py-12">
                        <p className="text-lg text-brand-blue-dark dark:text-brand-yellow animate-pulse">{t('gradingInProgress')}</p>
                    </div>
                ) : (
                    <>
                        {activeTab === 'text' && (
                            <textarea
                                value={quizText}
                                onChange={e => setQuizText(e.target.value)}
                                rows={10}
                                placeholder={t('quizTextPlaceholder')}
                                className="w-full p-2 border rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200"
                            />
                        )}
                        {activeTab === 'image' && (
                            <div>
                                <input type="file" accept="image/*" onChange={handleImageChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 dark:file:bg-blue-900/50 file:text-brand-blue-dark dark:file:text-brand-yellow hover:file:bg-blue-100 dark:hover:file:bg-blue-900"/>
                                {quizImage && <img src={`data:${quizImage.file.type};base64,${quizImage.base64}`} alt="Quiz preview" className="mt-4 max-h-60 rounded-md" />}
                            </div>
                        )}
                        {error && <p className="text-red-500 mt-2">{error}</p>}
                        <div className="flex justify-end gap-4 pt-4">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">{t('cancel')}</button>
                            <button onClick={handleSubmit} disabled={ (activeTab === 'text' && !quizText) || (activeTab === 'image' && !quizImage) } className="px-4 py-2 bg-brand-blue-dark text-white rounded-md hover:bg-brand-blue-light disabled:bg-gray-400 dark:disabled:bg-gray-500">{t('grade')}</button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

const MonthlyReport: React.FC<{ student: Student }> = ({ student }) => {
    const { t, language } = useLocalization();
    const [summary, setSummary] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const { monthlyQuizzes, monthlyStats } = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const monthlyQuizzes = student.quizzes.filter(quiz => {
            const quizDate = new Date(quiz.date);
            return quizDate.getMonth() === currentMonth && quizDate.getFullYear() === currentYear;
        });

        if (monthlyQuizzes.length === 0) {
            return { monthlyQuizzes: [], monthlyStats: null };
        }

        const totalScore = monthlyQuizzes.reduce((acc, q) => acc + q.score, 0);
        const totalMaxScore = monthlyQuizzes.reduce((acc, q) => acc + q.maxScore, 0);
        const avgScore = totalMaxScore > 0 ? ((totalScore / totalMaxScore) * 100).toFixed(1) : '0.0';

        return {
            monthlyQuizzes,
            monthlyStats: {
                count: monthlyQuizzes.length,
                avgScore: avgScore
            }
        };
    }, [student.quizzes]);

    const handleGenerateSummary = async () => {
        if (monthlyQuizzes.length === 0) return;
        setIsGenerating(true);
        setSummary(null);
        try {
            const lang = language === 'ar' ? 'Arabic' : 'English';
            const result = await generateMonthlySummary(monthlyQuizzes, student.name, lang);
            setSummary(result);
        } catch (error) {
            console.error(error);
            setSummary(t('error'));
        } finally {
            setIsGenerating(false);
        }
    };
    
    const currentMonthName = new Date().toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US', { month: 'long' });

    return (
        <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
            <div className="flex items-center gap-3 mb-4">
                <ClipboardDocumentListIcon className="h-6 w-6 text-brand-blue-dark dark:text-brand-yellow"/>
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200">{t('currentMonthReport').replace('{month}', currentMonthName)}</h3>
            </div>

            {monthlyStats ? (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('quizzesThisMonth')}</p>
                            <p className="text-2xl font-bold text-brand-blue-dark dark:text-white">{monthlyStats.count}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('avgScoreThisMonth')}</p>
                            <p className="text-2xl font-bold text-brand-blue-dark dark:text-white">{monthlyStats.avgScore}%</p>
                        </div>
                    </div>
                    
                    {summary && (
                         <div className="mt-4 pt-4 border-t dark:border-gray-700">
                            <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">{t('summaryGenerated')}</h4>
                            <p className="text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-brand-bg-dark p-3 rounded-md whitespace-pre-wrap">{summary}</p>
                        </div>
                    )}

                    {!summary && (
                        <div className="pt-4">
                             <button 
                                onClick={handleGenerateSummary}
                                disabled={isGenerating}
                                className="w-full flex justify-center items-center gap-2 px-4 py-2 bg-brand-yellow text-brand-blue-dark font-bold rounded-lg shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-wait"
                            >
                                {isGenerating ? t('generatingSummary') : t('generateSummary')}
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">{t('noQuizzesThisMonth')}</p>
            )}
        </div>
    );
};


interface StudentDetailProps {
    student: Student;
    onBack: () => void;
    onUpdateStudent: (student: Student) => void;
}

const StudentDetail: React.FC<StudentDetailProps> = ({ student, onBack, onUpdateStudent }) => {
    const { t, language } = useLocalization();
    const { theme } = useTheme();
    const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
    const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const today = new Date().toLocaleDateString();
    const isAttendanceMarkedToday = useMemo(() => 
        student.attendance?.some(a => a.date === today), 
    [student.attendance, today]);

    const handleMarkAttendance = () => {
        if (isAttendanceMarkedToday) return;
        const updatedStudent = {
            ...student,
            attendance: [...(student.attendance || []), { date: today }]
        };
        onUpdateStudent(updatedStudent);
    };

    const handleAddQuiz = async (newQuiz: Quiz) => {
        const studentWithNewQuiz = { ...student, quizzes: [...student.quizzes, newQuiz] };
        onUpdateStudent(studentWithNewQuiz); // Update UI immediately
        
        setIsAnalyzing(true);
        try {
            const allIncorrectQuestions = studentWithNewQuiz.quizzes
                .flatMap(quiz => quiz.questions)
                .filter(q => !q.isCorrect);

            const lang = language === 'ar' ? 'Arabic' : 'English';
            const analysisResult = await analyzeStudentWeaknesses(allIncorrectQuestions, lang);

            const finalUpdatedStudent = { ...studentWithNewQuiz, weaknessAnalysis: analysisResult };
            onUpdateStudent(finalUpdatedStudent); // Update again with analysis
        } catch (error) {
            console.error("Failed to update weakness analysis", error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const { chartData, performanceStats } = useMemo(() => {
        const quizzes = student.quizzes || [];
        const chartData = quizzes.map(quiz => ({
            name: quiz.date,
            score: quiz.maxScore > 0 ? (quiz.score / quiz.maxScore) * 100 : 0,
        }));

        const scores = quizzes.map(q => q.maxScore > 0 ? (q.score / q.maxScore) * 100 : 0);
        const totalScore = scores.reduce((acc, score) => acc + score, 0);
        const avgScore = scores.length > 0 ? (totalScore / scores.length).toFixed(1) : '0.0';
        const bestScore = scores.length > 0 ? Math.max(...scores).toFixed(1) : '0.0';

        return {
            chartData,
            performanceStats: {
                quizzesTaken: quizzes.length,
                averageScore: avgScore,
                bestScore: bestScore,
            }
        };
    }, [student.quizzes]);

    if (selectedQuiz) {
        return <QuizResult quiz={selectedQuiz} studentName={student.name} onBack={() => setSelectedQuiz(null)} />;
    }

    const chartTextColor = theme === 'dark' ? '#9CA3AF' : '#6B7280';

    return (
        <div className="space-y-8">
            {isQuizModalOpen && <AddQuizModal studentName={student.name} onClose={() => setIsQuizModalOpen(false)} onAddQuiz={handleAddQuiz} />}

            <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{student.name}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('gradeLevel')}: {student.grade} &bull; {t('dateOfBirth')}: {student.dob}</p>
                    </div>
                    <button 
                        onClick={handleMarkAttendance} 
                        disabled={isAttendanceMarkedToday}
                        className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300 font-bold rounded-lg shadow-sm transition-opacity disabled:opacity-60 disabled:cursor-not-allowed hover:bg-green-200 dark:hover:bg-green-900 w-full sm:w-auto"
                    >
                        {isAttendanceMarkedToday ? <CheckCircleIcon className="h-5 w-5"/> : <CalendarDaysIcon className="h-5 w-5"/>}
                        <span>{isAttendanceMarkedToday ? t('alreadyMarkedToday') : t('markAttendance')}</span>
                    </button>
                </div>
                 <div className="mt-6 border-t dark:border-gray-700 pt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                        <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('quizzesTaken')}</p>
                        <p className="text-2xl font-bold text-brand-blue-dark dark:text-white">{performanceStats.quizzesTaken}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('averageScore')}</p>
                        <p className="text-2xl font-bold text-brand-blue-dark dark:text-white">{performanceStats.averageScore}%</p>
                    </div>
                     <div>
                        <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('bestScore')}</p>
                        <p className="text-2xl font-bold text-brand-blue-dark dark:text-white">{performanceStats.bestScore}%</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('attendanceHistory')}</p>
                        <p className="text-2xl font-bold text-brand-blue-dark dark:text-white">{student.attendance?.length || 0}</p>
                    </div>
                </div>
            </div>

            <MonthlyReport student={student} />

            <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4">{t('performanceAnalysis')}</h3>
                {isAnalyzing ? (
                     <div className="text-center py-8">
                        <p className="animate-pulse text-brand-blue-dark dark:text-brand-yellow">{t('analysisInProgress')}</p>
                    </div>
                ) : student.weaknessAnalysis && student.weaknessAnalysis.length > 0 ? (
                    <div className="space-y-3">
                        {student.weaknessAnalysis.sort((a,b) => b.count - a.count).map((item, index) => (
                            <details key={index} className="bg-gray-50 dark:bg-brand-bg-dark p-3 rounded-lg border dark:border-gray-700">
                                <summary className="flex justify-between items-center cursor-pointer list-none">
                                    <div className="font-semibold text-gray-800 dark:text-gray-200">{item.topic}</div>
                                    <div className="px-3 py-1 text-sm rounded-full bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300 font-medium">
                                        {t('mistakesCount').replace('{count}', item.count.toString())}
                                    </div>
                                </summary>
                                <div className="mt-4 pt-3 border-t dark:border-gray-700">
                                    <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2">{t('exampleQuestions')}:</h4>
                                    <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-300 list-disc pl-5">
                                        {item.examples.map((ex, i) => <li key={i}><code className="bg-gray-200 dark:bg-gray-900 p-1 rounded text-xs">{ex}</code></li>)}
                                    </ul>
                                </div>
                            </details>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">{t('noWeaknesses')}</p>
                )}
            </div>

            {chartData.length > 0 && (
                <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4">{t('progressChart')}</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#E5E7EB'}/>
                            <XAxis dataKey="name" tick={{ fill: chartTextColor }}/>
                            <YAxis unit="%" domain={[0, 100]} tick={{ fill: chartTextColor }}/>
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
                                    borderColor: theme === 'dark' ? '#374151' : '#E5E7EB'
                                }}
                            />
                            <Legend wrapperStyle={{ color: chartTextColor }}/>
                            <Line type="monotone" dataKey="score" stroke="#0D47A1" strokeWidth={2} activeDot={{ r: 8 }} dot={{ fill: '#0D47A1' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200">{t('quizHistory')}</h3>
                        <button onClick={() => setIsQuizModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-brand-yellow text-brand-blue-dark font-bold rounded-lg shadow-sm hover:opacity-90 transition-opacity">
                            <PlusIcon className="h-5 w-5"/>
                            <span>{t('addQuiz')}</span>
                        </button>
                    </div>
                    {student.quizzes.length > 0 ? (
                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {student.quizzes.slice().reverse().map(quiz => (
                                <div key={quiz.id} className="bg-gray-50 dark:bg-brand-bg-dark p-4 rounded-lg flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-gray-300">{t('quizDate')}: {quiz.date}</p>
                                        <p className="text-brand-blue-dark dark:text-white font-bold text-lg">{t('score')}: {quiz.score}/{quiz.maxScore}</p>
                                    </div>
                                    <button onClick={() => setSelectedQuiz(quiz)} className="px-4 py-2 text-sm bg-brand-blue-dark text-white rounded-md hover:bg-brand-blue-light">{t('viewDetails')}</button>
                                </div>
                            ))}
                        </div>
                    ) : (
                    <EmptyState
                            icon={<DocumentSearchIcon className="h-12 w-12" />}
                            title={t('noQuizzes')}
                            message={t('noQuizzesHelper')}
                    />
                    )}
                </div>
                <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4">{t('attendanceHistory')}</h3>
                    {student.attendance && student.attendance.length > 0 ? (
                         <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                            {student.attendance.slice().reverse().map((record, index) => (
                                <div key={index} className="bg-gray-50 dark:bg-brand-bg-dark p-3 rounded-lg flex items-center gap-3">
                                    <CheckCircleIcon className="h-5 w-5 text-green-500"/>
                                    <p className="font-semibold text-gray-700 dark:text-gray-300">{record.date}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-8">No attendance records yet.</p>
                    )}
                </div>
            </div>

        </div>
    );
};

export default StudentDetail;

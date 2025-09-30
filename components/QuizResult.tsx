import React from 'react';
import type { Quiz } from '../types';
import { useLocalization } from '../hooks/useLocalization';
import { CheckCircleIcon, XCircleIcon, ArrowLeftIcon, ArrowRightIcon } from './icons';

interface QuizResultProps {
    quiz: Quiz;
    studentName: string;
    onBack: () => void;
}

const QuizResult: React.FC<QuizResultProps> = ({ quiz, studentName, onBack }) => {
    const { t, direction } = useLocalization();

    return (
        <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm space-y-6">
            <button onClick={onBack} className="flex items-center gap-2 text-brand-blue-dark dark:text-brand-yellow hover:underline font-semibold">
                {direction === 'rtl' ? <ArrowRightIcon className="h-5 w-5"/> : <ArrowLeftIcon className="h-5 w-5"/>}
                <span>{t('back')}</span>
            </button>

            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{t('quizDetails')}</h2>
                <p className="text-gray-600 dark:text-gray-400">{studentName} - {quiz.date}</p>
            </div>

            <div className="bg-brand-bg-light dark:bg-brand-bg-dark p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-brand-blue-dark dark:text-white">{t('score')}: {quiz.score}/{quiz.maxScore}</h3>
                    <p className={`px-4 py-1 rounded-full text-white font-bold text-sm ${quiz.score / quiz.maxScore >= 0.5 ? 'bg-green-500' : 'bg-red-500'}`}>
                        {quiz.maxScore > 0 ? ((quiz.score / quiz.maxScore) * 100).toFixed(0) : 0}%
                    </p>
                </div>
                <div className="mt-4">
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300">{t('overallFeedback')}</h4>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{quiz.feedback}</p>
                </div>
                 {quiz.quizImageBase64 && (
                    <div className="mt-4">
                        <h4 className="font-semibold text-gray-700 dark:text-gray-300">Quiz Image</h4>
                        <img src={`data:image/png;base64,${quiz.quizImageBase64}`} alt="Quiz" className="mt-2 rounded-lg border dark:border-gray-600 max-h-80" />
                    </div>
                )}
            </div>

            <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200">{t('questions')}</h3>
                {quiz.questions.map((q, index) => (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                             <p className="font-bold text-gray-800 dark:text-gray-200 flex-1">{index + 1}. {q.questionText}</p>
                             {q.isCorrect ? (
                                <span className="flex items-center gap-1 text-green-600 font-semibold text-sm">
                                    <CheckCircleIcon className="h-5 w-5" /> {t('correct')}
                                </span>
                            ) : (
                                <span className="flex items-center gap-1 text-red-600 font-semibold text-sm">
                                    <XCircleIcon className="h-5 w-5" /> {t('incorrect')}
                                </span>
                            )}
                        </div>
                        <div className="mt-3 text-sm space-y-2 pl-4 border-l-2 border-gray-200 dark:border-gray-600">
                            <p><span className="font-semibold text-gray-500 dark:text-gray-400">{t('studentAnswer')}:</span> <span className={`${q.isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{q.studentAnswer}</span></p>
                            <p><span className="font-semibold text-gray-500 dark:text-gray-400">{t('correctAnswer')}:</span> <span className="text-blue-700 dark:text-blue-400">{q.correctAnswer}</span></p>
                            <div className="pt-2">
                                <p className="font-semibold text-gray-500 dark:text-gray-400">{t('explanation')}:</p>
                                <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{q.explanation}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default QuizResult;
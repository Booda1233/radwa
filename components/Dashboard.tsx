
import React, { useState, useMemo } from 'react';
import { useLocalization } from '../hooks/useLocalization';
import type { Student } from '../types';
import { PlusIcon, TrashIcon, UserGroupIcon, TrophyIcon } from './icons';
import ConfirmationModal from './ConfirmationModal';
import EmptyState from './EmptyState';

interface DashboardProps {
    students: Student[];
    onSelectStudent: (student: Student) => void;
    onAddStudent: (studentData: Omit<Student, 'id' | 'quizzes'>) => void;
    onDeleteStudent: (studentId: string) => void;
}

const AddStudentModal: React.FC<{ onClose: () => void; onAddStudent: (data: any) => void; }> = ({ onClose, onAddStudent }) => {
    const { t } = useLocalization();
    const [formData, setFormData] = useState({ name: '', grade: '', dob: '', notes: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.name && formData.grade && formData.dob) {
            onAddStudent(formData);
            onClose();
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-brand-surface-dark rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4 text-brand-blue-dark dark:text-white">{t('addStudent')}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('studentName')}</label>
                        <input type="text" name="name" id="name" required value={formData.name} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 shadow-sm focus:border-brand-blue-light focus:ring-brand-blue-light sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="grade" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('gradeLevel')}</label>
                        <input type="text" name="grade" id="grade" required value={formData.grade} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 shadow-sm focus:border-brand-blue-light focus:ring-brand-blue-light sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="dob" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('dateOfBirth')}</label>
                        <input type="date" name="dob" id="dob" required value={formData.dob} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 shadow-sm focus:border-brand-blue-light focus:ring-brand-blue-light sm:text-sm" />
                    </div>
                     <div>
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('notes')}</label>
                        <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={3} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 shadow-sm focus:border-brand-blue-light focus:ring-brand-blue-light sm:text-sm"></textarea>
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">{t('cancel')}</button>
                        <button type="submit" className="px-4 py-2 bg-brand-blue-dark text-white rounded-md hover:bg-brand-blue-light">{t('add')}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ students, onSelectStudent, onAddStudent, onDeleteStudent }) => {
    const { t } = useLocalization();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

    const filteredStudents = useMemo(() => 
        students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())),
        [students, searchTerm]
    );

    const { averageScore, topPerformers } = useMemo(() => {
        let totalScore = 0;
        let totalMaxScore = 0;
        const studentScores: { student: Student, avgScore: number }[] = [];

        students.forEach(student => {
            let studentTotalScore = 0;
            let studentMaxScore = 0;
            student.quizzes.forEach(quiz => {
                totalScore += quiz.score;
                totalMaxScore += quiz.maxScore;
                studentTotalScore += quiz.score;
                studentMaxScore += quiz.maxScore;
            });
            if (studentMaxScore > 0) {
                studentScores.push({
                    student,
                    avgScore: (studentTotalScore / studentMaxScore) * 100,
                });
            }
        });
        
        const average = totalMaxScore > 0 ? ((totalScore / totalMaxScore) * 100).toFixed(1) : '0.0';
        const sortedPerformers = studentScores.sort((a, b) => b.avgScore - a.avgScore);

        return { 
            averageScore: average,
            topPerformers: sortedPerformers.slice(0, 3)
        };
    }, [students]);
    
    const handleDeleteConfirm = () => {
        if (studentToDelete) {
            onDeleteStudent(studentToDelete.id);
            setStudentToDelete(null);
        }
    };

    return (
        <div className="space-y-8">
            {isAddModalOpen && <AddStudentModal onClose={() => setIsAddModalOpen(false)} onAddStudent={onAddStudent} />}
            <ConfirmationModal
                isOpen={!!studentToDelete}
                title={t('deleteConfirmationTitle')}
                message={t('deleteConfirmationMessage').replace('{studentName}', studentToDelete?.name || '')}
                onConfirm={handleDeleteConfirm}
                onCancel={() => setStudentToDelete(null)}
            />

            {/* Stats Section */}
            <div>
                <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200 mb-4">{t('overallStats')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('totalStudents')}</p>
                        <p className="text-3xl font-bold text-brand-blue-dark dark:text-white">{students.length}</p>
                    </div>
                    <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                         <p className="text-sm text-gray-500 dark:text-brand-text-dark-secondary">{t('avgScore')}</p>
                        <p className="text-3xl font-bold text-brand-blue-dark dark:text-white">{averageScore}%</p>
                    </div>
                </div>
            </div>

            {/* Top Performers Section */}
            <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <TrophyIcon className="h-6 w-6 text-brand-yellow"/>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200">{t('topPerformers')}</h3>
                </div>
                {topPerformers.length > 0 ? (
                    <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {topPerformers.map((p, index) => (
                            <li key={p.student.id} 
                                onClick={() => onSelectStudent(p.student)}
                                className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 ${
                                    index === 0 ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20' :
                                    index === 1 ? 'border-gray-300 bg-gray-50 dark:bg-gray-700/20' :
                                    'border-orange-400 bg-orange-50 dark:bg-orange-900/20'
                                }`}>
                                <div className="flex items-center gap-4">
                                    <span className={`font-bold text-2xl w-8 text-center ${
                                        index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-500 dark:text-gray-300' : 'text-orange-500'
                                    }`}>{index + 1}</span>
                                    <div className="flex-1">
                                        <p className="font-bold text-lg text-brand-blue-dark dark:text-white">{p.student.name}</p>
                                        <p className="font-semibold text-gray-600 dark:text-gray-300">{p.avgScore.toFixed(1)}%</p>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">{t('noQuizzesForRanking')}</p>
                )}
            </div>

            {/* Student List Section */}
            <div className="bg-white dark:bg-brand-surface-dark p-6 rounded-lg shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
                    <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200">{t('studentList')}</h2>
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <input 
                            type="text"
                            placeholder={t('search')}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full sm:w-64 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-brand-blue-light focus:border-brand-blue-light bg-transparent dark:text-white dark:placeholder-gray-400"
                        />
                        <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-brand-yellow text-brand-blue-dark font-bold rounded-lg shadow-sm hover:opacity-90 transition-opacity">
                            <PlusIcon className="h-5 w-5"/>
                            <span className="hidden sm:inline">{t('addStudent')}</span>
                        </button>
                    </div>
                </div>

                <div className="mt-6">
                    {filteredStudents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredStudents.map(student => (
                                <div key={student.id} className="bg-brand-bg-light dark:bg-brand-bg-dark p-4 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center group">
                                    <div className="cursor-pointer flex-grow" onClick={() => onSelectStudent(student)}>
                                        <h3 className="font-bold text-lg text-brand-blue-dark dark:text-white group-hover:text-brand-blue-light dark:group-hover:text-brand-yellow transition-colors">{student.name}</h3>
                                        <p className="text-sm text-gray-600 dark:text-brand-text-dark-secondary">{t('gradeLevel')}: {student.grade}</p>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setStudentToDelete(student);
                                        }}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full transition-colors"
                                        aria-label={`Delete ${student.name}`}
                                    >
                                        <TrashIcon className="h-5 w-5"/>
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState 
                            icon={<UserGroupIcon className="h-12 w-12" />}
                            title={t('noStudents')}
                            message={t('noStudentsHelper')}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

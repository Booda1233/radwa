import React, { useState, useEffect, useMemo } from 'react';
import { LocalizationProvider, useLocalization } from './hooks/useLocalization';
import { ThemeProvider } from './hooks/useTheme';
import LoadingScreen from './components/LoadingScreen';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import StudentDetail from './components/StudentDetail';
import Chat from './components/Chat';
import { useStudents } from './hooks/useStudents';
import type { Student } from './types';

type View = 'dashboard' | 'student-detail' | 'chat';

const AppContent: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const { direction } = useLocalization();
    const { students, addStudent, updateStudent, deleteStudent } = useStudents();
    
    const [currentView, setCurrentView] = useState<View>('dashboard');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

    useEffect(() => {
        // Simulate app loading
        const timer = setTimeout(() => setIsLoading(false), 2500);
        return () => clearTimeout(timer);
    }, []);
    
    useEffect(() => {
        document.documentElement.dir = direction;
        document.documentElement.lang = direction === 'rtl' ? 'ar' : 'en';
    }, [direction]);

    const handleSelectStudent = (student: Student) => {
        setSelectedStudent(student);
        setCurrentView('student-detail');
    };

    const handleBackToDashboard = () => {
        setSelectedStudent(null);
        setCurrentView('dashboard');
    };

    const handleUpdateStudent = (updatedStudent: Student) => {
        updateStudent(updatedStudent);
        setSelectedStudent(updatedStudent);
    };

    if (isLoading) {
        return <LoadingScreen />;
    }

    const renderView = () => {
        switch (currentView) {
            case 'student-detail':
                return selectedStudent && (
                    <StudentDetail 
                        student={selectedStudent} 
                        onBack={handleBackToDashboard} 
                        onUpdateStudent={handleUpdateStudent}
                    />
                );
            case 'chat':
                return <Chat />;
            case 'dashboard':
            default:
                return (
                    <Dashboard 
                        students={students} 
                        onSelectStudent={handleSelectStudent}
                        onAddStudent={addStudent}
                        onDeleteStudent={deleteStudent}
                    />
                );
        }
    };

    return (
        <div className={`${direction === 'rtl' ? 'font-cairo' : 'font-inter'} bg-brand-bg-light dark:bg-brand-bg-dark min-h-screen text-gray-800 dark:text-brand-text-dark transition-colors duration-300`}>
            <Header currentView={currentView} setCurrentView={setCurrentView} onBack={handleBackToDashboard} />
            <main className="p-4 sm:p-6 lg:p-8">
                {renderView()}
            </main>
        </div>
    );
};

const App: React.FC = () => {
    return (
        <LocalizationProvider>
            <ThemeProvider>
                <AppContent />
            </ThemeProvider>
        </LocalizationProvider>
    );
};

export default App;
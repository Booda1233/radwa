
import { useState, useEffect, useCallback } from 'react';
import type { Student } from '../types';

const STORAGE_KEY = 'radwaAhmedApp_students';

export const useStudents = () => {
    const [students, setStudents] = useState<Student[]>([]);

    useEffect(() => {
        try {
            const storedStudents = localStorage.getItem(STORAGE_KEY);
            if (storedStudents) {
                const parsedStudents: Student[] = JSON.parse(storedStudents);
                // Ensure new fields exist for backward compatibility
                const migratedStudents = parsedStudents.map(student => ({
                    ...student,
                    quizzes: student.quizzes || [],
                    attendance: student.attendance || [],
                    weaknessAnalysis: student.weaknessAnalysis || [],
                }));
                setStudents(migratedStudents);
            }
        } catch (error) {
            console.error("Failed to load students from localStorage", error);
        }
    }, []);

    const saveStudents = useCallback((updatedStudents: Student[]) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStudents));
            setStudents(updatedStudents);
        } catch (error) {
            console.error("Failed to save students to localStorage", error);
        }
    }, []);

    const addStudent = (studentData: Omit<Student, 'id' | 'quizzes' | 'attendance' | 'weaknessAnalysis'>) => {
        const newStudent: Student = {
            ...studentData,
            id: new Date().toISOString(),
            quizzes: [],
            attendance: [],
            weaknessAnalysis: [],
        };
        saveStudents([...students, newStudent]);
    };

    const updateStudent = (updatedStudent: Student) => {
        const updatedStudents = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
        saveStudents(updatedStudents);
    };

    const deleteStudent = (studentId: string) => {
        const updatedStudents = students.filter(s => s.id !== studentId);
        saveStudents(updatedStudents);
    };

    return { students, addStudent, updateStudent, deleteStudent, setStudents };
};
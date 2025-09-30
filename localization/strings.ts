
import type { Translations } from '../types';

export const en: Translations = {
    // General
    'appName': 'Radwa Ahmed',
    'appSubtitle': 'The Smart Math Tutor',
    'dashboard': 'Dashboard',
    'students': 'Students',
    'aiChat': 'AI Chat',
    'settings': 'Settings',
    'add': 'Add',
    'save': 'Save',
    'cancel': 'Cancel',
    'delete': 'Delete',
    'back': 'Back',
    'search': 'Search...',
    'loading': 'Loading...',
    'error': 'An error occurred. Please try again.',
    'grade': 'Grade',
    
    // Dashboard
    'studentList': 'Student List',
    'addStudent': 'Add New Student',
    'noStudents': 'No students found.',
    'noStudentsHelper': 'Click the "Add New Student" button to get started!',
    'totalStudents': 'Total Students',
    'avgScore': 'Average Score',
    'overallStats': 'Overall Statistics',
    'topPerformers': 'Top Performers',
    'noQuizzesForRanking': 'No students have taken quizzes yet to be ranked.',


    // Student Form
    'studentName': 'Student Name',
    'gradeLevel': 'Grade Level',
    'dateOfBirth': 'Date of Birth',
    'notes': 'Notes (Optional)',

    // Student Detail
    'studentProfile': 'Student Profile',
    'quizzes': 'Quizzes',
    'addQuiz': 'Add New Quiz',
    'noQuizzes': 'No quizzes taken yet.',
    'noQuizzesHelper': 'Click the "Add New Quiz" button to record a quiz!',
    'progressChart': 'Progress Over Time',
    'quizHistory': 'Quiz History',
    'viewDetails': 'View Details',
    'score': 'Score',
    'markAttendance': "Mark Today's Attendance",
    'attendanceHistory': "Attendance History",
    'alreadyMarkedToday': "Marked for Today",
    'performanceAnalysis': "Performance Analysis",
    'areasForImprovement': "Areas for Improvement",
    'mistakesCount': "{count} mistakes",
    'exampleQuestions': "Example Questions",
    'noWeaknesses': "No specific areas for improvement have been identified yet. Keep up the great work!",
    'analysisInProgress': "Analyzing performance...",
    'quizzesTaken': 'Quizzes Taken',
    'bestScore': 'Best Score',
    'averageScore': 'Average Score',
    'monthlyReport': 'Monthly Report',
    'currentMonthReport': 'Report for {month}',
    'quizzesThisMonth': 'Quizzes This Month',
    'avgScoreThisMonth': 'Monthly Average',
    'generateSummary': 'Generate AI Summary',
    'generatingSummary': 'Generating summary...',
    'summaryGenerated': 'AI Summary',
    'noQuizzesThisMonth': 'No quizzes have been taken this month.',


    // Quiz
    'quizDetails': 'Quiz Details',
    'quizDate': 'Quiz Date',
    'overallFeedback': 'Overall Feedback',
    'questions': 'Questions',
    'question': 'Question',
    'studentAnswer': 'Student\'s Answer',
    'correctAnswer': 'Correct Answer',
    'explanation': 'Explanation',
    'status': 'Status',
    'correct': 'Correct',
    'incorrect': 'Incorrect',

    // Add Quiz Modal
    'createNewQuiz': 'Create New Quiz',
    'enterQuizText': 'Enter quiz text',
    'uploadQuizImage': 'Upload quiz image',
    'quizTextPlaceholder': 'Enter one question and its answer per line, like this:\n2 + 2 = 4\n5 * 3 = 15',
    'selectImage': 'Select Image',
    'gradingInProgress': 'Grading in progress, please wait...',

    // Chat
    'emptyChat': 'AI Math Tutor',
    'emptyChatHelper': 'Ask a question or upload an image to begin.',
    'askMathQuestion': 'Ask a math question...',

    // Accessibility & Actions
    'deleteConfirmationTitle': 'Confirm Deletion',
    'deleteConfirmationMessage': 'Are you sure you want to delete {studentName}? This action cannot be undone.',
    'confirmDelete': 'Delete',
};

export const ar: Translations = {
    // General
    'appName': 'رضوى أحمد',
    'appSubtitle': 'معلم الرياضيات الذكي',
    'dashboard': 'لوحة التحكم',
    'students': 'الطلاب',
    'aiChat': 'محادثة الذكاء الاصطناعي',
    'settings': 'الإعدادات',
    'add': 'إضافة',
    'save': 'حفظ',
    'cancel': 'إلغاء',
    'delete': 'حذف',
    'back': 'رجوع',
    'search': 'بحث...',
    'loading': 'جاري التحميل...',
    'error': 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    'grade': 'تصحيح',

    // Dashboard
    'studentList': 'قائمة الطلاب',
    'addStudent': 'إضافة طالب جديد',
    'noStudents': 'لا يوجد طلاب.',
    'noStudentsHelper': 'انقر على زر "إضافة طالب جديد" للبدء!',
    'totalStudents': 'إجمالي الطلاب',
    'avgScore': 'متوسط الدرجات',
    'overallStats': 'إحصائيات عامة',
    'topPerformers': 'الطلاب المتفوقون',
    'noQuizzesForRanking': 'لا يوجد طلاب أجروا اختبارات ليتم ترتيبهم.',
    
    // Student Form
    'studentName': 'اسم الطالب',
    'gradeLevel': 'الصف الدراسي',
    'dateOfBirth': 'تاريخ الميلاد',
    'notes': 'ملاحظات (اختياري)',

    // Student Detail
    'studentProfile': 'ملف الطالب',
    'quizzes': 'الاختبارات',
    'addQuiz': 'إضافة اختبار جديد',
    'noQuizzes': 'لم يتم إجراء أي اختبارات بعد.',
    'noQuizzesHelper': 'انقر على زر "إضافة اختبار جديد" لتسجيل اختبار!',
    'progressChart': 'مخطط التقدم',
    'quizHistory': 'سجل الاختبارات',
    'viewDetails': 'عرض التفاصيل',
    'score': 'الدرجة',
    'markAttendance': 'تسجيل حضور اليوم',
    'attendanceHistory': 'سجل الحضور',
    'alreadyMarkedToday': 'تم تسجيل الحضور',
    'performanceAnalysis': 'تحليل الأداء',
    'areasForImprovement': 'نقاط الضعف',
    'mistakesCount': '{count} أخطاء',
    'exampleQuestions': 'أسئلة كمثال',
    'noWeaknesses': 'لم يتم تحديد نقاط ضعف معينة بعد. استمر في العمل الجيد!',
    'analysisInProgress': 'جاري تحليل الأداء...',
    'quizzesTaken': 'عدد الاختبارات',
    'bestScore': 'أفضل درجة',
    'averageScore': 'متوسط الدرجات',
    'monthlyReport': 'التقرير الشهري',
    'currentMonthReport': 'تقرير شهر {month}',
    'quizzesThisMonth': 'اختبارات هذا الشهر',
    'avgScoreThisMonth': 'متوسط الشهر',
    'generateSummary': 'إنشاء ملخص بالذكاء الاصطناعي',
    'generatingSummary': 'جاري إنشاء الملخص...',
    'summaryGenerated': 'ملخص الذكاء الاصطناعي',
    'noQuizzesThisMonth': 'لم يتم إجراء أي اختبارات هذا الشهر.',

    // Quiz
    'quizDetails': 'تفاصيل الاختبار',
    'quizDate': 'تاريخ الاختبار',
    'overallFeedback': 'ملاحظات عامة',
    'questions': 'الأسئلة',
    'question': 'السؤال',
    'studentAnswer': 'إجابة الطالب',
    'correctAnswer': 'الإجابة الصحيحة',
    'explanation': 'الشرح',
    'status': 'الحالة',
    'correct': 'صحيح',
    'incorrect': 'خاطئ',

    // Add Quiz Modal
    'createNewQuiz': 'إنشاء اختبار جديد',
    'enterQuizText': 'إدخال نص الاختبار',
    'uploadQuizImage': 'رفع صورة الاختبار',
    'quizTextPlaceholder': 'أدخل سؤالاً وإجابته في كل سطر، بهذا الشكل:\n2 + 2 = 4\n5 * 3 = 15',
    'selectImage': 'اختر صورة',
    'gradingInProgress': 'جاري التصحيح، يرجى الانتظار...',

    // Chat
    'emptyChat': 'مدرس الرياضيات الذكي',
    'emptyChatHelper': 'اطرح سؤالاً أو ارفع صورة للبدء.',
    'askMathQuestion': 'اسأل سؤالاً في الرياضيات...',
    
    // Accessibility & Actions
    'deleteConfirmationTitle': 'تأكيد الحذف',
    'deleteConfirmationMessage': 'هل أنت متأكد من رغبتك في حذف {studentName}؟ لا يمكن التراجع عن هذا الإجراء.',
    'confirmDelete': 'حذف',
};

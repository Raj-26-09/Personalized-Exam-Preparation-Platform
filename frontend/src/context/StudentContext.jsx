import React, { createContext, useContext, useState } from 'react';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const [student, setStudentState] = useState(() => {
    try {
      const saved = localStorage.getItem('examprep-student');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [selectedExam, setSelectedExamState] = useState(() => {
    try {
      const saved = localStorage.getItem('examprep-exam');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [onboardingData, setOnboardingData] = useState(() => {
    try {
      const saved = localStorage.getItem('examprep-onboarding');
      return saved ? JSON.parse(saved) : {
        studentInfo: { fullName: '', college: '', degree: '', graduationYear: '' },
        selectedSubjects: [],
        selectedTopics: []
      };
    } catch (e) {
      return {
        studentInfo: { fullName: '', college: '', degree: '', graduationYear: '' },
        selectedSubjects: [],
        selectedTopics: []
      };
    }
  });

  const [assessmentResponses, setAssessmentResponsesState] = useState(() => {
    try {
      const saved = localStorage.getItem('examprep-assessment');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const setAssessmentResponses = (val) => {
    setAssessmentResponsesState(prev => {
      const updated = typeof val === 'function' ? val(prev) : val;
      localStorage.setItem('examprep-assessment', JSON.stringify(updated));
      return updated;
    });
  };
  const setStudent = (val) => {
    setStudentState(val);
    if (val) localStorage.setItem('examprep-student', JSON.stringify(val));
    else localStorage.removeItem('examprep-student');
  };

  const setSelectedExam = (val) => {
    setSelectedExamState(val);
    if (val) localStorage.setItem('examprep-exam', JSON.stringify(val));
    else localStorage.removeItem('examprep-exam');
  };

  const setOnboardingDataWithSave = (val) => {
    setOnboardingData(prev => {
      const updated = typeof val === 'function' ? val(prev) : val;
      localStorage.setItem('examprep-onboarding', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <StudentContext.Provider value={{ 
      student, setStudent, 
      selectedExam, setSelectedExam,
      onboardingData, setOnboardingData: setOnboardingDataWithSave,
      assessmentResponses, setAssessmentResponses
    }}>
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent() {
  return useContext(StudentContext);
}

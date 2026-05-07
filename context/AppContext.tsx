import React, { createContext, useContext, useState } from 'react';
import { QuizAnswers, Supplement } from '../constants/supplements';

interface AppState {
  quizAnswers: QuizAnswers | null;
  protocol: Supplement[] | null;
  streak: number;
  checkedToday: string[];
  setQuizAnswers: (answers: QuizAnswers) => void;
  setProtocol: (protocol: Supplement[]) => void;
  toggleCheck: (id: string) => void;
  incrementStreak: () => void;
}

const AppContext = createContext<AppState>({} as AppState);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswers | null>(null);
  const [protocol, setProtocol] = useState<Supplement[] | null>(null);
  const [streak, setStreak] = useState(7);
  const [checkedToday, setCheckedToday] = useState<string[]>([]);

  const toggleCheck = (id: string) => {
    setCheckedToday((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const incrementStreak = () => setStreak((s) => s + 1);

  return (
    <AppContext.Provider
      value={{
        quizAnswers,
        protocol,
        streak,
        checkedToday,
        setQuizAnswers,
        setProtocol,
        toggleCheck,
        incrementStreak,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useAppStore = () => useContext(AppContext);

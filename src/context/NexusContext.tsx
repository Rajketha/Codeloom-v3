"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface NexusState {
  completedTopics: string[]; // Topic IDs or unique keys
  xp: number;
  streak: number;
  lastActive: string | null;
  theme: "dark" | "light";
  language: string;
}

interface NexusContextType extends NexusState {
  completeTopic: (topicId: string) => void;
  addXP: (amount: number) => void;
  toggleTheme: () => void;
  setLanguage: (lang: string) => void;
}

const DEFAULT_STATE: NexusState = {
  completedTopics: [],
  xp: 0,
  streak: 0,
  lastActive: null,
  theme: "dark",
  language: "en"
};

const NexusContext = createContext<NexusContextType | undefined>(undefined);

export const NexusProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<NexusState>(DEFAULT_STATE);

  // Load from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("codeloom_nexus_v3");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState((prev) => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error("Nexus Hub: Hydration failure", e);
      }
    }
  }, []);

  // Save to LocalStorage on change
  useEffect(() => {
    localStorage.setItem("codeloom_nexus_v3", JSON.stringify(state));
  }, [state]);

  const completeTopic = (topicId: string) => {
    if (state.completedTopics.includes(topicId)) return;
    
    setState((prev) => {
      const isNewDay = prev.lastActive !== new Date().toLocaleDateString();
      return {
        ...prev,
        completedTopics: [...prev.completedTopics, topicId],
        xp: prev.xp + 50,
        streak: isNewDay ? prev.streak + 1 : prev.streak,
        lastActive: new Date().toLocaleDateString()
      };
    });
  };

  const addXP = (amount: number) => {
    setState((prev) => ({ ...prev, xp: prev.xp + amount }));
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }));
  };

  const setLanguage = (lang: string) => {
    setState((prev) => ({ ...prev, language: lang }));
  };

  return (
    <NexusContext.Provider value={{ ...state, completeTopic, addXP, toggleTheme, setLanguage }}>
      <div className={state.theme}>
        {children}
      </div>
    </NexusContext.Provider>
  );
};

export const useNexus = () => {
  const context = useContext(NexusContext);
  if (!context) throw new Error("useNexus must be used within a NexusProvider");
  return context;
};

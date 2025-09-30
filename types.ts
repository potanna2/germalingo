
export interface Word {
  id: number;
  german: string;
  polish: string;
  sentence: string;
  imageUrl?: string;
  srsLevel: number;
  lastReviewed: Date | null;
  nextReview: Date;
}

export interface VocabularyList {
  id: string;
  name: string;
  words: number[]; // array of word ids
}

export interface ProgressData {
  masteredWords: number;
  dailyGoal: number;
  streak: number;
  consistency: { day: string; words: number }[];
}

export enum Tab {
  Learn = 'learn',
  Review = 'review',
  Progress = 'progress',
  Profile = 'profile',
}

export interface PronunciationFeedback {
    score: number;
    feedback: string;
}

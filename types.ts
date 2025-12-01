
export interface Question {
  id: string;
  text: string;
  type?: 'textarea' | 'file' | 'color';
  accept?: string;
  subSection?: string;
}

export interface Section {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export type BrandBookData = Section[];

export interface ColorEntry {
  hex: string;
  meaning: string;
}

export interface FileDetail {
  name: string;
  dataUrl: string;
}

export type AnswerValue = string | FileDetail | FileDetail[] | ColorEntry[];

export interface Answers {
  [sectionId: string]: {
    [questionId: string]: AnswerValue;
  };
}

export type AppState = 'FORM' | 'GENERATING' | 'RESULT';

export type Language = 'fr' | 'en' | 'ar';

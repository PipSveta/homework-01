export interface SurveySummary {
  id: string;
  publicId: string;
  question: string;
  createdAt: string;
  totalVotes: number;
  hasVoted?: boolean;
  votedAt?: string | null;
}

export interface SurveyOption {
  id: string;
  text: string;
}

export interface PublicSurvey {
  id: string;
  publicId: string;
  question: string;
  options: SurveyOption[];
}

export interface AdminSurveyOption extends SurveyOption {
  votes?: number;
}

export interface AdminSurvey extends PublicSurvey {
  createdByUserId: string;
  createdAt: string;
  totalVotes: number;
  options: AdminSurveyOption[];
}

export interface SurveyResultOption {
  optionId: string;
  text: string;
  votesCount: number;
  percentage: number;
}

export interface SurveyResults {
  surveyId: string;
  publicId: string;
  question: string;
  totalVotes: number;
  options: SurveyResultOption[];
}

export interface CreateSurveyRequest {
  question: string;
  options: string[];
}

export interface UpdateSurveyRequest {
  question: string;
  options: Array<{ id?: string; text: string }>;
}

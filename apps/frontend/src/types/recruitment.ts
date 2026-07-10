export type JobStatus = "draft" | "published" | "closed" | "archived";
export type JobType = "full-time" | "part-time" | "contract" | "internship" | "temporary";
export type ExperienceLevel = "entry" | "mid" | "senior" | "lead" | "executive";
export type CandidateStatus = "new" | "screening" | "interviewing" | "offered" | "hired" | "rejected" | "withdrawn";
export type CandidateSource = "linkedin" | "indeed" | "referral" | "website" | "agency" | "other";

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: JobType;
  experienceLevel: ExperienceLevel;
  description: string;
  requirements: string[];
  responsibilities: string[];
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  status: JobStatus;
  skills: string[];
  benefits: string[];
  candidatesCount: number;
  interviewsCount: number;
  offersCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  closedAt?: string;
}

export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  source: CandidateSource;
  status: CandidateStatus;
  resume?: string;
  notes?: string;
  tags: string[];
  appliedJobId?: string;
  appliedJobTitle?: string;
  ratings?: {
    skillMatch: number;
    experience: number;
    culture: number;
    overall: number;
  };
  interviews?: Interview[];
  offers?: Offer[];
  createdAt: string;
  updatedAt: string;
}

export interface Interview {
  id: string;
  candidateId: string;
  jobId: string;
  type: "phone" | "video" | "in-person" | "technical" | "panel" | "final";
  date: string;
  time: string;
  duration: number;
  interviewers: { id: string; name: string; avatar?: string }[];
  location?: string;
  notes?: string;
  feedback?: InterviewFeedback[];
  status: "scheduled" | "completed" | "cancelled" | "rescheduled";
  createdAt: string;
}

export interface InterviewFeedback {
  id: string;
  interviewerId: string;
  interviewerName: string;
  rating: number;
  strengths: string[];
  weaknesses: string[];
  notes: string;
  recommendation: "strong_no" | "no" | "maybe" | "yes" | "strong_yes";
  submittedAt: string;
}

export interface Offer {
  id: string;
  candidateId: string;
  jobId: string;
  baseSalary: number;
  bonus?: number;
  equity?: string;
  startDate: string;
  status: "draft" | "sent" | "negotiating" | "accepted" | "declined" | "withdrawn";
  expiresAt: string;
  signedAt?: string;
  notes?: string;
  createdAt: string;
}

export interface RecruitmentMetrics {
  totalJobs: number;
  activeJobs: number;
  totalCandidates: number;
  newCandidates: number;
  interviewsScheduled: number;
  offersExtended: number;
  acceptanceRate: number;
  timeToHire: number;
  sourceBreakdown: { source: string; count: number }[];
  pipelineStats: { stage: string; count: number }[];
}

import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  companyName: z.string().min(2, "Company name is required"),
  role: z.enum(["admin", "hr_manager", "recruiter", "manager", "employee"]).default("hr_manager"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email(),
  phone: z.string().optional(),
  avatar: z.string().optional(),
  timezone: z.string().optional(),
  language: z.string().optional(),
});

export const jobSchema = z.object({
  title: z.string().min(2, "Job title is required"),
  department: z.string().min(1, "Department is required"),
  location: z.string().min(1, "Location is required"),
  type: z.enum(["full-time", "part-time", "contract", "internship", "temporary"]),
  experienceLevel: z.enum(["entry", "mid", "senior", "lead", "executive"]),
  description: z.string().min(50, "Description must be at least 50 characters"),
  requirements: z.array(z.string()).min(1, "At least one requirement is needed"),
  responsibilities: z.array(z.string()).min(1, "At least one responsibility is needed"),
  salaryMin: z.number().positive().optional(),
  salaryMax: z.number().positive().optional(),
  currency: z.string().default("USD"),
  status: z.enum(["draft", "published", "closed", "archived"]).default("draft"),
  skills: z.array(z.string()).optional(),
  benefits: z.array(z.string()).optional(),
});

export const candidateSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email(),
  phone: z.string().optional(),
  position: z.string().optional(),
  source: z.enum(["linkedin", "indeed", "referral", "website", "agency", "other"]).optional(),
  status: z.enum(["new", "screening", "interviewing", "offered", "hired", "rejected", "withdrawn"]).default("new"),
  resume: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const employeeSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email(),
  phone: z.string().optional(),
  department: z.string().min(1, "Department is required"),
  position: z.string().min(1, "Position is required"),
  manager: z.string().optional(),
  employmentType: z.enum(["full-time", "part-time", "contract", "internship"]),
  status: z.enum(["active", "inactive", "onboarding", "terminated"]).default("active"),
  startDate: z.string(),
  salary: z.number().positive().optional(),
  location: z.string().optional(),
  emergencyContact: z.object({
    name: z.string(),
    relationship: z.string(),
    phone: z.string(),
  }).optional(),
});

export const leaveRequestSchema = z.object({
  type: z.enum(["annual", "sick", "personal", "maternity", "paternity", "bereavement", "other"]),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(10, "Please provide a reason"),
  halfDay: z.boolean().default(false),
});

export const performanceReviewSchema = z.object({
  employeeId: z.string(),
  reviewerId: z.string(),
  period: z.string(),
  rating: z.number().min(1).max(5),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  goals: z.array(z.object({
    title: z.string(),
    description: z.string(),
    deadline: z.string().optional(),
  })),
  overallFeedback: z.string().min(20),
});

export const interviewSchema = z.object({
  candidateId: z.string(),
  jobId: z.string(),
  type: z.enum(["phone", "video", "in-person", "technical", "panel", "final"]),
  date: z.string(),
  time: z.string(),
  duration: z.number().default(60),
  interviewers: z.array(z.string()).min(1, "At least one interviewer required"),
  location: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["scheduled", "completed", "cancelled", "rescheduled"]).default("scheduled"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type JobFormValues = z.infer<typeof jobSchema>;
export type CandidateFormValues = z.infer<typeof candidateSchema>;
export type EmployeeFormValues = z.infer<typeof employeeSchema>;
export type LeaveRequestFormValues = z.infer<typeof leaveRequestSchema>;
export type PerformanceReviewFormValues = z.infer<typeof performanceReviewSchema>;
export type InterviewFormValues = z.infer<typeof interviewSchema>;

export type EmploymentType = "full-time" | "part-time" | "contract" | "internship";
export type EmployeeStatus = "active" | "inactive" | "onboarding" | "terminated";
export type LeaveType = "annual" | "sick" | "personal" | "maternity" | "paternity" | "bereavement" | "other";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";
export type AttendanceStatus = "present" | "absent" | "late" | "half-day" | "wfh" | "on-leave";

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  department: string;
  position: string;
  manager?: {
    id: string;
    name: string;
    avatar?: string;
  };
  employmentType: EmploymentType;
  status: EmployeeStatus;
  startDate: string;
  endDate?: string;
  salary?: number;
  currency?: string;
  location?: string;
  timezone?: string;
  skills: string[];
  documents: EmployeeDocument[];
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: string;
  status: "pending" | "approved" | "rejected";
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  duration: number;
  reason: string;
  status: LeaveStatus;
  halfDay: boolean;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  clockIn: string;
  clockOut?: string;
  status: AttendanceStatus;
  hoursWorked?: number;
  overtime?: number;
  notes?: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewerId: string;
  reviewerName: string;
  period: string;
  rating: number;
  strengths: string[];
  improvements: string[];
  goals: PerformanceGoal[];
  overallFeedback: string;
  status: "draft" | "submitted" | "acknowledged";
  createdAt: string;
  updatedAt: string;
}

export interface PerformanceGoal {
  id: string;
  title: string;
  description: string;
  deadline?: string;
  status: "not-started" | "in-progress" | "completed" | "cancelled";
}

export interface LearningCourse {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  instructor: string;
  thumbnail?: string;
  enrolled: number;
  completed: number;
  rating: number;
  status: "draft" | "published" | "archived";
  enrolledEmployees?: string[];
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  head?: string;
  employeeCount: number;
  budget?: number;
}

export interface TeamMetrics {
  totalEmployees: number;
  activeEmployees: number;
  onboardingCount: number;
  departmentCount: number;
  turnoverRate: number;
  avgTenure: number;
  genderDistribution: { label: string; count: number }[];
  departmentDistribution: { department: string; count: number }[];
}

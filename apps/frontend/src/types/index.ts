export type UserRole = "admin" | "hr_manager" | "recruiter" | "manager" | "employee";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  companyId: string;
  department?: string;
  position?: string;
  phone?: string;
  timezone?: string;
  language?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  status?: string;
  department?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  action: string;
  description: string;
  user: { name: string; avatar?: string };
  target?: string;
  createdAt: string;
}

export interface MenuItem {
  title: string;
  href?: string;
  icon: string;
  label?: string;
  shortcut?: string;
  disabled?: boolean;
  external?: boolean;
  children?: MenuItem[];
}

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface Tab {
  label: string;
  value: string;
  count?: number;
  icon?: string;
  disabled?: boolean;
}

export interface StatCard {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: string;
  description?: string;
  trend?: "up" | "down" | "neutral";
}

export interface ChartData {
  date: string;
  value: number;
  [key: string]: string | number;
}

export interface KanbanColumn {
  id: string;
  title: string;
  items: KanbanItem[];
  color?: string;
}

export interface KanbanItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  avatar?: string;
  status?: string;
  priority?: "low" | "medium" | "high" | "urgent";
  labels?: { text: string; color: string }[];
  dueDate?: string;
  assignees?: { name: string; avatar?: string }[];
}

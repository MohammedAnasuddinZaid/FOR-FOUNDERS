import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { PASSWORD_SALT_ROUNDS } from '../constants';

export function generateUUID(): string {
  return uuidv4();
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateEmployeeCode(departmentCode: string, sequence: number): string {
  const year = new Date().getFullYear().toString().slice(-2);
  const seq = sequence.toString().padStart(4, '0');
  return `${departmentCode}${year}${seq}`;
}

export function generateRequisitionId(orgCode: string, sequence: number): string {
  const seq = sequence.toString().padStart(5, '0');
  return `REQ-${orgCode}-${seq}`;
}

export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function maskSensitiveData(value: string, visibleChars: number = 4): string {
  if (value.length <= visibleChars) return value;
  const visible = value.slice(-visibleChars);
  const masked = '*'.repeat(value.length - visibleChars);
  return masked + visible;
}

export function parsePagination(query: { page?: number; limit?: number }): {
  skip: number;
  take: number;
  page: number;
  limit: number;
} {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  return {
    skip: (page - 1) * limit,
    take: limit,
    page,
    limit,
  };
}

export function buildPaginationMeta(total: number, page: number, limit: number) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPreviousPage: page > 1,
  };
}

export function calculateLeaveDuration(startDate: Date, endDate: Date, excludeWeekends: boolean = true): number {
  let days = 0;
  const current = new Date(startDate);
  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    if (!excludeWeekends || (dayOfWeek !== 0 && dayOfWeek !== 6)) {
      days++;
    }
    current.setDate(current.getDate() + 1);
  }
  return days;
}

export function deepMerge<T extends Record<string, any>>(target: T, source: Partial<T>): T {
  const output = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] instanceof Object && target[key] instanceof Object && !Array.isArray(target[key])) {
      output[key] = deepMerge(target[key] as any, source[key] as any);
    } else {
      output[key] = source[key] as any;
    }
  }
  return output;
}

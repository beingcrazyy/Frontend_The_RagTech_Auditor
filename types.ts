export enum AuditStatus {
  VERIFIED = 'VERIFIED',
  FLAGGED = 'FLAGGED',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  token?: string;
  avatarUrl?: string;
}

export interface Company {
  id: string;
  name: string;
  category: string;
  country: string;
  description?: string;
  documentCount: number;
  overallStatus: AuditStatus;
  createdAt: string;
  lastAuditDate?: string;
  // Breakdown from backend
  verifiedCount?: number;
  flaggedCount?: number;
  failedCount?: number;
}

export interface Document {
  id: string;
  name: string;
  status: AuditStatus;
  progress: number;
  auditSummary: string;
  failureReason?: string;
  uploadDate: string;
  url?: string;
  path?: string;
}

export interface AuditFailure {
  rule_id: string;
  title: string;
  severity: 'HARD' | 'SOFT';
  message: string;
  evidence_ref: string;
}

export interface AuditDetail {
  company_id: string;
  document_id: string;
  status: AuditStatus;
  progress: number;
  audit_summary: string;
  hard_failures: AuditFailure[];
  soft_failures: AuditFailure[];
  started_at: string;
  completed_at: string | null;
}

export interface AuditReport {
  companyId: string;
  companyName: string;
  totalDocuments: number;
  failedCount: number;
  flaggedCount: number;
  verifiedCount: number;
  generatedAt: string;
}

export interface Metric {
  label: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
}
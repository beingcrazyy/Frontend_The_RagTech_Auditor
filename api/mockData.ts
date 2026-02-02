import { AuditStatus, Company, Document, AuditReport } from '../types';

export const MOCK_COMPANIES: Company[] = [
  {
    id: '1',
    name: 'Acme Corp',
    category: 'Retail',
    country: 'USA',
    documentCount: 45,
    overallStatus: AuditStatus.VERIFIED,
    createdAt: '2023-10-15T10:00:00Z',
    lastAuditDate: '2023-10-20T14:30:00Z'
  },
  {
    id: '2',
    name: 'Globex Inc',
    category: 'Logistics',
    country: 'Germany',
    documentCount: 12,
    overallStatus: AuditStatus.FLAGGED,
    createdAt: '2023-11-01T09:15:00Z',
    lastAuditDate: '2023-11-02T11:00:00Z'
  },
  {
    id: '3',
    name: 'Soylent Corp',
    category: 'Food & Beverage',
    country: 'UK',
    documentCount: 128,
    overallStatus: AuditStatus.FAILED,
    createdAt: '2023-09-20T16:45:00Z',
    lastAuditDate: '2023-10-05T09:20:00Z'
  },
  {
    id: '4',
    name: 'Massive Dynamic',
    category: 'Technology',
    country: 'USA',
    documentCount: 5,
    overallStatus: AuditStatus.IN_PROGRESS,
    createdAt: '2023-12-01T08:00:00Z'
  }
];

export const MOCK_DOCUMENTS: Document[] = [
  {
    id: 'd1',
    name: 'INV-2023-001.pdf',
    status: AuditStatus.VERIFIED,
    progress: 100,
    auditSummary: 'All fields match PO #4451.',
    uploadDate: '2023-10-20T14:00:00Z'
  },
  {
    id: 'd2',
    name: 'INV-2023-002.pdf',
    status: AuditStatus.FLAGGED,
    progress: 100,
    auditSummary: 'Tax calculation discrepancy detected (0.5% diff).',
    failureReason: 'Calculated tax $45.00 vs Invoice tax $45.20',
    uploadDate: '2023-10-20T14:01:00Z'
  },
  {
    id: 'd3',
    name: 'INV-2023-003.pdf',
    status: AuditStatus.FAILED,
    progress: 100,
    auditSummary: 'Missing vendor VAT number.',
    failureReason: 'Critical compliance failure: VAT ID not found.',
    uploadDate: '2023-10-20T14:02:00Z'
  },
  {
    id: 'd4',
    name: 'INV-2023-004.pdf',
    status: AuditStatus.IN_PROGRESS,
    progress: 45,
    auditSummary: 'Extracting line items...',
    uploadDate: '2023-12-01T08:05:00Z'
  }
];

export const MOCK_REPORTS: AuditReport[] = [
  {
    companyId: '1',
    companyName: 'Acme Corp',
    totalDocuments: 45,
    failedCount: 0,
    flaggedCount: 2,
    verifiedCount: 43,
    generatedAt: '2023-10-20T14:30:00Z'
  },
  {
    companyId: '2',
    companyName: 'Globex Inc',
    totalDocuments: 12,
    failedCount: 0,
    flaggedCount: 5,
    verifiedCount: 7,
    generatedAt: '2023-11-02T11:00:00Z'
  },
  {
    companyId: '3',
    companyName: 'Soylent Corp',
    totalDocuments: 128,
    failedCount: 15,
    flaggedCount: 20,
    verifiedCount: 93,
    generatedAt: '2023-10-05T09:20:00Z'
  }
];

export const MOCK_TREND_DATA = [
  { date: 'Mon', count: 12 },
  { date: 'Tue', count: 19 },
  { date: 'Wed', count: 35 },
  { date: 'Thu', count: 28 },
  { date: 'Fri', count: 42 },
  { date: 'Sat', count: 15 },
  { date: 'Sun', count: 8 },
];
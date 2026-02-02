import { API_BASE_URL } from '../constants';
import { Company, Document, AuditReport, AuditStatus, AuditDetail } from '../types';

// Helper to get token for authenticated requests
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
};

export const apiClient = {
    // Companies
    getCompanies: async (): Promise<Company[]> => {
        const res = await fetch(`${API_BASE_URL}/companies`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Failed to fetch companies');
        const data = await res.json();
        return data.map((c: any) => ({
            id: c.company_id,
            name: c.company_name,
            documentCount: c.total_documents,
            overallStatus: c.overall_status || AuditStatus.PENDING,
            verifiedCount: c.verified_documents,
            flaggedCount: c.flagged_documents,
            failedCount: c.failed_documents,
            createdAt: new Date().toISOString(), // Default if not in response
        }));
    },

    getCompanyDocuments: async (companyId: string): Promise<Document[]> => {
        const res = await fetch(`${API_BASE_URL}/companies/${companyId}/documents`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Failed to fetch documents');
        const data = await res.json();
        return data.map((d: any) => ({
            id: d.document_id,
            name: d.file_name,
            status: d.status || AuditStatus.PENDING,
            progress: d.progress || 0,
            auditSummary: d.audit_summary || 'Waiting to start',
            uploadDate: d.uploaded_at,
            path: d.file_path
        }));
    },

    createCompany: async (data: Partial<Company>): Promise<Company> => {
        const res = await fetch(`${API_BASE_URL}/CreateCompany`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                company_name: data.name,
                company_category: data.category,
                company_country: data.country,
                company_description: data.description
            })
        });
        if (!res.ok) throw new Error('Failed to create company');
        const result = await res.json();
        return {
            id: result.company_id,
            name: data.name!,
            category: data.category!,
            country: data.country!,
            description: data.description,
            documentCount: 0,
            overallStatus: AuditStatus.PENDING,
            createdAt: new Date().toISOString()
        };
    },

    uploadDocuments: async (companyId: string, files: File[]): Promise<void> => {
        const formData = new FormData();
        files.forEach(f => formData.append('files', f));

        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE_URL}/companies/${companyId}/documents`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (!res.ok) throw new Error('Failed to upload documents');
    },

    startAudit: async (companyId: string): Promise<void> => {
        const res = await fetch(`${API_BASE_URL}/companies/${companyId}/audit/start`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Failed to start audit');
    },

    // Polling / Status
    getAuditStatus: async (companyId: string) => {
        const res = await fetch(`${API_BASE_URL}/companies/${companyId}/audit/status`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Failed to fetch audit status');
        return await res.json();
    },

    // Details
    getDocumentAuditDetails: async (companyId: string, documentId: string): Promise<AuditDetail> => {
        const res = await fetch(`${API_BASE_URL}/companies/${companyId}/audit/documents/${documentId}`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Failed to fetch document details');
        return await res.json();
    },

    getCompanyAuditSummary: async (companyId: string) => {
        const res = await fetch(`${API_BASE_URL}/companies/${companyId}/audit/summary`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Failed to fetch audit summary');
        return await res.json();
    },

    // Reports
    getReports: async (): Promise<AuditReport[]> => {
        const res = await fetch(`${API_BASE_URL}/audit/reports`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Failed to fetch reports');
        const data = await res.json();
        return data.map((r: any) => ({
            companyId: r.company_id,
            companyName: r.company_name,
            totalDocuments: r.total_documents,
            failedCount: r.failed,
            flaggedCount: r.flagged,
            verifiedCount: r.verified,
            generatedAt: new Date().toISOString()
        }));
    }
};
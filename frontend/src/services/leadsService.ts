import api from './api';
import type { Lead, CreateLeadFormData, AssignLeadFormData, LeadStatus, Priority } from '@/types';

export async function getLeads(): Promise<Lead[]> {
    const response = await api.get<Lead[]>('/leads');
    return response.data;
}

export async function getLeadById(id: string): Promise<Lead> {
    const response = await api.get<Lead>(`/leads/${id}`);
    return response.data;
}

export async function createLead(data: CreateLeadFormData): Promise<Lead> {
    const response = await api.post<Lead>('/leads', data);
    return response.data;
}

export async function assignLead(
    leadId: string,
    data: AssignLeadFormData,
    adminId: string
): Promise<Lead> {
    const response = await api.put<Lead>(`/leads/${leadId}`, {
        assignedTo: {
            sales: data.salesId || undefined,
            research: data.researchId || undefined,
        },
        priority: data.priority,
        internalNotes: data.internalNotes,
        status: (data.salesId || data.researchId) ? 'assigned' : undefined,
        newActivity: (data.salesId || data.researchId)
            ? {
                type: 'assigned',
                description: `Lead assigned by admin`,
                performedBy: adminId,
            }
            : undefined,
    });
    return response.data;
}

export async function updateLeadStatus(
    leadId: string,
    status: LeadStatus,
    userId: string
): Promise<Lead> {
    const statusLabels: Record<LeadStatus, string> = {
        new: 'New',
        assigned: 'Assigned',
        in_progress: 'In Progress',
        waiting_for_client: 'Waiting for Client',
        sample_sent: 'Sample Sent',
        closed_won: 'Closed Won',
        closed_lost: 'Closed Lost',
    };
    const response = await api.put<Lead>(`/leads/${leadId}`, {
        status,
        newActivity: {
            type: 'status_changed',
            description: `Status changed to ${statusLabels[status]}`,
            performedBy: userId,
        },
    });
    return response.data;
}

export async function updateLeadPriority(
    leadId: string,
    priority: Priority,
    userId: string
): Promise<Lead> {
    const response = await api.put<Lead>(`/leads/${leadId}`, {
        priority,
        newActivity: {
            type: 'note_added',
            description: `Priority changed to ${priority}`,
            performedBy: userId,
        },
    });
    return response.data;
}

export async function setFollowUpDate(
    leadId: string,
    followUpDate: string,
    userId: string
): Promise<Lead> {
    const response = await api.put<Lead>(`/leads/${leadId}`, {
        followUpDate,
        newActivity: {
            type: 'follow_up_set',
            description: `Follow-up date set to ${new Date(followUpDate).toLocaleDateString()}`,
            performedBy: userId,
        },
    });
    return response.data;
}

export async function addNote(leadId: string, note: string, userId: string): Promise<Lead> {
    const response = await api.put<Lead>(`/leads/${leadId}`, {
        newActivity: {
            type: 'note_added',
            description: 'Internal note added',
            performedBy: userId,
        },
        // Append note to existing
        _appendNote: note,
    });
    return response.data;
}

export async function uploadSample(
    leadId: string,
    fileUrl: string,
    userId: string
): Promise<Lead> {
    const response = await api.put<Lead>(`/leads/${leadId}`, {
        sampleReportUrl: fileUrl,
        isSampleCompleted: true,
        newActivity: {
            type: 'sample_uploaded',
            description: 'Sample report uploaded',
            performedBy: userId,
        },
    });
    return response.data;
}

export async function sendSample(leadId: string, userId: string): Promise<Lead> {
    const response = await api.put<Lead>(`/leads/${leadId}`, {
        status: 'sample_sent',
        newActivity: {
            type: 'sample_sent',
            description: 'Sample report sent to client',
            performedBy: userId,
        },
    });
    return response.data;
}

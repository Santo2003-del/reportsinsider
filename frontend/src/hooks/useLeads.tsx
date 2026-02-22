import { useState, useCallback, useEffect, useMemo } from 'react';
import type { Lead, LeadStatus, Priority, CreateLeadFormData, AssignLeadFormData } from '@/types';
import * as leadsService from '@/services/leadsService';

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all leads on mount
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setIsLoading(true);
        const data = await leadsService.getLeads();
        setLeads(data);
      } catch (err) {
        setError('Failed to load leads');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeads();
  }, []);

  const createLead = useCallback(async (data: CreateLeadFormData, _marketingId: string): Promise<Lead> => {
    const newLead = await leadsService.createLead(data);
    setLeads(prev => [newLead, ...prev]);
    return newLead;
  }, []);

  const assignLead = useCallback(async (leadId: string, data: AssignLeadFormData, adminId: string) => {
    const updated = await leadsService.assignLead(leadId, data, adminId);
    setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
  }, []);

  const updateLeadStatus = useCallback(async (leadId: string, status: LeadStatus, userId: string) => {
    const updated = await leadsService.updateLeadStatus(leadId, status, userId);
    setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
  }, []);

  const updateLeadPriority = useCallback(async (leadId: string, priority: Priority, userId: string) => {
    const updated = await leadsService.updateLeadPriority(leadId, priority, userId);
    setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
  }, []);

  const setFollowUpDate = useCallback(async (leadId: string, followUpDate: string, userId: string) => {
    const updated = await leadsService.setFollowUpDate(leadId, followUpDate, userId);
    setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
  }, []);

  const addNote = useCallback(async (leadId: string, note: string, userId: string) => {
    const updated = await leadsService.addNote(leadId, note, userId);
    setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
  }, []);

  const uploadSample = useCallback(async (leadId: string, fileUrl: string, userId: string) => {
    const updated = await leadsService.uploadSample(leadId, fileUrl, userId);
    setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
  }, []);

  const sendSample = useCallback(async (leadId: string, userId: string) => {
    const updated = await leadsService.sendSample(leadId, userId);
    setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
  }, []);

  const getLeadById = useCallback((leadId: string) => {
    return leads.find(lead => lead.id === leadId);
  }, [leads]);

  const getLeadsByStatus = useCallback((status: LeadStatus) => {
    return leads.filter(lead => lead.status === status);
  }, [leads]);

  const getLeadsByAssignee = useCallback((userId: string) => {
    return leads.filter(lead =>
      lead.assignedTo?.sales === userId || lead.assignedTo?.research === userId
    );
  }, [leads]);

  const getLeadsForResearch = useCallback((userId: string) => {
    return leads.filter(lead =>
      lead.assignedTo?.research === userId &&
      lead.status !== 'closed_won' &&
      lead.status !== 'closed_lost'
    );
  }, [leads]);

  const getTodaysFollowUps = useCallback((userId?: string) => {
    const today = new Date().toISOString().split('T')[0];
    return leads.filter(lead => {
      if (!lead.followUpDate?.startsWith(today)) return false;
      if (userId && lead.assignedTo?.sales !== userId) return false;
      return lead.status !== 'closed_won' && lead.status !== 'closed_lost';
    });
  }, [leads]);

  const getOverdueFollowUps = useCallback((userId?: string) => {
    const today = new Date().toISOString().split('T')[0];
    return leads.filter(lead => {
      if (!lead.followUpDate || lead.followUpDate >= today) return false;
      if (userId && lead.assignedTo?.sales !== userId) return false;
      return lead.status !== 'closed_won' && lead.status !== 'closed_lost';
    });
  }, [leads]);

  const getPendingFollowUps = useCallback((userId?: string) => {
    const today = new Date().toISOString().split('T')[0];
    return leads.filter(lead => {
      if (!lead.followUpDate || lead.followUpDate <= today) return false;
      if (userId && lead.assignedTo?.sales !== userId) return false;
      return lead.status !== 'closed_won' && lead.status !== 'closed_lost';
    });
  }, [leads]);

  const getLeadsByMarketing = useCallback((userId: string) => {
    return leads.filter(lead =>
      lead.activities.some(a => a.type === 'created' && a.performedBy === userId)
    );
  }, [leads]);

  return useMemo(() => ({
    leads,
    isLoading,
    error,
    createLead,
    assignLead,
    updateLeadStatus,
    updateLeadPriority,
    setFollowUpDate,
    addNote,
    uploadSample,
    sendSample,
    getLeadById,
    getLeadsByStatus,
    getLeadsByAssignee,
    getLeadsForResearch,
    getTodaysFollowUps,
    getOverdueFollowUps,
    getPendingFollowUps,
    getLeadsByMarketing,
  }), [
    leads,
    isLoading,
    error,
    createLead,
    assignLead,
    updateLeadStatus,
    updateLeadPriority,
    setFollowUpDate,
    addNote,
    uploadSample,
    sendSample,
    getLeadById,
    getLeadsByStatus,
    getLeadsByAssignee,
    getLeadsForResearch,
    getTodaysFollowUps,
    getOverdueFollowUps,
    getPendingFollowUps,
    getLeadsByMarketing,
  ]);
}

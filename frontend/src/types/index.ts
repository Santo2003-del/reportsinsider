// User Roles
export type UserRole = 'marketing' | 'admin' | 'sales' | 'research';

// Lead Status
export type LeadStatus = 
  | 'new' 
  | 'assigned' 
  | 'in_progress' 
  | 'waiting_for_client' 
  | 'sample_sent' 
  | 'closed_won' 
  | 'closed_lost';

// Priority Levels
export type Priority = 'high' | 'medium' | 'low';

// Lead Source
export type LeadSource = 
  | 'website' 
  | 'referral' 
  | 'social_media' 
  | 'email_campaign' 
  | 'direct' 
  | 'other';

// User Interface
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
}

// Lead Interface
export interface Lead {
  id: string;
  reportTitle: string;
  clientName: string;
  designation?: string;
  companyName: string;
  country: string;
  contactNumber?: string;
  email: string;
  clientMessage?: string;
  leadSource?: LeadSource;
  status: LeadStatus;
  priority: Priority;
  assignedTo?: {
    sales?: string;
    research?: string;
  };
  createdAt: string;
  updatedAt: string;
  followUpDate?: string;
  internalNotes?: string;
  sampleReportUrl?: string;
  isSampleCompleted: boolean;
  activities: Activity[];
}

// Activity Interface
export interface Activity {
  id: string;
  leadId: string;
  type: 'created' | 'assigned' | 'status_changed' | 'email_sent' | 'email_received' | 'note_added' | 'follow_up_set' | 'sample_uploaded' | 'sample_sent';
  description: string;
  performedBy: string;
  performedAt: string;
  metadata?: Record<string, any>;
}

// Email Interface
export interface Email {
  id: string;
  leadId: string;
  subject: string;
  body: string;
  from: string;
  to: string;
  sentAt: string;
  isIncoming: boolean;
  attachments?: string[];
}

// Task Interface
export interface Task {
  id: string;
  leadId: string;
  title: string;
  description?: string;
  assignedTo: string;
  dueDate: string;
  completedAt?: string;
  priority: Priority;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
}

// Notification Interface
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalLeads: number;
  pendingLeads: number;
  conversionRate: number;
  todaysFollowUps: number;
  highPriorityLeads: number;
  closedWonThisMonth: number;
  closedLostThisMonth: number;
  samplePending: number;
}

// Filter Options
export interface LeadFilter {
  status?: LeadStatus[];
  priority?: Priority[];
  country?: string[];
  assignedTo?: string[];
  dateRange?: {
    from: string;
    to: string;
  };
  searchQuery?: string;
}

// Form Data
export interface CreateLeadFormData {
  reportTitle: string;
  clientName: string;
  designation?: string;
  companyName: string;
  country: string;
  contactNumber?: string;
  email: string;
  clientMessage?: string;
  leadSource?: LeadSource;
}

export interface AssignLeadFormData {
  salesId?: string;
  researchId?: string;
  priority: Priority;
  internalNotes?: string;
}

export interface EmailFormData {
  subject: string;
  body: string;
  template?: string;
}

// Navigation Item
export interface NavItem {
  label: string;
  icon: string;
  href: string;
  roles: UserRole[];
  badge?: number;
}

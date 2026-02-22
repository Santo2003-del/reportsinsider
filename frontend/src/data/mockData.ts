/**
 * Static reference data used across pages
 * (Dynamic data now comes from the backend API)
 */

// Country List
export const countries = [
  'United States',
  'United Kingdom',
  'Germany',
  'France',
  'Spain',
  'Italy',
  'Netherlands',
  'Switzerland',
  'UAE',
  'Singapore',
  'Japan',
  'Australia',
  'Canada',
  'Mexico',
  'Brazil',
  'India',
  'China',
  'South Korea',
  'Sweden',
  'Norway',
];

// Lead Sources
export const leadSources = [
  { value: 'website', label: 'Website' },
  { value: 'referral', label: 'Referral' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'email_campaign', label: 'Email Campaign' },
  { value: 'direct', label: 'Direct' },
  { value: 'other', label: 'Other' },
];

// Email Templates (used in LeadDetailPage compose email)
export const emailTemplates = [
  {
    id: 'intro',
    name: 'Introduction',
    subject: 'Introduction: {{reportTitle}}',
    body: 'Dear {{clientName}},\n\nThank you for your interest in our market research services. I will be your dedicated point of contact for the {{reportTitle}} project.\n\nBest regards,',
  },
  {
    id: 'follow_up',
    name: 'Follow-up',
    subject: 'Follow-up: {{reportTitle}}',
    body: 'Dear {{clientName}},\n\nI hope this email finds you well. I wanted to follow up on our previous conversation regarding {{reportTitle}}.\n\nPlease let me know if you have any questions.\n\nBest regards,',
  },
  {
    id: 'sample_ready',
    name: 'Sample Ready',
    subject: 'Sample Report Ready: {{reportTitle}}',
    body: 'Dear {{clientName}},\n\nI am pleased to inform you that the sample report for {{reportTitle}} is now ready. Please find it attached to this email.\n\nWe look forward to your feedback.\n\nBest regards,',
  },
];

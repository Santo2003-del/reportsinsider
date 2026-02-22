import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import { emailTemplates } from '@/data/mockData';
import { getUsers } from '@/services/usersService';
import type { User, LeadStatus, Priority } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { cn, formatDateTime, getPriorityColor, getStatusColor, getStatusLabel, getCountryFlag, getInitials, formatRelativeTime } from '@/lib/utils';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  MapPin,
  Calendar,
  Flag,
  User as UserLucide,
  FileText,
  Send,
  MessageSquare,
  History,
  Clock,
  Download,
  UserPlus,
  Copy,
  Check,
} from 'lucide-react';

export default function LeadDetailPage() {
  const { leadId } = useParams<{ leadId: string }>();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const { getLeadById, updateLeadStatus, updateLeadPriority, setFollowUpDate, addNote, sendSample } = useLeads();

  const lead = leadId ? getLeadById(leadId) : null;

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [noteText, setNoteText] = useState('');
  const [followUpDate, setFollowUpDateLocal] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    getUsers().then(setAllUsers).catch(console.error);
  }, []);

  if (!lead) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
          <FileText className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-1">Lead not found</h3>
        <Button onClick={() => navigate('/leads')} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Leads
        </Button>
      </div>
    );
  }

  const assignedSales = lead.assignedTo?.sales ? allUsers.find(u => u.id === lead.assignedTo?.sales) : null;
  const assignedResearch = lead.assignedTo?.research ? allUsers.find(u => u.id === lead.assignedTo?.research) : null;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
    toast.success('Copied to clipboard');
  };

  const handleStatusChange = async (status: LeadStatus) => {
    if (user) {
      await updateLeadStatus(lead.id, status, user.id);
      toast.success(`Status updated to ${getStatusLabel(status)}`);
    }
  };

  const handlePriorityChange = async (priority: Priority) => {
    if (user) {
      await updateLeadPriority(lead.id, priority, user.id);
      toast.success(`Priority updated to ${priority}`);
    }
  };

  const handleFollowUpDateChange = async (date: string) => {
    setFollowUpDateLocal(date);
    if (user && date) {
      await setFollowUpDate(lead.id, date, user.id);
      toast.success('Follow-up date updated');
    }
  };

  const handleAddNote = async () => {
    if (user && noteText.trim()) {
      await addNote(lead.id, noteText, user.id);
      setNoteText('');
      toast.success('Note added');
    }
  };

  const handleSendEmail = () => {
    if (emailSubject.trim() && emailBody.trim()) {
      toast.success('Email sent successfully');
      setEmailSubject('');
      setEmailBody('');
    } else {
      toast.error('Please fill in both subject and body');
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = emailTemplates.find(t => t.id === templateId);
    if (template) {
      setEmailSubject(template.subject.replace('{{reportTitle}}', lead.reportTitle));
      setEmailBody(template.body
        .replace('{{clientName}}', lead.clientName)
        .replace('{{reportTitle}}', lead.reportTitle));
    }
  };

  const handleSendSample = () => {
    if (user && lead.sampleReportUrl) {
      sendSample(lead.id, user.id);
      toast.success('Sample report sent to client');
    } else {
      toast.error('No sample report available to send');
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Button & Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/leads')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{lead.reportTitle}</h1>
            <p className="text-slate-500">{lead.id} • Created {formatRelativeTime(lead.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={cn("text-sm px-3 py-1", getStatusColor(lead.status))}>
            {getStatusLabel(lead.status)}
          </Badge>
          <Badge variant="outline" className={cn("text-sm border-2", getPriorityColor(lead.priority).replace('bg-', 'border-'))}>
            {lead.priority} priority
          </Badge>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Lead Info */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="emails">Emails</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Client Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <UserLucide className="h-5 w-5 text-blue-500" />
                    Client Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-sm text-slate-500">Client Name</label>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{lead.clientName}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleCopy(lead.clientName, 'name')}
                        >
                          {copiedField === 'name' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        </Button>
                      </div>
                    </div>
                    {lead.designation && (
                      <div className="space-y-1">
                        <label className="text-sm text-slate-500">Designation</label>
                        <p className="font-medium">{lead.designation}</p>
                      </div>
                    )}
                    <div className="space-y-1">
                      <label className="text-sm text-slate-500">Company</label>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        <span className="font-medium">{lead.companyName}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm text-slate-500">Country</label>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        <span className="font-medium">{getCountryFlag(lead.country)} {lead.country}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm text-slate-500">Email</label>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-slate-400" />
                        <span className="font-medium">{lead.email}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleCopy(lead.email, 'email')}
                        >
                          {copiedField === 'email' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        </Button>
                      </div>
                    </div>
                    {lead.contactNumber && (
                      <div className="space-y-1">
                        <label className="text-sm text-slate-500">Contact Number</label>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-slate-400" />
                          <span className="font-medium">{lead.contactNumber}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {lead.clientMessage && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <label className="text-sm text-slate-500">Client Message</label>
                        <div className="p-4 bg-slate-50 rounded-lg">
                          <p className="text-slate-700 whitespace-pre-wrap">{lead.clientMessage}</p>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Lead Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Lead Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-sm text-slate-500">Lead Source</label>
                      <p className="font-medium capitalize">{lead.leadSource?.replace('_', ' ') || 'Not specified'}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm text-slate-500">Created Date</label>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        <span className="font-medium">{formatDateTime(lead.createdAt)}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm text-slate-500">Last Updated</label>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-slate-400" />
                        <span className="font-medium">{formatDateTime(lead.updatedAt)}</span>
                      </div>
                    </div>
                    {lead.followUpDate && (
                      <div className="space-y-1">
                        <label className="text-sm text-slate-500">Follow-up Date</label>
                        <div className="flex items-center gap-2">
                          <Flag className="h-4 w-4 text-slate-400" />
                          <span className={cn(
                            "font-medium",
                            new Date(lead.followUpDate) < new Date() && "text-red-600"
                          )}>
                            {formatDateTime(lead.followUpDate)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <History className="h-5 w-5 text-blue-500" />
                    Activity Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {lead.activities.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">
                        <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>No activities yet</p>
                      </div>
                    ) : (
                      lead.activities.slice().reverse().map((activity, index) => {
                        const performer = allUsers.find(u => u.id === activity.performedBy);
                        return (
                          <div key={activity.id} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <History className="h-4 w-4 text-blue-600" />
                              </div>
                              {index < lead.activities.length - 1 && (
                                <div className="w-0.5 flex-1 bg-slate-200 mt-2" />
                              )}
                            </div>
                            <div className="flex-1 pb-6">
                              <p className="font-medium text-slate-900">{activity.description}</p>
                              <p className="text-sm text-slate-500">
                                by {performer?.name || 'Unknown'} • {formatRelativeTime(activity.performedAt)}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Emails Tab */}
            <TabsContent value="emails">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Mail className="h-5 w-5 text-blue-500" />
                    Email Communication
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Compose Email */}
                  {hasRole(['sales', 'admin']) && (
                    <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Compose Email</h4>
                        <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                          <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select template" />
                          </SelectTrigger>
                          <SelectContent>
                            {emailTemplates.map((template) => (
                              <SelectItem key={template.id} value={template.id}>
                                {template.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Input
                        placeholder="Subject"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                      />
                      <Textarea
                        placeholder="Write your email..."
                        value={emailBody}
                        onChange={(e) => setEmailBody(e.target.value)}
                        rows={6}
                      />
                      <Button onClick={handleSendEmail} className="w-full">
                        <Send className="mr-2 h-4 w-4" />
                        Send Email
                      </Button>
                    </div>
                  )}

                  <Separator />

                  {/* Email History */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-500">Email History</h4>
                    <div className="text-center py-8 text-slate-500">
                      <Mail className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No emails yet</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-blue-500" />
                    Internal Notes
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add Note */}
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Add an internal note..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      rows={3}
                    />
                    <Button onClick={handleAddNote} disabled={!noteText.trim()}>
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Add Note
                    </Button>
                  </div>

                  <Separator />

                  {/* Existing Notes */}
                  {lead.internalNotes ? (
                    <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="h-4 w-4 text-amber-600" />
                        <span className="font-medium text-amber-800">Internal Notes</span>
                      </div>
                      <p className="text-amber-900 whitespace-pre-wrap">{lead.internalNotes}</p>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No internal notes yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Actions */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status Change */}
              {hasRole(['admin', 'sales']) && (
                <div className="space-y-2">
                  <label className="text-sm text-slate-500">Status</label>
                  <Select value={lead.status} onValueChange={(v) => handleStatusChange(v as LeadStatus)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="assigned">Assigned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="waiting_for_client">Waiting for Client</SelectItem>
                      <SelectItem value="sample_sent">Sample Sent</SelectItem>
                      <SelectItem value="closed_won">Closed Won</SelectItem>
                      <SelectItem value="closed_lost">Closed Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Priority Change */}
              {hasRole(['admin', 'sales']) && (
                <div className="space-y-2">
                  <label className="text-sm text-slate-500">Priority</label>
                  <Select value={lead.priority} onValueChange={(v) => handlePriorityChange(v as Priority)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Follow-up Date */}
              {hasRole(['admin', 'sales']) && (
                <div className="space-y-2">
                  <label className="text-sm text-slate-500">Follow-up Date</label>
                  <Input
                    type="datetime-local"
                    value={followUpDate || lead.followUpDate?.slice(0, 16) || ''}
                    onChange={(e) => handleFollowUpDateChange(e.target.value)}
                  />
                </div>
              )}

              {/* Send Sample */}
              {hasRole(['sales', 'admin']) && lead.sampleReportUrl && lead.status !== 'sample_sent' && (
                <Button onClick={handleSendSample} className="w-full bg-teal-600 hover:bg-teal-700">
                  <Send className="mr-2 h-4 w-4" />
                  Send Sample to Client
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Assigned Team */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-blue-500" />
                Assigned Team
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Sales Assignee */}
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={assignedSales?.avatar} />
                  <AvatarFallback className="bg-blue-100 text-blue-700">
                    {assignedSales ? getInitials(assignedSales.name) : '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{assignedSales?.name || 'Unassigned'}</p>
                  <p className="text-sm text-slate-500">Sales Executive</p>
                </div>
                {hasRole(['admin']) && !assignedSales && (
                  <Button variant="outline" size="sm">Assign</Button>
                )}
              </div>

              <Separator />

              {/* Research Assignee */}
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={assignedResearch?.avatar} />
                  <AvatarFallback className="bg-amber-100 text-amber-700">
                    {assignedResearch ? getInitials(assignedResearch.name) : '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{assignedResearch?.name || 'Unassigned'}</p>
                  <p className="text-sm text-slate-500">Research Team</p>
                </div>
                {hasRole(['admin']) && !assignedResearch && (
                  <Button variant="outline" size="sm">Assign</Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Sample Report */}
          {lead.sampleReportUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-500" />
                  Sample Report
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">Sample Report</p>
                    <p className="text-sm text-slate-500">PDF Document</p>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

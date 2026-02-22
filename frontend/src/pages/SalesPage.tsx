import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import { emailTemplates } from '@/data/mockData';
import type { Lead, LeadStatus } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, formatDate, getPriorityColor, getStatusColor, getStatusLabel } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Briefcase,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Send,
  Mail,
  Phone,
  MessageSquare,
  Flag,
  ArrowRight,
  Loader2,
  TrendingUp,
} from 'lucide-react';

export default function SalesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    getLeadsByAssignee, 
    getTodaysFollowUps, 
    getOverdueFollowUps, 

    updateLeadStatus,
    setFollowUpDate,
    addNote,
  } = useLeads();

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [followUpDateLocal, setFollowUpDateLocal] = useState('');
  const [noteText, setNoteText] = useState('');
  const [isSending, setIsSending] = useState(false);

  if (!user) return null;

  const myLeads = getLeadsByAssignee(user.id);
  const todaysFollowUps = getTodaysFollowUps(user.id);
  const overdueFollowUps = getOverdueFollowUps(user.id);


  // Stats
  const totalLeads = myLeads.length;
  const closedWon = myLeads.filter(l => l.status === 'closed_won').length;
  const closedLost = myLeads.filter(l => l.status === 'closed_lost').length;
  const conversionRate = totalLeads > 0 ? Math.round((closedWon / (closedWon + closedLost || 1)) * 100) : 0;

  const handleSelectLead = (lead: Lead) => {
    setSelectedLead(lead);
    setEmailSubject('');
    setEmailBody('');
    setSelectedTemplate('');
    setFollowUpDateLocal(lead.followUpDate?.slice(0, 16) || '');
  };

  const handleTemplateSelect = (templateId: string) => {
    if (!selectedLead) return;
    setSelectedTemplate(templateId);
    const template = emailTemplates.find(t => t.id === templateId);
    if (template) {
      setEmailSubject(template.subject.replace('{{reportTitle}}', selectedLead.reportTitle));
      setEmailBody(template.body
        .replace('{{clientName}}', selectedLead.clientName)
        .replace('{{reportTitle}}', selectedLead.reportTitle));
    }
  };

  const handleSendEmail = async () => {
    if (!selectedLead || !emailSubject.trim() || !emailBody.trim()) return;
    
    setIsSending(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success(`Email sent to ${selectedLead.clientName}`);
    setEmailSubject('');
    setEmailBody('');
    setSelectedTemplate('');
    setIsSending(false);
  };

  const handleStatusChange = (status: LeadStatus) => {
    if (!selectedLead || !user) return;
    updateLeadStatus(selectedLead.id, status, user.id);
    toast.success(`Status updated to ${getStatusLabel(status)}`);
  };

  const handleSetFollowUp = () => {
    if (!selectedLead || !user || !followUpDateLocal) return;
    setFollowUpDate(selectedLead.id, followUpDateLocal, user.id);
    toast.success('Follow-up date updated');
  };

  const handleAddNote = () => {
    if (!selectedLead || !user || !noteText.trim()) return;
    addNote(selectedLead.id, noteText, user.id);
    setNoteText('');
    toast.success('Note added');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sales Dashboard</h1>
          <p className="text-slate-500">Manage your leads and follow-ups</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => navigate('/leads')}>
            View All Leads
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">My Leads</p>
                <p className="text-2xl font-bold">{totalLeads}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Conversion Rate</p>
                <p className="text-2xl font-bold">{conversionRate}%</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Today's Follow-ups</p>
                <p className="text-2xl font-bold">{todaysFollowUps.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{overdueFollowUps.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Lead List */}
        <div className="lg:col-span-1 space-y-4">
          <Tabs defaultValue="today">
            <TabsList className="w-full">
              <TabsTrigger value="today" className="flex-1">
                Today
                {todaysFollowUps.length > 0 && (
                  <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-700">
                    {todaysFollowUps.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="overdue" className="flex-1">
                Overdue
                {overdueFollowUps.length > 0 && (
                  <Badge variant="secondary" className="ml-2 bg-red-100 text-red-700">
                    {overdueFollowUps.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="all" className="flex-1">All</TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="mt-4">
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {todaysFollowUps.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-500" />
                      <p className="text-sm">No follow-ups today</p>
                    </div>
                  ) : (
                    todaysFollowUps.map((lead) => (
                      <LeadListItem 
                        key={lead.id} 
                        lead={lead} 
                        isSelected={selectedLead?.id === lead.id}
                        onClick={() => handleSelectLead(lead)}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="overdue" className="mt-4">
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {overdueFollowUps.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-500" />
                      <p className="text-sm">No overdue follow-ups</p>
                    </div>
                  ) : (
                    overdueFollowUps.map((lead) => (
                      <LeadListItem 
                        key={lead.id} 
                        lead={lead} 
                        isSelected={selectedLead?.id === lead.id}
                        onClick={() => handleSelectLead(lead)}
                        isOverdue
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="all" className="mt-4">
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {myLeads.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <Briefcase className="h-10 w-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No leads assigned</p>
                    </div>
                  ) : (
                    myLeads.map((lead) => (
                      <LeadListItem 
                        key={lead.id} 
                        lead={lead} 
                        isSelected={selectedLead?.id === lead.id}
                        onClick={() => handleSelectLead(lead)}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>

        {/* Lead Detail / Actions */}
        <div className="lg:col-span-2">
          {selectedLead ? (
            <div className="space-y-4">
              {/* Lead Header */}
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{selectedLead.reportTitle}</CardTitle>
                      <CardDescription>
                        {selectedLead.clientName} • {selectedLead.companyName}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={cn(getStatusColor(selectedLead.status))}>
                        {getStatusLabel(selectedLead.status)}
                      </Badge>
                      <Badge variant="outline" className={cn(getPriorityColor(selectedLead.priority).replace('bg-', 'border-'))}>
                        {selectedLead.priority}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {selectedLead.email}
                    </div>
                    {selectedLead.contactNumber && (
                      <div className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        {selectedLead.contactNumber}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Actions Tabs */}
              <Tabs defaultValue="email">
                <TabsList>
                  <TabsTrigger value="email">
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </TabsTrigger>
                  <TabsTrigger value="status">
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Status
                  </TabsTrigger>
                  <TabsTrigger value="followup">
                    <Calendar className="h-4 w-4 mr-2" />
                    Follow-up
                  </TabsTrigger>
                  <TabsTrigger value="notes">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Notes
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="email" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Send Email</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select email template" />
                        </SelectTrigger>
                        <SelectContent>
                          {emailTemplates.map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                      <Button 
                        onClick={handleSendEmail} 
                        disabled={!emailSubject.trim() || !emailBody.trim() || isSending}
                        className="w-full"
                      >
                        {isSending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            Send Email
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="status">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Update Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3">
                        {(['new', 'assigned', 'in_progress', 'waiting_for_client', 'sample_sent', 'closed_won', 'closed_lost'] as LeadStatus[]).map((status) => (
                          <Button
                            key={status}
                            variant={selectedLead.status === status ? 'default' : 'outline'}
                            onClick={() => handleStatusChange(status)}
                            className={cn(
                              "justify-start",
                              selectedLead.status === status && getStatusColor(status)
                            )}
                          >
                            {getStatusLabel(status)}
                          </Button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="followup">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Set Follow-up Date</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Input
                        type="datetime-local"
                        value={followUpDateLocal}
                        onChange={(e) => setFollowUpDateLocal(e.target.value)}
                      />
                      <Button onClick={handleSetFollowUp} disabled={!followUpDateLocal}>
                        <Calendar className="mr-2 h-4 w-4" />
                        Set Follow-up
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="notes">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Add Note</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Textarea
                        placeholder="Add an internal note..."
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        rows={4}
                      />
                      <Button onClick={handleAddNote} disabled={!noteText.trim()}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Add Note
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <CardContent className="text-center py-16">
                <Briefcase className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                <h3 className="text-lg font-medium text-slate-900 mb-1">Select a Lead</h3>
                <p className="text-slate-500">Click on a lead from the list to view details and take action</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

interface LeadListItemProps {
  lead: Lead;
  isSelected: boolean;
  onClick: () => void;
  isOverdue?: boolean;
}

function LeadListItem({ lead, isSelected, onClick, isOverdue }: LeadListItemProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "p-3 rounded-lg border cursor-pointer transition-all",
        isSelected 
          ? "border-blue-500 bg-blue-50" 
          : "border-slate-200 hover:border-blue-300 hover:bg-slate-50",
        isOverdue && "border-red-200 bg-red-50/50"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className={cn("font-medium text-sm truncate", isOverdue && "text-red-700")}>
            {lead.reportTitle}
          </p>
          <p className="text-xs text-slate-500">{lead.clientName}</p>
        </div>
        <Badge 
          variant="outline" 
          className={cn("text-[10px]", getPriorityColor(lead.priority).replace('bg-', 'border-'))}
        >
          {lead.priority}
        </Badge>
      </div>
      {lead.followUpDate && (
        <div className={cn(
          "flex items-center gap-1 mt-2 text-xs",
          isOverdue ? "text-red-600" : "text-slate-400"
        )}>
          <Flag className="h-3 w-3" />
          {formatDate(lead.followUpDate)}
        </div>
      )}
    </div>
  );
}

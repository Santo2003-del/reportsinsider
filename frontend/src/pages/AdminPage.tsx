import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import { getUsers } from '@/services/usersService';
import type { Lead, Priority, User } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

import { cn, formatDate, getPriorityColor, getStatusColor, getStatusLabel, getInitials } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Search,
  UserPlus,
  Eye,
  Check,
  Briefcase,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export default function AdminPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { leads, assignLead, getLeadsByStatus } = useLeads();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedLeadForAssign, setSelectedLeadForAssign] = useState<Lead | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  // Assignment form state
  const [salesAssignee, setSalesAssignee] = useState('');
  const [researchAssignee, setResearchAssignee] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [internalNotes, setInternalNotes] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  // Fetch users from API
  useEffect(() => {
    getUsers().then(setAllUsers).catch(console.error);
  }, []);

  // Get sales and research team members
  const salesTeam = allUsers.filter(u => u.role === 'sales');
  const researchTeam = allUsers.filter(u => u.role === 'research');

  // Filter leads
  const filteredLeads = useMemo(() => {
    let filtered = [...leads];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(lead =>
        lead.reportTitle.toLowerCase().includes(query) ||
        lead.clientName.toLowerCase().includes(query) ||
        lead.companyName.toLowerCase().includes(query)
      );
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [leads, searchQuery]);

  // Get unassigned leads
  const unassignedLeads = filteredLeads.filter(l => !l.assignedTo?.sales && !l.assignedTo?.research && l.status === 'new');

  // Get leads by status for tabs
  const newLeads = getLeadsByStatus('new');
  const assignedLeads = getLeadsByStatus('assigned');
  const inProgressLeads = getLeadsByStatus('in_progress');

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(filteredLeads.map(l => l.id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectLead = (leadId: string, checked: boolean) => {
    if (checked) {
      setSelectedLeads(prev => [...prev, leadId]);
    } else {
      setSelectedLeads(prev => prev.filter(id => id !== leadId));
    }
  };

  const openAssignDialog = (lead: Lead) => {
    setSelectedLeadForAssign(lead);
    setSalesAssignee(lead.assignedTo?.sales || '');
    setResearchAssignee(lead.assignedTo?.research || '');
    setPriority(lead.priority);
    setInternalNotes(lead.internalNotes || '');
    setAssignDialogOpen(true);
  };

  const handleAssign = async () => {
    if (!selectedLeadForAssign || !user) return;

    setIsAssigning(true);

    try {
      await assignLead(selectedLeadForAssign.id, {
        salesId: salesAssignee || undefined,
        researchId: researchAssignee || undefined,
        priority,
        internalNotes,
      }, user.id);

      toast.success('Lead assigned successfully');
      setAssignDialogOpen(false);
      setSelectedLeadForAssign(null);
    } catch (error) {
      toast.error('Failed to assign lead');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleBulkAssign = async () => {
    if (selectedLeads.length === 0 || !user) return;

    // For bulk assign, we'd show a different dialog
    toast.info('Bulk assign feature coming soon');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage leads, assignments, and team workflow</p>
        </div>
        <div className="flex items-center gap-3">
          {selectedLeads.length > 0 && (
            <Button onClick={handleBulkAssign} variant="outline">
              <UserPlus className="mr-2 h-4 w-4" />
              Assign Selected ({selectedLeads.length})
            </Button>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">New Leads</p>
                <p className="text-2xl font-bold">{newLeads.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Assigned</p>
                <p className="text-2xl font-bold">{assignedLeads.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <UserPlus className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">In Progress</p>
                <p className="text-2xl font-bold">{inProgressLeads.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Unassigned</p>
                <p className="text-2xl font-bold">{unassignedLeads.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Leads</TabsTrigger>
          <TabsTrigger value="unassigned">
            Unassigned
            {unassignedLeads.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-red-100 text-red-700">
                {unassignedLeads.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="new">New</TabsTrigger>
          <TabsTrigger value="assigned">Assigned</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search leads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Leads Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="p-4 w-12">
                        <Checkbox
                          checked={selectedLeads.length === filteredLeads.length && filteredLeads.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-slate-700">Lead</th>
                      <th className="p-4 text-left text-sm font-medium text-slate-700">Status</th>
                      <th className="p-4 text-left text-sm font-medium text-slate-700">Priority</th>
                      <th className="p-4 text-left text-sm font-medium text-slate-700">Assigned To</th>
                      <th className="p-4 text-left text-sm font-medium text-slate-700">Created</th>
                      <th className="p-4 text-right text-sm font-medium text-slate-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        <td className="p-4">
                          <Checkbox
                            checked={selectedLeads.includes(lead.id)}
                            onCheckedChange={(checked) => handleSelectLead(lead.id, checked as boolean)}
                          />
                        </td>
                        <td className="p-4">
                          <div>
                            <p className="font-medium text-slate-900">{lead.reportTitle}</p>
                            <p className="text-sm text-slate-500">{lead.clientName} • {lead.companyName}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge className={cn("text-xs", getStatusColor(lead.status))}>
                            {getStatusLabel(lead.status)}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className={cn("text-xs border-2", getPriorityColor(lead.priority).replace('bg-', 'border-'))}>
                            {lead.priority}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex -space-x-1">
                            {lead.assignedTo?.sales && (
                              <div
                                className="h-6 w-6 rounded-full bg-blue-100 border border-white flex items-center justify-center text-[10px] font-medium text-blue-700"
                                title={allUsers.find(u => u.id === lead.assignedTo?.sales)?.name}
                              >
                                {getInitials(allUsers.find(u => u.id === lead.assignedTo?.sales)?.name || '')}
                              </div>
                            )}
                            {lead.assignedTo?.research && (
                              <div
                                className="h-6 w-6 rounded-full bg-amber-100 border border-white flex items-center justify-center text-[10px] font-medium text-amber-700"
                                title={allUsers.find(u => u.id === lead.assignedTo?.research)?.name}
                              >
                                {getInitials(allUsers.find(u => u.id === lead.assignedTo?.research)?.name || '')}
                              </div>
                            )}
                            {!lead.assignedTo?.sales && !lead.assignedTo?.research && (
                              <span className="text-sm text-slate-400">Unassigned</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-sm text-slate-500">
                          {formatDate(lead.createdAt)}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => navigate(`/leads/${lead.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openAssignDialog(lead)}
                            >
                              <UserPlus className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unassigned">
          <Card>
            <CardHeader>
              <CardTitle>Unassigned Leads</CardTitle>
              <CardDescription>Leads that need to be assigned to sales and research teams</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {unassignedLeads.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-500" />
                    <p>All leads are assigned!</p>
                  </div>
                ) : (
                  unassignedLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-blue-300 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{lead.reportTitle}</p>
                        <p className="text-sm text-slate-500">{lead.clientName} • {lead.companyName}</p>
                        <p className="text-xs text-slate-400 mt-1">Created {formatDate(lead.createdAt)}</p>
                      </div>
                      <Button onClick={() => openAssignDialog(lead)}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Assign Now
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="new">
          <LeadList leads={newLeads} onAssign={openAssignDialog} />
        </TabsContent>

        <TabsContent value="assigned">
          <LeadList leads={assignedLeads} onAssign={openAssignDialog} />
        </TabsContent>
      </Tabs>

      {/* Assign Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Lead</DialogTitle>
            <DialogDescription>
              {selectedLeadForAssign?.reportTitle}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Sales Assignment */}
            <div className="space-y-2">
              <Label>Sales Executive</Label>
              <Select value={salesAssignee} onValueChange={setSalesAssignee}>
                <SelectTrigger>
                  <SelectValue placeholder="Select sales executive" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {salesTeam.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Research Assignment */}
            <div className="space-y-2">
              <Label>Research Team Member</Label>
              <Select value={researchAssignee} onValueChange={setResearchAssignee}>
                <SelectTrigger>
                  <SelectValue placeholder="Select research member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {researchTeam.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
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

            {/* Internal Notes */}
            <div className="space-y-2">
              <Label>Internal Notes</Label>
              <Textarea
                placeholder="Add notes for the team..."
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={isAssigning || (!salesAssignee && !researchAssignee)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isAssigning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Assign Lead
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LeadList({ leads, onAssign }: { leads: Lead[]; onAssign: (lead: Lead) => void }) {
  const navigate = useNavigate();

  if (leads.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-slate-300 mb-3" />
          <p className="text-slate-500">No leads in this category</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      {leads.map((lead) => (
        <Card key={lead.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-slate-900">{lead.reportTitle}</h4>
                <p className="text-sm text-slate-500">{lead.clientName} • {lead.companyName}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={cn("text-xs", getStatusColor(lead.status))}>
                    {getStatusLabel(lead.status)}
                  </Badge>
                  <Badge variant="outline" className={cn("text-xs", getPriorityColor(lead.priority).replace('bg-', 'border-'))}>
                    {lead.priority}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate(`/leads/${lead.id}`)}>
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onAssign(lead)}>
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

import { Label } from '@/components/ui/label';

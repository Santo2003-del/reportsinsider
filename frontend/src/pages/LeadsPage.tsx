import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import type { Lead, LeadStatus, Priority, User } from '@/types';
import { countries } from '@/data/mockData';
import { getUsers } from '@/services/usersService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { cn, formatDate, getPriorityColor, getStatusColor, getStatusLabel, getCountryFlag, exportToCSV, getInitials } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Search,
  Eye,
  Edit,
  UserPlus,
  Mail,
  Phone,
  Calendar,
  Flag,
  Download,
  Plus,
  X,
  MoreHorizontal,
} from 'lucide-react';

const statusFilters: { value: LeadStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Status' },
  { value: 'new', label: 'New' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'waiting_for_client', label: 'Waiting for Client' },
  { value: 'sample_sent', label: 'Sample Sent' },
  { value: 'closed_won', label: 'Closed Won' },
  { value: 'closed_lost', label: 'Closed Lost' },
];

const priorityFilters: { value: Priority | 'all'; label: string }[] = [
  { value: 'all', label: 'All Priority' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export default function LeadsPage() {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const { leads, getLeadsByAssignee, getLeadsByMarketing } = useLeads();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [_viewMode, _setViewMode] = useState<'list'>('list');

  // Filter leads based on user role and filters
  const filteredLeads = useMemo(() => {
    let filtered = [...leads];

    // Role-based filtering
    if (user?.role === 'sales') {
      filtered = getLeadsByAssignee(user.id);
    } else if (user?.role === 'research') {
      filtered = getLeadsByAssignee(user.id);
    } else if (user?.role === 'marketing') {
      filtered = getLeadsByMarketing(user.id);
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(lead =>
        lead.reportTitle.toLowerCase().includes(query) ||
        lead.clientName.toLowerCase().includes(query) ||
        lead.companyName.toLowerCase().includes(query) ||
        lead.email.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(lead => lead.status === statusFilter);
    }

    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(lead => lead.priority === priorityFilter);
    }

    // Apply country filter
    if (countryFilter !== 'all') {
      filtered = filtered.filter(lead => lead.country === countryFilter);
    }

    return filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [leads, user, searchQuery, statusFilter, priorityFilter, countryFilter, getLeadsByAssignee, getLeadsByMarketing]);

  const handleExport = () => {
    const exportData = filteredLeads.map(lead => ({
      ID: lead.id,
      'Report Title': lead.reportTitle,
      'Client Name': lead.clientName,
      'Company': lead.companyName,
      'Country': lead.country,
      'Email': lead.email,
      'Status': getStatusLabel(lead.status),
      'Priority': lead.priority,
      'Created': formatDate(lead.createdAt),
      'Updated': formatDate(lead.updatedAt),
    }));
    exportToCSV(exportData, `leads-export-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Leads exported successfully');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCountryFilter('all');
  };

  const hasActiveFilters = searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || countryFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-slate-500">Manage and track all your leads</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          {hasRole(['marketing', 'admin']) && (
            <Button onClick={() => navigate('/marketing')} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              New Lead
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap gap-3">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as LeadStatus | 'all')}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {statusFilters.map((filter) => (
                    <SelectItem key={filter.value} value={filter.value}>
                      {filter.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as Priority | 'all')}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  {priorityFilters.map((filter) => (
                    <SelectItem key={filter.value} value={filter.value}>
                      {filter.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={countryFilter} onValueChange={setCountryFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {getCountryFlag(country)} {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="ghost" size="icon" onClick={clearFilters}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Showing <span className="font-medium text-slate-900">{filteredLeads.length}</span> leads
          {hasActiveFilters && ' (filtered)'}
        </p>
      </div>

      {/* Leads List */}
      <div className="space-y-4">
        {filteredLeads.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-1">No leads found</h3>
              <p className="text-slate-500 text-center max-w-sm">
                {hasActiveFilters
                  ? 'Try adjusting your filters to see more results.'
                  : 'Get started by creating your first lead.'}
              </p>
              {hasRole(['marketing', 'admin']) && !hasActiveFilters && (
                <Button onClick={() => navigate('/marketing')} className="mt-4 bg-blue-600 hover:bg-blue-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Lead
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredLeads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} onClick={() => navigate(`/leads/${lead.id}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface LeadCardProps {
  lead: Lead;
  onClick: () => void;
}

function LeadCard({ lead, onClick }: LeadCardProps) {
  const { hasRole } = useAuth();
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    getUsers().then(setAllUsers).catch(console.error);
  }, []);

  const assignedSales = lead.assignedTo?.sales ? allUsers.find(u => u.id === lead.assignedTo?.sales) : null;
  const assignedResearch = lead.assignedTo?.research ? allUsers.find(u => u.id === lead.assignedTo?.research) : null;

  return (
    <Card
      className="group hover:shadow-md transition-all duration-200 cursor-pointer border-slate-200 hover:border-blue-300"
      onClick={onClick}
    >
      <CardContent className="p-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          {/* Priority Indicator */}
          <div className={cn("w-1 h-12 rounded-full hidden lg:block", getPriorityColor(lead.priority))} />

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-1">
                  {lead.reportTitle}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">{lead.clientName}</span>
                  <span>•</span>
                  <span>{lead.companyName}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    {getCountryFlag(lead.country)} {lead.country}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={cn("text-xs", getStatusColor(lead.status))}>
                  {getStatusLabel(lead.status)}
                </Badge>
                <Badge variant="outline" className={cn("text-xs border-2", getPriorityColor(lead.priority).replace('bg-', 'border-'))}>
                  {lead.priority}
                </Badge>
              </div>
            </div>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-500">
              <div className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" />
                <span className="truncate max-w-[200px]">{lead.email}</span>
              </div>
              {lead.contactNumber && (
                <div className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{lead.contactNumber}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>{formatDate(lead.createdAt)}</span>
              </div>
              {lead.followUpDate && (
                <div className={cn(
                  "flex items-center gap-1",
                  new Date(lead.followUpDate) < new Date() && "text-red-600"
                )}>
                  <Flag className="h-3.5 w-3.5" />
                  <span>Follow-up: {formatDate(lead.followUpDate)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Assignees */}
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {assignedSales && (
                <div
                  className="h-8 w-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-xs font-medium text-blue-700"
                  title={`Sales: ${assignedSales.name}`}
                >
                  {getInitials(assignedSales.name)}
                </div>
              )}
              {assignedResearch && (
                <div
                  className="h-8 w-8 rounded-full bg-amber-100 border-2 border-white flex items-center justify-center text-xs font-medium text-amber-700"
                  title={`Research: ${assignedResearch.name}`}
                >
                  {getInitials(assignedResearch.name)}
                </div>
              )}
              {!assignedSales && !assignedResearch && (
                <div className="h-8 w-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center">
                  <UserPlus className="h-4 w-4 text-slate-400" />
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onClick(); }}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                {hasRole(['admin']) && (
                  <>
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); }}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Lead
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); }}>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Assign
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

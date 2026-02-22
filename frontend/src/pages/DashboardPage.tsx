import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn, formatRelativeTime, getPriorityColor, getStatusColor, getStatusLabel } from '@/lib/utils';
import {
  Users,
  Clock,
  TrendingUp,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Plus,
  FileText,
  Briefcase,
  BarChart3,
} from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ElementType;
  iconColor: string;
  onClick?: () => void;
}

function StatCard({ title, value, change, changeType = 'neutral', icon: Icon, iconColor, onClick }: StatCardProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer group",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-3xl font-bold text-slate-900">{value}</p>
            {change && (
              <div className="flex items-center gap-1">
                <span className={cn(
                  "text-xs font-medium",
                  changeType === 'positive' && "text-green-600",
                  changeType === 'negative' && "text-red-600",
                  changeType === 'neutral' && "text-slate-500"
                )}>
                  {change}
                </span>
              </div>
            )}
          </div>
          <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", iconColor)}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const { leads, getTodaysFollowUps, getOverdueFollowUps } = useLeads();
  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const pendingLeads = leads.filter(l => l.status !== 'closed_won' && l.status !== 'closed_lost').length;
    const closedWon = leads.filter(l => l.status === 'closed_won').length;
    const closedLost = leads.filter(l => l.status === 'closed_lost').length;
    const conversionRate = closedWon + closedLost > 0 ? Math.round(((closedWon / (closedWon + closedLost)) * 100) * 10) / 10 : 0;
    const today = new Date().toISOString().split('T')[0];
    const todaysFollowUps = leads.filter(l => l.followUpDate?.startsWith(today) && l.status !== 'closed_won' && l.status !== 'closed_lost').length;
    const highPriorityLeads = leads.filter(l => l.priority === 'high' && l.status !== 'closed_won' && l.status !== 'closed_lost').length;
    const currentMonth = new Date().toISOString().slice(0, 7);
    const closedWonThisMonth = leads.filter(l => l.status === 'closed_won' && l.updatedAt.startsWith(currentMonth)).length;
    const closedLostThisMonth = leads.filter(l => l.status === 'closed_lost' && l.updatedAt.startsWith(currentMonth)).length;
    const samplePending = leads.filter(l => l.assignedTo?.research && !l.isSampleCompleted && l.status !== 'closed_won' && l.status !== 'closed_lost').length;
    return { totalLeads, pendingLeads, conversionRate, todaysFollowUps, highPriorityLeads, closedWonThisMonth, closedLostThisMonth, samplePending };
  }, [leads]);

  const todaysFollowUps = getTodaysFollowUps(user?.id);
  const overdueFollowUps = getOverdueFollowUps(user?.id);

  // Get recent leads (last 5)
  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Get high priority leads
  const highPriorityLeads = leads
    .filter(l => l.priority === 'high' && l.status !== 'closed_won' && l.status !== 'closed_lost')
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}, {user?.name.split(' ')[0]}!
          </h1>
          <p className="text-slate-500 mt-1">
            Here's what's happening with your leads today.
          </p>
        </div>
        <div className="flex gap-3">
          {hasRole(['marketing', 'admin']) && (
            <Button onClick={() => navigate('/marketing')} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              New Lead
            </Button>
          )}
          {hasRole(['sales', 'admin']) && (
            <Button variant="outline" onClick={() => navigate('/sales')}>
              <Briefcase className="mr-2 h-4 w-4" />
              Sales Dashboard
            </Button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={stats.totalLeads}
          change="+12.5%"
          changeType="positive"
          icon={Users}
          iconColor="bg-blue-500"
          onClick={() => navigate('/leads')}
        />
        <StatCard
          title="Pending Leads"
          value={stats.pendingLeads}
          change="-5.2%"
          changeType="negative"
          icon={Clock}
          iconColor="bg-amber-500"
          onClick={() => navigate('/leads')}
        />
        <StatCard
          title="Conversion Rate"
          value={`${stats.conversionRate}%`}
          change="+3.1%"
          changeType="positive"
          icon={TrendingUp}
          iconColor="bg-green-500"
          onClick={() => navigate('/reports')}
        />
        <StatCard
          title="Today's Follow-ups"
          value={stats.todaysFollowUps}
          change={`${overdueFollowUps.length} overdue`}
          changeType={overdueFollowUps.length > 0 ? 'negative' : 'neutral'}
          icon={Calendar}
          iconColor="bg-purple-500"
          onClick={() => navigate('/sales')}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Leads */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              Recent Leads
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/leads')}>
              View all
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLeads.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No leads yet</p>
                </div>
              ) : (
                recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    onClick={() => navigate(`/leads/${lead.id}`)}
                    className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-1 rounded-full",
                        getPriorityColor(lead.priority)
                      )} />
                      <div>
                        <p className="font-medium text-slate-900 group-hover:text-blue-700 transition-colors">
                          {lead.reportTitle}
                        </p>
                        <p className="text-sm text-slate-500">
                          {lead.clientName} • {lead.companyName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className={cn("text-xs", getStatusColor(lead.status))}>
                        {getStatusLabel(lead.status)}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {formatRelativeTime(lead.createdAt)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Follow-ups & Priority */}
        <div className="space-y-6">
          {/* Today's Follow-ups */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-purple-500" />
                Today's Follow-ups
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todaysFollowUps.length === 0 ? (
                  <div className="text-center py-6 text-slate-500">
                    <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-500" />
                    <p className="text-sm">No follow-ups today</p>
                  </div>
                ) : (
                  todaysFollowUps.slice(0, 3).map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">{lead.clientName}</p>
                        <p className="text-xs text-slate-500 truncate max-w-[180px]">{lead.reportTitle}</p>
                      </div>
                      <Badge className={cn("text-xs", getPriorityColor(lead.priority))}>
                        {lead.priority}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
              {todaysFollowUps.length > 3 && (
                <Button variant="ghost" size="sm" className="w-full mt-3" onClick={() => navigate('/sales')}>
                  View all {todaysFollowUps.length} follow-ups
                </Button>
              )}
            </CardContent>
          </Card>

          {/* High Priority Leads */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                High Priority
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {highPriorityLeads.length === 0 ? (
                  <div className="text-center py-6 text-slate-500">
                    <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-500" />
                    <p className="text-sm">No high priority leads</p>
                  </div>
                ) : (
                  highPriorityLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      className="flex items-center justify-between p-3 rounded-lg bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">{lead.clientName}</p>
                        <p className="text-xs text-slate-500">{lead.companyName}</p>
                      </div>
                      <Badge className="bg-red-500 text-xs">High</Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Performance Metrics (Admin/Sales only) */}
      {hasRole(['admin', 'sales']) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              Monthly Performance
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>
              Detailed Report
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Closed Won</span>
                  <span className="text-sm font-medium text-green-600">{stats.closedWonThisMonth}</span>
                </div>
                <Progress value={(stats.closedWonThisMonth / (stats.closedWonThisMonth + stats.closedLostThisMonth || 1)) * 100} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Closed Lost</span>
                  <span className="text-sm font-medium text-red-600">{stats.closedLostThisMonth}</span>
                </div>
                <Progress value={(stats.closedLostThisMonth / (stats.closedWonThisMonth + stats.closedLostThisMonth || 1)) * 100} className="h-2 bg-red-100" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Sample Pending</span>
                  <span className="text-sm font-medium text-amber-600">{stats.samplePending}</span>
                </div>
                <Progress value={(stats.samplePending / (stats.pendingLeads || 1)) * 100} className="h-2 bg-amber-100" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

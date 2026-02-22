import { useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { cn, getStatusColor, getStatusLabel, getPriorityColor } from '@/lib/utils';
import { exportToCSV } from '@/lib/utils';
import { toast } from 'sonner';
import {
  BarChart3,
  TrendingUp,
  Users,
  CheckCircle2,
  XCircle,
  Download,
  FileText,
  PieChart,
  Activity,
} from 'lucide-react';

export default function ReportsPage() {
  const { hasRole } = useAuth();
  const { leads } = useLeads();
  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const closedWon = leads.filter(l => l.status === 'closed_won').length;
    const closedLost = leads.filter(l => l.status === 'closed_lost').length;
    const conversionRate = closedWon + closedLost > 0 ? Math.round(((closedWon / (closedWon + closedLost)) * 100) * 10) / 10 : 0;
    const currentMonth = new Date().toISOString().slice(0, 7);
    const closedWonThisMonth = leads.filter(l => l.status === 'closed_won' && l.updatedAt.startsWith(currentMonth)).length;
    const closedLostThisMonth = leads.filter(l => l.status === 'closed_lost' && l.updatedAt.startsWith(currentMonth)).length;
    return { totalLeads, conversionRate, closedWonThisMonth, closedLostThisMonth };
  }, [leads]);

  if (!hasRole(['admin', 'sales'])) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
          <BarChart3 className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-1">Access Denied</h3>
        <p className="text-slate-500">You don't have permission to view this page.</p>
      </div>
    );
  }

  // Calculate statistics
  const statusBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {};
    leads.forEach(lead => {
      breakdown[lead.status] = (breakdown[lead.status] || 0) + 1;
    });
    return breakdown;
  }, [leads]);

  const priorityBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {};
    leads.forEach(lead => {
      breakdown[lead.priority] = (breakdown[lead.priority] || 0) + 1;
    });
    return breakdown;
  }, [leads]);

  const monthlyData = useMemo(() => {
    const months: Record<string, { created: number; won: number; lost: number }> = {};
    leads.forEach(lead => {
      const month = lead.createdAt.slice(0, 7);
      if (!months[month]) {
        months[month] = { created: 0, won: 0, lost: 0 };
      }
      months[month].created++;
      if (lead.status === 'closed_won') months[month].won++;
      if (lead.status === 'closed_lost') months[month].lost++;
    });
    return months;
  }, [leads]);

  const handleExport = () => {
    const exportData = leads.map(lead => ({
      ID: lead.id,
      'Report Title': lead.reportTitle,
      'Client Name': lead.clientName,
      'Company': lead.companyName,
      'Country': lead.country,
      'Status': getStatusLabel(lead.status),
      'Priority': lead.priority,
      'Created Date': lead.createdAt,
    }));
    exportToCSV(exportData, `crm-report-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Report exported successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-500">View performance metrics and insights</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Leads</p>
                <p className="text-2xl font-bold">{stats.totalLeads}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Conversion Rate</p>
                <p className="text-2xl font-bold">{stats.conversionRate}%</p>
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
                <p className="text-sm text-slate-500">Closed Won</p>
                <p className="text-2xl font-bold text-green-600">{stats.closedWonThisMonth}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Closed Lost</p>
                <p className="text-2xl font-bold text-red-600">{stats.closedLostThisMonth}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="status">Status Breakdown</TabsTrigger>
          <TabsTrigger value="priority">Priority Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Pipeline Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-500" />
                Lead Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(statusBreakdown).map(([status, count]) => {
                  const percentage = (count / leads.length) * 100;
                  return (
                    <div key={status} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn("h-3 w-3 rounded-full", getStatusColor(status))} />
                          <span className="text-sm font-medium">{getStatusLabel(status)}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-slate-500">{count} leads</span>
                          <span className="text-sm font-medium w-12 text-right">{percentage.toFixed(1)}%</span>
                        </div>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Monthly Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                Monthly Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(monthlyData).map(([month, data]) => (
                  <div key={month} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium">{month}</p>
                      <p className="text-sm text-slate-500">{data.created} leads created</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-green-600">{data.won} won</p>
                        <p className="text-sm text-red-600">{data.lost} lost</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="h-5 w-5 text-purple-500" />
                Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(statusBreakdown).map(([status, count]) => (
                  <div key={status} className="flex items-center gap-4 p-4 border border-slate-200 rounded-lg">
                    <div className={cn("h-12 w-12 rounded-lg flex items-center justify-center", getStatusColor(status))}>
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{getStatusLabel(status)}</p>
                      <p className="text-2xl font-bold">{count}</p>
                    </div>
                    <Badge variant="secondary">
                      {((count / leads.length) * 100).toFixed(1)}%
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="priority">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-amber-500" />
                Priority Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {Object.entries(priorityBreakdown).map(([priority, count]) => (
                  <div key={priority} className="flex flex-col items-center gap-4 p-6 border border-slate-200 rounded-lg">
                    <div className={cn("h-16 w-16 rounded-full flex items-center justify-center", getPriorityColor(priority))}>
                      <span className="text-2xl font-bold text-white">{count}</span>
                    </div>
                    <div className="text-center">
                      <p className="font-medium capitalize">{priority} Priority</p>
                      <p className="text-sm text-slate-500">
                        {((count / leads.length) * 100).toFixed(1)}% of leads
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { cn, formatDate, getPriorityColor, isOverdue, isToday } from '@/lib/utils';
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  ArrowRight,
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  leadId: string;
  leadTitle: string;
  dueDate?: string;
  priority: string;
  completed: boolean;
  type: 'followup' | 'sample' | 'review';
}

export default function TasksPage() {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const { getTodaysFollowUps, getOverdueFollowUps, getPendingFollowUps, getLeadsForResearch } = useLeads();

  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  if (!user) return null;

  // Generate tasks based on user role
  const tasks: Task[] = useMemo(() => {
    const generatedTasks: Task[] = [];

    if (hasRole(['sales', 'admin'])) {
      const todaysFollowUps = getTodaysFollowUps(user.id);
      const overdueFollowUps = getOverdueFollowUps(user.id);
    

      todaysFollowUps.forEach(lead => {
        generatedTasks.push({
          id: `followup-${lead.id}`,
          title: `Follow up with ${lead.clientName}`,
          leadId: lead.id,
          leadTitle: lead.reportTitle,
          dueDate: lead.followUpDate,
          priority: lead.priority,
          completed: false,
          type: 'followup',
        });
      });

      overdueFollowUps.forEach(lead => {
        generatedTasks.push({
          id: `overdue-${lead.id}`,
          title: `Overdue: Follow up with ${lead.clientName}`,
          leadId: lead.id,
          leadTitle: lead.reportTitle,
          dueDate: lead.followUpDate,
          priority: 'high',
          completed: false,
          type: 'followup',
        });
      });
    }

    if (hasRole(['research', 'admin'])) {
      const researchLeads = getLeadsForResearch(user.id);
      researchLeads.filter(l => !l.isSampleCompleted).forEach(lead => {
        generatedTasks.push({
          id: `sample-${lead.id}`,
          title: `Prepare sample report for ${lead.companyName}`,
          leadId: lead.id,
          leadTitle: lead.reportTitle,
          priority: lead.priority,
          completed: false,
          type: 'sample',
        });
      });
    }

    return generatedTasks;
  }, [user, hasRole, getTodaysFollowUps, getOverdueFollowUps, getPendingFollowUps, getLeadsForResearch]);

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const todaysTasks = tasks.filter(t => t.dueDate && isToday(t.dueDate) && !completedTasks.includes(t.id));
  const overdueTasks = tasks.filter(t => t.dueDate && isOverdue(t.dueDate) && !completedTasks.includes(t.id));
  const pendingTasks = tasks.filter(t => !completedTasks.includes(t.id) && !todaysTasks.includes(t) && !overdueTasks.includes(t));
  const doneTasks = tasks.filter(t => completedTasks.includes(t.id));

  const TaskList = ({ taskList, emptyMessage }: { taskList: Task[]; emptyMessage: string }) => {
    if (taskList.length === 0) {
      return (
        <div className="text-center py-12">
          <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-500" />
          <p className="text-slate-500">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {taskList.map((task) => (
          <div
            key={task.id}
            className={cn(
              "flex items-start gap-3 p-4 rounded-lg border transition-all",
              completedTasks.includes(task.id) 
                ? "bg-slate-50 border-slate-200" 
                : "bg-white border-slate-200 hover:border-blue-300"
            )}
          >
            <Checkbox
              checked={completedTasks.includes(task.id)}
              onCheckedChange={() => toggleTask(task.id)}
              className="mt-1"
            />
            <div className="flex-1 min-w-0">
              <p className={cn(
                "font-medium",
                completedTasks.includes(task.id) && "line-through text-slate-400"
              )}>
                {task.title}
              </p>
              <p className="text-sm text-slate-500">{task.leadTitle}</p>
              <div className="flex items-center gap-3 mt-2">
                <Badge 
                  variant="outline" 
                  className={cn("text-[10px]", getPriorityColor(task.priority).replace('bg-', 'border-'))}
                >
                  {task.priority}
                </Badge>
                {task.dueDate && (
                  <span className={cn(
                    "text-xs flex items-center gap-1",
                    isOverdue(task.dueDate) ? "text-red-600" : "text-slate-400"
                  )}>
                    <Calendar className="h-3 w-3" />
                    {formatDate(task.dueDate)}
                  </span>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-auto py-0 px-2 text-xs"
                  onClick={() => navigate(`/leads/${task.leadId}`)}
                >
                  View Lead
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-slate-500">Manage your daily tasks and follow-ups</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Tasks</p>
                <p className="text-2xl font-bold">{tasks.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <ClipboardList className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Today's Tasks</p>
                <p className="text-2xl font-bold">{todaysTasks.length}</p>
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
                <p className="text-2xl font-bold text-red-600">{overdueTasks.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Completed</p>
                <p className="text-2xl font-bold text-green-600">{doneTasks.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tasks Tabs */}
      <Tabs defaultValue="today">
        <TabsList>
          <TabsTrigger value="today">
            Today
            {todaysTasks.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-700">
                {todaysTasks.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="overdue">
            Overdue
            {overdueTasks.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-red-100 text-red-700">
                {overdueTasks.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending
            {pendingTasks.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-amber-100 text-amber-700">
                {pendingTasks.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed
            {doneTasks.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-700">
                {doneTasks.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-purple-500" />
                Today's Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TaskList taskList={todaysTasks} emptyMessage="No tasks for today!" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overdue" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                Overdue Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TaskList taskList={overdueTasks} emptyMessage="No overdue tasks!" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                Pending Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TaskList taskList={pendingTasks} emptyMessage="No pending tasks!" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                Completed Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TaskList taskList={doneTasks} emptyMessage="No completed tasks yet!" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

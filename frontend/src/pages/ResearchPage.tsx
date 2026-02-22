import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import { getUsers } from '@/services/usersService';
import type { Lead, User } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, getPriorityColor } from '@/lib/utils';
import { toast } from 'sonner';
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Loader2,
  Download,
} from 'lucide-react';

export default function ResearchPage() {

  const { user } = useAuth();
  const { getLeadsForResearch, uploadSample } = useLeads();

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [comment, setComment] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    getUsers().then(setAllUsers).catch(console.error);
  }, []);

  if (!user) return null;

  const myLeads = getLeadsForResearch(user.id);

  // Categorize leads
  const pendingSamples = myLeads.filter(l => !l.isSampleCompleted);
  const completedSamples = myLeads.filter(l => l.isSampleCompleted);

  // High priority pending


  // Stats
  const totalAssigned = myLeads.length;
  const completed = completedSamples.length;
  const pending = pendingSamples.length;
  const completionRate = totalAssigned > 0 ? Math.round((completed / totalAssigned) * 100) : 0;

  const handleSelectLead = (lead: Lead) => {
    setSelectedLead(lead);
    setComment('');
  };

  const handleUpload = async () => {
    if (!selectedLead || !user) return;

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    await new Promise(resolve => setTimeout(resolve, 2500));

    // Complete upload
    await uploadSample(selectedLead.id, `/reports/sample-${selectedLead.id}.pdf`, user.id);

    clearInterval(interval);
    setUploadProgress(100);
    setIsUploading(false);

    toast.success('Sample report uploaded successfully');
    setSelectedLead(prev => prev ? { ...prev, isSampleCompleted: true, sampleReportUrl: `/reports/sample-${prev.id}.pdf` } : null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Research Dashboard</h1>
          <p className="text-slate-500">Manage your assigned reports and samples</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Assigned</p>
                <p className="text-2xl font-bold">{totalAssigned}</p>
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
                <p className="text-sm text-slate-500">Pending</p>
                <p className="text-2xl font-bold">{pending}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Completed</p>
                <p className="text-2xl font-bold">{completed}</p>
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
                <p className="text-sm text-slate-500">Completion Rate</p>
                <p className="text-2xl font-bold">{completionRate}%</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Task List */}
        <div className="lg:col-span-1 space-y-4">
          <Tabs defaultValue="pending">
            <TabsList className="w-full">
              <TabsTrigger value="pending" className="flex-1">
                Pending
                {pending > 0 && (
                  <Badge variant="secondary" className="ml-2 bg-amber-100 text-amber-700">
                    {pending}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="completed" className="flex-1">
                Completed
                {completed > 0 && (
                  <Badge variant="secondary" className="ml-2 bg-green-100 text-green-700">
                    {completed}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="mt-4">
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {pendingSamples.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-500" />
                      <p className="text-sm">No pending samples!</p>
                    </div>
                  ) : (
                    pendingSamples.map((lead) => (
                      <TaskListItem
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

            <TabsContent value="completed" className="mt-4">
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {completedSamples.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <FileText className="h-10 w-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No completed samples yet</p>
                    </div>
                  ) : (
                    completedSamples.map((lead) => (
                      <TaskListItem
                        key={lead.id}
                        lead={lead}
                        isSelected={selectedLead?.id === lead.id}
                        onClick={() => handleSelectLead(lead)}
                        isCompleted
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>

        {/* Task Detail */}
        <div className="lg:col-span-2">
          {selectedLead ? (
            <div className="space-y-4">
              {/* Lead Info Card */}
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{selectedLead.reportTitle}</CardTitle>
                      <CardDescription>
                        {selectedLead.companyName} • {selectedLead.country}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={cn(getPriorityColor(selectedLead.priority))}>
                        {selectedLead.priority}
                      </Badge>
                      {selectedLead.isSampleCompleted && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Client Message */}
                  {selectedLead.clientMessage && (
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm font-medium text-slate-700 mb-1">Client Requirements</p>
                      <p className="text-sm text-slate-600">{selectedLead.clientMessage}</p>
                    </div>
                  )}

                  {/* Sales Contact */}
                  {selectedLead.assignedTo?.sales && (
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-medium text-blue-700">
                        {allUsers.find(u => u.id === selectedLead.assignedTo?.sales)?.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700">Sales Contact</p>
                        <p className="text-xs text-slate-500">
                          {allUsers.find(u => u.id === selectedLead.assignedTo?.sales)?.name}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Upload Section */}
              {!selectedLead.isSampleCompleted ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Upload Sample Report
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Upload Area */}
                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                        <Upload className="h-6 w-6 text-blue-600" />
                      </div>
                      <p className="text-sm font-medium text-slate-700 mb-1">
                        Drop your sample report here
                      </p>
                      <p className="text-xs text-slate-500 mb-4">
                        Supports PDF, DOC, DOCX up to 10MB
                      </p>
                      <Button variant="outline" size="sm">
                        Browse Files
                      </Button>
                    </div>

                    {/* Progress */}
                    {isUploading && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} />
                      </div>
                    )}

                    {/* Comment for Sales */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Comment for Sales Team (Optional)</label>
                      <Textarea
                        placeholder="Add any notes or comments..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                      />
                    </div>

                    <Button
                      onClick={handleUpload}
                      disabled={isUploading}
                      className="w-full"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Sample Report
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      Sample Report Completed
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg">
                      <div className="h-12 w-12 rounded-lg bg-red-100 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Sample Report</p>
                        <p className="text-sm text-slate-500">PDF Document • 2.4 MB</p>
                      </div>
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-slate-500 mt-4">
                      The sales team has been notified. They will send the sample to the client.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <CardContent className="text-center py-16">
                <FileText className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                <h3 className="text-lg font-medium text-slate-900 mb-1">Select a Task</h3>
                <p className="text-slate-500">Click on a task from the list to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

interface TaskListItemProps {
  lead: Lead;
  isSelected: boolean;
  onClick: () => void;
  isCompleted?: boolean;
}

function TaskListItem({ lead, isSelected, onClick, isCompleted }: TaskListItemProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "p-3 rounded-lg border cursor-pointer transition-all",
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-slate-200 hover:border-blue-300 hover:bg-slate-50",
        isCompleted && "border-green-200 bg-green-50/30"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{lead.reportTitle}</p>
          <p className="text-xs text-slate-500">{lead.companyName}</p>
        </div>
        {isCompleted ? (
          <CheckCircle2 className="h-4 w-4 text-green-600" />
        ) : (
          <Badge
            variant="outline"
            className={cn("text-[10px]", getPriorityColor(lead.priority).replace('bg-', 'border-'))}
          >
            {lead.priority}
          </Badge>
        )}
      </div>
      {lead.clientMessage && (
        <p className="text-xs text-slate-400 mt-2 line-clamp-2">{lead.clientMessage}</p>
      )}
    </div>
  );
}

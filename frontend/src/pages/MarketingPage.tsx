import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLeads } from '@/hooks/useLeads';
import { countries, leadSources } from '@/data/mockData';
import type { CreateLeadFormData } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { getCountryFlag } from '@/lib/utils';
import { toast } from 'sonner';
import {
  PlusCircle,
  Send,
  CheckCircle2,
  FileText,
  User,
  Building2,
  Mail,
  Phone,
  MessageSquare,
  ArrowRight,
  Loader2,
} from 'lucide-react';

export default function MarketingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createLead, getLeadsByMarketing } = useLeads();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdLeadId, setCreatedLeadId] = useState<string | null>(null);

  const [formData, setFormData] = useState<CreateLeadFormData>({
    reportTitle: '',
    clientName: '',
    designation: '',
    companyName: '',
    country: '',
    contactNumber: '',
    email: '',
    clientMessage: '',
    leadSource: undefined,
  });

  const myLeads = user ? getLeadsByMarketing(user.id) : [];

  const handleChange = (field: keyof CreateLeadFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.reportTitle || !formData.clientName || !formData.companyName || !formData.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      if (user) {
        const newLead = await createLead(formData, user.id);
        setCreatedLeadId(newLead.id);
        setShowSuccess(true);
        toast.success('Lead created successfully!');

        // Reset form
        setFormData({
          reportTitle: '',
          clientName: '',
          designation: '',
          companyName: '',
          country: '',
          contactNumber: '',
          email: '',
          clientMessage: '',
          leadSource: undefined,
        });
      }
    } catch (error) {
      toast.error('Failed to create lead');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAnother = () => {
    setShowSuccess(false);
    setCreatedLeadId(null);
  };

  if (showSuccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="p-12 text-center">
            <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Lead Created Successfully!</h2>
            <p className="text-slate-500 mb-6">
              The lead has been submitted and is now awaiting admin review.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={handleCreateAnother} variant="outline">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Another Lead
              </Button>
              {createdLeadId && (
                <Button onClick={() => navigate(`/leads/${createdLeadId}`)} className="bg-blue-600 hover:bg-blue-700">
                  View Lead
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create New Lead</h1>
          <p className="text-slate-500">Submit a new lead to the system</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/leads')}>
          View My Leads
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-blue-500" />
                Lead Information
              </CardTitle>
              <CardDescription>
                Fill in the details below to create a new lead. Fields marked with * are required.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Report Title */}
                <div className="space-y-2">
                  <Label htmlFor="reportTitle">
                    Report Title <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="reportTitle"
                      placeholder="e.g., Global AI Market Analysis 2024"
                      value={formData.reportTitle}
                      onChange={(e) => handleChange('reportTitle', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Client Information */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="clientName">
                      Client Name <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id="clientName"
                        placeholder="John Smith"
                        value={formData.clientName}
                        onChange={(e) => handleChange('clientName', e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      placeholder="e.g., VP of Strategy"
                      value={formData.designation}
                      onChange={(e) => handleChange('designation', e.target.value)}
                    />
                  </div>
                </div>

                {/* Company & Country */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">
                      Company Name <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id="companyName"
                        placeholder="Acme Corporation"
                        value={formData.companyName}
                        onChange={(e) => handleChange('companyName', e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Select value={formData.country} onValueChange={(v) => handleChange('country', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country} value={country}>
                            {getCountryFlag(country)} {country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email ID <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@company.com"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactNumber">Contact Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id="contactNumber"
                        placeholder="+1-555-0123"
                        value={formData.contactNumber}
                        onChange={(e) => handleChange('contactNumber', e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Lead Details */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientMessage">Client Message</Label>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Textarea
                        id="clientMessage"
                        placeholder="Any specific requirements or message from the client..."
                        value={formData.clientMessage}
                        onChange={(e) => handleChange('clientMessage', e.target.value)}
                        rows={4}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="leadSource">Lead Source</Label>
                    <Select
                      value={formData.leadSource || ''}
                      onValueChange={(v) => handleChange('leadSource', v as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select lead source" />
                      </SelectTrigger>
                      <SelectContent>
                        {leadSources.map((source) => (
                          <SelectItem key={source.value} value={source.value}>
                            {source.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => navigate('/leads')}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Submit Lead
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* My Recent Leads */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">My Recent Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {myLeads.length === 0 ? (
                  <div className="text-center py-6 text-slate-500">
                    <FileText className="h-10 w-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No leads created yet</p>
                  </div>
                ) : (
                  myLeads.slice(0, 5).map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      className="p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <p className="font-medium text-sm text-slate-900 line-clamp-1">{lead.reportTitle}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-slate-500">{lead.clientName}</span>
                        <Badge variant="secondary" className="text-[10px]">
                          {lead.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {myLeads.length > 5 && (
                <Button variant="ghost" size="sm" className="w-full mt-3" onClick={() => navigate('/leads')}>
                  View all {myLeads.length} leads
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Tips Card */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg text-blue-900">Tips for Better Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Provide clear and specific report titles
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Include client designation for better targeting
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Add detailed client messages for context
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Select the correct lead source for tracking
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  BarChart3,
  Users,
  UserCog,
  Briefcase,
  FileText,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';

const roles: { id: UserRole; label: string; icon: React.ElementType; description: string; color: string }[] = [
  {
    id: 'marketing',
    label: 'Marketing Team',
    icon: Users,
    description: 'Create and track leads',
    color: 'bg-purple-500',
  },
  {
    id: 'admin',
    label: 'Admin',
    icon: UserCog,
    description: 'Manage all leads and users',
    color: 'bg-blue-500',
  },
  {
    id: 'sales',
    label: 'Sales Team',
    icon: Briefcase,
    description: 'Manage clients and follow-ups',
    color: 'bg-green-500',
  },
  {
    id: 'research',
    label: 'Research Team',
    icon: FileText,
    description: 'Prepare sample reports',
    color: 'bg-amber-500',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    setIsLoading(true);

    try {
      const success = await login(email, password, selectedRole);

      if (success) {
        toast.success('Welcome back!', {
          description: `Logged in as ${selectedRole}`,
        });
        navigate('/dashboard');
      } else {
        toast.error('Invalid credentials', {
          description: 'Please check your email and try again.',
        });
      }
    } catch (error) {
      toast.error('Login failed', {
        description: 'An error occurred during login.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-fill email based on selected role for demo
  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    const roleEmails: Record<UserRole, string> = {
      marketing: 'sarah@marketresearch.com',
      admin: 'michael@marketresearch.com',
      sales: 'emily@marketresearch.com',
      research: 'lisa@marketresearch.com',
    };
    setEmail(roleEmails[role]);
    setPassword('password'); // Demo password
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-white">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/25">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">ResearchCRM</h1>
              <p className="text-sm text-slate-500">Market Intelligence Platform</p>
            </div>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h2>
            <p className="text-slate-500">Select your role and sign in to continue</p>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-3">
            {roles.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  onClick={() => handleRoleSelect(role.id)}
                  className={cn(
                    'relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200',
                    isSelected
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  )}
                >
                  <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', role.color)}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-center">
                    <p className={cn('text-sm font-semibold', isSelected ? 'text-blue-700' : 'text-slate-700')}>
                      {role.label}
                    </p>
                    <p className="text-xs text-slate-500">{role.description}</p>
                  </div>
                  {isSelected && (
                    <div className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center">
                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500">
            Demo credentials are pre-filled. Just click Sign in.
          </p>
        </div>
      </div>

      {/* Right Panel - Visual */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-5/12 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          {/* Gradient Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

          {/* Grid Pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12">
          <div className="space-y-6">
            <Badge variant="secondary" className="bg-white/10 text-white border-0 backdrop-blur-sm">
              Market Research CRM
            </Badge>

            <h2 className="text-4xl font-bold text-white leading-tight">
              Streamline Your<br />
              <span className="text-blue-400">Lead Management</span>
            </h2>

            <p className="text-lg text-slate-300 max-w-sm">
              A complete solution for market research firms to manage leads,
              track communications, and collaborate across teams.
            </p>

            {/* Feature List */}
            <div className="space-y-3 pt-4">
              {[
                'Role-based access control',
                'Lead lifecycle tracking',
                'Email integration',
                'Sample report management',
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3 text-slate-300">
                  <div className="h-5 w-5 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <svg className="h-3 w-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/10">
            {[
              { value: '10K+', label: 'Leads Managed' },
              { value: '95%', label: 'Client Satisfaction' },
              { value: '24/7', label: 'Support' },
            ].map((stat, index) => (
              <div key={index}>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-sm text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

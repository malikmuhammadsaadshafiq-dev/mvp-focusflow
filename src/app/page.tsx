'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Home, 
  BarChart3, 
  Settings, 
  Plus, 
  Trash2, 
  Download, 
  Moon, 
  Sun, 
  Search,
  ArrowUpDown,
  Brain,
  Shield,
  Clock,
  Zap,
  Target,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';
import { format, subDays, isSameDay } from 'date-fns';
import { InterventionCard } from '@/components/InterventionCard';
import { StreakCalendar } from '@/components/StreakCalendar';
import { cn } from '@/lib/utils';
import { askAI } from '@/lib/ai';

interface Intervention {
  id: string;
  title: string;
  description: string;
  duration: number;
  type: 'breathing' | 'movement' | 'cognitive' | 'hydration';
  completed: boolean;
  createdAt: string;
}

interface WhitelistItem {
  id: string;
  domain: string;
  reason: string;
  addedAt: string;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function FocusFlowApp() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'settings'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'duration' | 'type'>('date');
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [darkMode, setDarkMode] = useState(true);
  const [userName, setUserName] = useState('Alex Chen');
  
  const [interventions, setInterventions] = useState<Intervention[]>([
    {
      id: '1',
      title: 'Mindful Breathing Reset',
      description: 'Take 5 deep breaths to reset your attention and reduce cortisol levels before returning to work.',
      duration: 2,
      type: 'breathing',
      completed: false,
      createdAt: '2024-03-15T09:30:00Z',
    },
    {
      id: '2',
      title: 'Hydration Check',
      description: 'Drink a full glass of water to stay hydrated and maintain cognitive performance throughout your session.',
      duration: 1,
      type: 'hydration',
      completed: false,
      createdAt: '2024-03-14T14:20:00Z',
    },
    {
      id: '3',
      title: '20-20-20 Eye Rest',
      description: 'Look at something 20 feet away for 20 seconds to reduce eye strain from screen time.',
      duration: 1,
      type: 'movement',
      completed: false,
      createdAt: '2024-03-13T11:15:00Z',
    },
    {
      id: '4',
      title: 'Shoulder Release',
      description: 'Gently roll your shoulders backward and forward to release tension built up from prolonged sitting.',
      duration: 2,
      type: 'movement',
      completed: true,
      createdAt: '2024-03-12T16:45:00Z',
    },
    {
      id: '5',
      title: 'Gratitude Pause',
      description: 'Write down one specific thing you are grateful for in your current work or life situation.',
      duration: 3,
      type: 'cognitive',
      completed: false,
      createdAt: '2024-03-11T10:00:00Z',
    },
    {
      id: '6',
      title: 'Neck Stretch Sequence',
      description: 'Slowly tilt your head side to side and front to back to relieve neck tension from looking down.',
      duration: 2,
      type: 'movement',
      completed: false,
      createdAt: '2024-03-10T13:30:00Z',
    },
    {
      id: '7',
      title: 'Intention Reframe',
      description: 'Ask yourself: What is the most important outcome I want from the next 30 minutes of work?',
      duration: 2,
      type: 'cognitive',
      completed: true,
      createdAt: '2024-03-09T15:20:00Z',
    },
    {
      id: '8',
      title: 'Box Breathing',
      description: 'Inhale for 4 counts, hold for 4, exhale for 4, hold for 4. Repeat 4 times to calm your nervous system.',
      duration: 2,
      type: 'breathing',
      completed: false,
      createdAt: '2024-03-08T09:00:00Z',
    },
  ]);

  const [whitelist, setWhitelist] = useState<WhitelistItem[]>([
    { id: '1', domain: 'github.com', reason: 'Intentional code research and repository management', addedAt: '2024-01-10T08:00:00Z' },
    { id: '2', domain: 'stackoverflow.com', reason: 'Technical problem solving and documentation reference', addedAt: '2024-01-11T14:30:00Z' },
    { id: '3', domain: 'docs.python.org', reason: 'Official language documentation for work projects', addedAt: '2024-02-15T11:20:00Z' },
    { id: '4', domain: 'figma.com', reason: 'UI/UX design work and collaborative prototyping', addedAt: '2024-02-20T09:15:00Z' },
    { id: '5', domain: 'notion.so', reason: 'Project documentation and team knowledge base', addedAt: '2024-03-01T16:45:00Z' },
  ]);

  const [streakData] = useState({
    current: 12,
    longest: 45,
    activeDates: Array.from({ length: 20 }, (_, i) => subDays(new Date(), i * 2)).filter(() => Math.random() > 0.3),
  });

  const [patterns] = useState([
    { domain: 'reddit.com', visits: 47, riskLevel: 'high' as const },
    { domain: 'twitter.com', visits: 32, riskLevel: 'high' as const },
    { domain: 'youtube.com', visits: 28, riskLevel: 'medium' as const },
    { domain: 'news.ycombinator.com', visits: 15, riskLevel: 'low' as const },
    { domain: 'medium.com', visits: 12, riskLevel: 'medium' as const },
  ]);

  const [whitelistForm, setWhitelistForm] = useState({ domain: '', reason: '' });
  const [formErrors, setFormErrors] = useState<{ domain?: string; reason?: string }>({});

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('focusflow_interventions', JSON.stringify(interventions));
  }, [interventions]);

  useEffect(() => {
    localStorage.setItem('focusflow_whitelist', JSON.stringify(whitelist));
  }, [whitelist]);

  useEffect(() => {
    localStorage.setItem('focusflow_user', JSON.stringify({ name: userName, darkMode }));
  }, [userName, darkMode]);

  const showToast = (message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const filteredInterventions = useMemo(() => {
    let filtered = interventions.filter((i) => 
      i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'duration') return a.duration - b.duration;
      if (sortBy === 'type') return a.type.localeCompare(b.type);
      return 0;
    });
    
    return filtered;
  }, [interventions, searchQuery, sortBy]);

  const completedCount = interventions.filter((i) => i.completed).length;
  const completionRate = Math.round((completedCount / interventions.length) * 100);
  const totalTimeSaved = completedCount * 2.5;

  const handleCompleteIntervention = (id: string) => {
    setInterventions((prev) =>
      prev.map((i) => (i.id === id ? { ...i, completed: true } : i))
    );
    showToast('Intervention completed! Great job.', 'success');
  };

  const handleDismissIntervention = (id: string) => {
    setInterventions((prev) => prev.filter((i) => i.id !== id));
    showToast('Intervention dismissed', 'info');
  };

  const handleAddWhitelist = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { domain?: string; reason?: string } = {};
    
    if (!whitelistForm.domain.trim()) {
      errors.domain = 'Domain is required';
    } else if (!whitelistForm.domain.includes('.')) {
      errors.domain = 'Please enter a valid domain';
    }
    
    if (!whitelistForm.reason.trim()) {
      errors.reason = 'Reason is required to ensure intentional usage';
    }
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    const newItem: WhitelistItem = {
      id: Math.random().toString(36).substr(2, 9),
      domain: whitelistForm.domain.trim(),
      reason: whitelistForm.reason.trim(),
      addedAt: new Date().toISOString(),
    };
    
    setWhitelist((prev) => [...prev, newItem]);
    setWhitelistForm({ domain: '', reason: '' });
    setFormErrors({});
    showToast('Domain added to whitelist', 'success');
  };

  const handleDeleteWhitelist = (id: string) => {
    setWhitelist((prev) => prev.filter((w) => w.id !== id));
    showToast('Removed from whitelist', 'info');
  };

  const handleExportData = () => {
    const data = {
      interventions,
      whitelist,
      streakData,
      exportDate: new Date().toISOString(),
    };
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    showToast('Data copied to clipboard', 'success');
  };

  const handleAIAnalysis = async () => {
    setAiLoading(true);
    try {
      const result = await askAI(
        `Analyze these browsing patterns and suggest 2 personalized micro-interventions: ${JSON.stringify(patterns)}`,
        'You are a productivity coach specializing in breaking doomscrolling habits. Suggest specific 1-3 minute interventions.'
      );
      showToast('AI analysis complete: ' + result.slice(0, 50) + '...', 'success');
    } catch {
      showToast('AI analysis failed. Please try again.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-full max-w-content mx-auto px-4 space-y-4">
          <div className="skeleton h-14 rounded-card" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="skeleton h-32 rounded-card" />
            <div className="skeleton h-32 rounded-card" />
            <div className="skeleton h-32 rounded-card" />
          </div>
          <div className="skeleton h-96 rounded-card" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <nav className="sticky top-0 z-50 h-14 bg-bg-overlay/80 backdrop-blur-xl border-b border-border-default">
        <div className="max-w-content mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-button bg-accent flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-text-primary text-lg tracking-tight">FocusFlow</span>
          </div>
          
          <div className="flex items-center gap-1 bg-bg-raised rounded-full p-1 border border-border-default">
            {[
              { id: 'home', icon: Home, label: 'Home' },
              { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
              { id: 'settings', icon: Settings, label: 'Settings' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  activeTab === tab.id 
                    ? 'bg-accent/10 text-accent' 
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-content mx-auto px-4 pt-6">
        {activeTab === 'home' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-text-primary tracking-tight text-balance">
                  Welcome back, {userName.split(' ')[0]}
                </h1>
                <p className="text-text-secondary text-sm mt-1">
                  You have {interventions.filter((i) => !i.completed).length} pending interventions
                </p>
              </div>
              <button
                onClick={handleAIAnalysis}
                disabled={aiLoading}
                className="h-9 px-4 rounded-button bg-accent hover:bg-accent-hover disabled:opacity-50 text-white text-sm font-medium flex items-center gap-2 shadow-lg shadow-accent/25 transition-colors"
              >
                <Zap className="w-4 h-4" />
                {aiLoading ? 'Analyzing...' : 'AI Pattern Analysis'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                <input
                  type="text"
                  placeholder="Search interventions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-input bg-bg-raised border border-border-default text-text-primary text-sm placeholder:text-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="h-9 px-3 rounded-input bg-bg-raised border border-border-default text-text-primary text-sm focus:border-accent outline-none cursor-pointer"
              >
                <option value="date">Sort by Date</option>
                <option value="duration">Sort by Duration</option>
                <option value="type">Sort by Type</option>
              </select>
            </div>

            {filteredInterventions.length === 0 ? (
              <div className="text-center py-16 bg-bg-raised rounded-card border border-border-default">
                <Target className="w-12 h-12 text-text-tertiary mx-auto mb-3" />
                <h3 className="text-text-primary font-medium">No interventions found</h3>
                <p className="text-text-secondary text-sm mt-1">All caught up! Take a moment to breathe.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredInterventions.map((intervention, index) => (
                  <InterventionCard
                    key={intervention.id}
                    intervention={intervention}
                    onComplete={handleCompleteIntervention}
                    onDismiss={handleDismissIntervention}
                    style={{ animationDelay: `${Math.min(index * 50, 200)}ms` }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-2xl font-semibold text-text-primary tracking-tight">Dashboard</h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard 
                icon={CheckCircle2} 
                label="Completed" 
                value={completedCount} 
                subtext="interventions"
              />
              <StatCard 
                icon={Target} 
                label="Completion Rate" 
                value={`${completionRate}%`} 
                subtext="this week"
              />
              <StatCard 
                icon={Clock} 
                label="Time Saved" 
                value={`${totalTimeSaved}m`} 
                subtext="vs doomscrolling"
              />
              <StatCard 
                icon={Zap} 
                label="Current Streak" 
                value={streakData.current} 
                subtext="days"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StreakCalendar 
                activeDates={streakData.activeDates} 
                currentStreak={streakData.current} 
              />
              
              <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-5">
                <h3 className="font-medium text-text-primary text-sm mb-4">Risk Analysis</h3>
                <div className="space-y-3">
                  {patterns.map((pattern, index) => (
                    <div key={pattern.domain} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-2 h-2 rounded-full',
                          pattern.riskLevel === 'high' && 'bg-error',
                          pattern.riskLevel === 'medium' && 'bg-warning',
                          pattern.riskLevel === 'low' && 'bg-success'
                        )} />
                        <span className="text-text-secondary text-sm">{pattern.domain}</span>
                      </div>
                      <span className="text-text-primary text-sm font-variant-numeric">{pattern.visits}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-5">
              <h3 className="font-medium text-text-primary text-sm mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {interventions.slice(0, 5).map((intervention) => (
                  <div key={intervention.id} className="flex items-center justify-between py-2 border-b border-border-default last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        intervention.completed ? 'bg-success' : 'bg-warning'
                      )} />
                      <span className="text-text-primary text-sm">{intervention.title}</span>
                    </div>
                    <span className="text-text-tertiary text-xs">
                      {format(new Date(intervention.createdAt), 'MMM d')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-in max-w-2xl">
            <h1 className="text-2xl font-semibold text-text-primary tracking-tight">Settings</h1>
            
            <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-5 space-y-4">
              <h2 className="font-medium text-text-primary text-sm">Appearance</h2>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {darkMode ? <Moon className="w-4 h-4 text-text-secondary" /> : <Sun className="w-4 h-4 text-text-secondary" />}
                  <span className="text-text-secondary text-sm">Dark Mode</span>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative',
                    darkMode ? 'bg-accent' : 'bg-bg-base'
                  )}
                >
                  <div className={cn(
                    'absolute top-1 w-4 h-4 rounded-full bg-white transition-all',
                    darkMode ? 'left-6' : 'left-1'
                  )} />
                </button>
              </div>
            </div>

            <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-5 space-y-4">
              <h2 className="font-medium text-text-primary text-sm">Profile</h2>
              <div>
                <label className="block text-text-secondary text-xs mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full h-9 px-3 rounded-input bg-bg-base border border-border-default text-text-primary text-sm focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none"
                />
              </div>
              <button
                onClick={handleExportData}
                className="h-9 px-4 rounded-button border border-border-default hover:bg-bg-hover text-text-secondary hover:text-text-primary text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export Data
              </button>
            </div>

            <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-medium text-text-primary text-sm">Whitelist</h2>
                <span className="text-text-tertiary text-xs">{whitelist.length} domains</span>
              </div>
              
              <form onSubmit={handleAddWhitelist} className="space-y-3">
                <div>
                  <label className="block text-text-secondary text-xs mb-1.5">Domain</label>
                  <input
                    type="text"
                    placeholder="e.g., github.com"
                    value={whitelistForm.domain}
                    onChange={(e) => setWhitelistForm({ ...whitelistForm, domain: e.target.value })}
                    className={cn(
                      'w-full h-9 px-3 rounded-input bg-bg-base border text-text-primary text-sm placeholder:text-text-tertiary outline-none transition-all',
                      formErrors.domain ? 'border-error focus:ring-2 focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/15'
                    )}
                  />
                  {formErrors.domain && (
                    <p className="text-error text-xs mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {formErrors.domain}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-text-secondary text-xs mb-1.5">Reason for Whitelist</label>
                  <input
                    type="text"
                    placeholder="e.g., Work research and documentation"
                    value={whitelistForm.reason}
                    onChange={(e) => setWhitelistForm({ ...whitelistForm, reason: e.target.value })}
                    className={cn(
                      'w-full h-9 px-3 rounded-input bg-bg-base border text-text-primary text-sm placeholder:text-text-tertiary outline-none transition-all',
                      formErrors.reason ? 'border-error focus:ring-2 focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/15'
                    )}
                  />
                  {formErrors.reason && (
                    <p className="text-error text-xs mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {formErrors.reason}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-button bg-accent hover:bg-accent-hover text-white text-sm font-medium flex items-center gap-2 shadow-lg shadow-accent/25 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Domain
                </button>
              </form>

              <div className="space-y-2 pt-4 border-t border-border-default">
                {whitelist.length === 0 ? (
                  <div className="text-center py-8">
                    <Shield className="w-8 h-8 text-text-tertiary mx-auto mb-2" />
                    <p className="text-text-secondary text-sm">No whitelisted domains</p>
                    <p className="text-text-tertiary text-xs mt-1">Add domains you use for intentional work</p>
                  </div>
                ) : (
                  whitelist.map((item) => (
                    <div 
                      key={item.id} 
                      className="flex items-start justify-between py-3 border-b border-border-default last:border-0 group"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-text-primary text-sm font-medium truncate">{item.domain}</p>
                        <p className="text-text-tertiary text-xs mt-0.5 truncate">{item.reason}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteWhitelist(item.id)}
                        className="ml-2 p-1.5 rounded-button text-text-tertiary hover:text-error hover:bg-error/10 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-card shadow-lg backdrop-blur-xl border text-sm font-medium animate-slide-up',
              toast.type === 'success' && 'bg-success/10 border-success/20 text-success',
              toast.type === 'error' && 'bg-error/10 border-error/20 text-error',
              toast.type === 'info' && 'bg-bg-raised border-border-default text-text-primary'
            )}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4" />}
            {toast.type === 'info' && <Clock className="w-4 h-4" />}
            {toast.message}
            <button 
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="ml-2 hover:opacity-70"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext }: { icon: any; label: string; value: string | number; subtext: string }) {
  return (
    <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-4 hover:bg-bg-hover transition-colors">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4 text-accent" />
        <span className="text-text-tertiary text-xs">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold text-text-primary font-variant-numeric">{value}</span>
        <span className="text-text-tertiary text-xs">{subtext}</span>
      </div>
    </div>
  );
}
import { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { 
  Plus, FileText, LogOut, Loader2, 
  FolderOpen, Download, FileDown, Edit, Trash2,
  LayoutTemplate, User, Clock, Sparkles, CreditCard, Crown, Search,
  Briefcase, Send, Eye, Calendar, ChevronDown, ChevronRight, ArrowUpDown,
  Wallet, ArrowUpCircle, ArrowDownCircle, RefreshCw, TrendingUp, TrendingDown
} from "lucide-react";
import { toast } from "sonner";
import { templates, TemplateConfig, allLayouts, LayoutType } from "@/lib/templates";
import { ResumeData } from "@/lib/schema";
import { ModernTemplate } from "@/components/templates/modern";
import { ClassicTemplate } from "@/components/templates/classic";
import { MinimalTemplate } from "@/components/templates/minimal";
import { ExecutiveTemplate } from "@/components/templates/executive";
import { CreativeTemplate } from "@/components/templates/creative";
import { ProfessionalTemplate } from "@/components/templates/professional";
import { ElegantTemplate } from "@/components/templates/elegant";
import { TechTemplate } from "@/components/templates/tech";
import { CorporateTemplate } from "@/components/templates/corporate";
import { AcademicTemplate } from "@/components/templates/academic";
import { SimpleTemplate } from "@/components/templates/simple";
import { BoldTemplate } from "@/components/templates/bold";
import { StylishTemplate } from "@/components/templates/stylish";
import { CompactTemplate } from "@/components/templates/compact";
import { SidebarTemplate } from "@/components/templates/sidebar";
import { TimelineTemplate } from "@/components/templates/timeline";
import { InfographicTemplate } from "@/components/templates/infographic";
import { CleanTemplate } from "@/components/templates/clean";
import { GradientTemplate } from "@/components/templates/gradient";
import { SharpTemplate } from "@/components/templates/sharp";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const previewData: ResumeData = {
  personal: {
    fullName: "Alex Morgan",
    title: "Product Designer",
    email: "alex@example.com",
    phone: "+1 555 0123",
    location: "San Francisco",
    summary: "Creative designer with 6+ years of experience building digital products.",
    website: "alex.design",
  },
  experience: [
    {
      id: "1",
      company: "TechFlow",
      role: "Senior Designer",
      date: "2021-Pres",
      description: "Leading design system initiative and overseeing UX.",
    },
  ],
  education: [
    {
      id: "1",
      school: "Design Institute",
      degree: "BFA Design",
      date: "2018",
      description: "",
    },
  ],
  skills: [
    { id: "1", name: "UI/UX" },
    { id: "2", name: "Figma" },
    { id: "3", name: "React" },
  ],
};

const MiniPreview = ({ template }: { template: TemplateConfig }) => {
  const props = {
    data: previewData,
    color: template.color,
    font: template.font,
  };

  const renderTemplate = () => {
    switch (template.layout as LayoutType) {
      case "modern": return <ModernTemplate {...props} />;
      case "classic": return <ClassicTemplate {...props} />;
      case "minimal": return <MinimalTemplate {...props} />;
      case "executive": return <ExecutiveTemplate {...props} />;
      case "creative": return <CreativeTemplate {...props} />;
      case "professional": return <ProfessionalTemplate {...props} />;
      case "elegant": return <ElegantTemplate {...props} />;
      case "tech": return <TechTemplate {...props} />;
      case "corporate": return <CorporateTemplate {...props} />;
      case "academic": return <AcademicTemplate {...props} />;
      case "simple": return <SimpleTemplate {...props} />;
      case "bold": return <BoldTemplate {...props} />;
      case "stylish": return <StylishTemplate {...props} />;
      case "compact": return <CompactTemplate {...props} />;
      case "sidebar": return <SidebarTemplate {...props} />;
      case "timeline": return <TimelineTemplate {...props} />;
      case "infographic": return <InfographicTemplate {...props} />;
      case "clean": return <CleanTemplate {...props} />;
      case "gradient": return <GradientTemplate {...props} />;
      case "sharp": return <SharpTemplate {...props} />;
      default: return <ModernTemplate {...props} />;
    }
  };

  return (
    <div className="w-[200%] h-[200%] origin-top-left scale-[0.5] pointer-events-none select-none bg-white overflow-hidden">
      {renderTemplate()}
    </div>
  );
};

interface UserData {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
}

interface Resume {
  id: string;
  title: string;
  templateId: string;
  data: string;
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionInfo {
  hasSubscription: boolean;
  subscription?: {
    id: string;
    planName: string;
    planPrice: number;
    downloadsRemaining: number;
    downloadsUsed: number;
    downloadLimit: number;
    hasWatermark: boolean;
    allowWordExport: boolean;
    startDate: string;
    endDate: string | null;
  };
  defaultPlan?: {
    id: string;
    name: string;
    downloadLimit: number;
    hasWatermark: boolean;
    allowWordExport: boolean;
  };
  expired?: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  downloadLimit: number;
  validityDays: number;
  hasWatermark: boolean;
  allowWordExport: boolean;
}

interface Project {
  id: string;
  assignmentId: string;
  title: string;
  subject: string;
  documentType: string;
  numberOfPages: number;
  englishLevel: string;
  referencingStyle: string;
  deadline: string;
  description: string | null;
  status: string;
  assignmentStatus: string;
  sPayment: string | null;
  quotedAmount: number | null;
  quoteStatus: string | null;
  discountApplied: number | null;
  createdAt: string;
  updatedAt: string;
}

interface StudentPlan {
  id: string;
  name: string;
  description: string | null;
  monthlyFee: number;
  validityDays: number;
  isActive: boolean;
}

interface StudentPlanSubscriptionInfo {
  hasSubscription: boolean;
  subscription?: {
    id: string;
    planId: string;
    planName: string;
    startDate: string;
    endDate: string | null;
    isActive: boolean;
  };
  plan?: StudentPlan;
}

interface WalletInfo {
  id: string;
  balance: number;
  totalDeposited: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

interface WalletTransaction {
  id: string;
  walletId: string;
  type: 'deposit' | 'charge' | 'refund' | 'admin_adjust';
  amount: number;
  balanceAfter: number;
  projectId: string | null;
  reference: string | null;
  description: string | null;
  createdBy: string | null;
  createdAt: string;
}

export default function Dashboard() {
  const [_, setLocation] = useLocation();
  const [user, setUser] = useState<UserData | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("resumes");
  const [deleteResumeId, setDeleteResumeId] = useState<string | null>(null);
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([]);
  const [studentPlanSubscription, setStudentPlanSubscription] = useState<StudentPlanSubscriptionInfo | null>(null);
  const [availableStudentPlans, setAvailableStudentPlans] = useState<StudentPlan[]>([]);
  const [templateSearch, setTemplateSearch] = useState("");
  const [templateCategory, setTemplateCategory] = useState<string>("all");
  const [projectsExpanded, setProjectsExpanded] = useState(false);
  const [projectSortField, setProjectSortField] = useState<"assignmentId" | "deadline">("deadline");
  const [projectSortDir, setProjectSortDir] = useState<"asc" | "desc">("desc");
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>([]);
  const [walletLoading, setWalletLoading] = useState(false);

  const filteredTemplates = useMemo(() => {
    return templates.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
        t.layout.toLowerCase().includes(templateSearch.toLowerCase());
      const matchesCategory = templateCategory === "all" || t.layout === templateCategory;
      return matchesSearch && matchesCategory;
    });
  }, [templateSearch, templateCategory]);

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      if (projectSortField === "assignmentId") {
        return projectSortDir === "asc" 
          ? a.assignmentId.localeCompare(b.assignmentId)
          : b.assignmentId.localeCompare(a.assignmentId);
      } else {
        const dateA = new Date(a.deadline).getTime();
        const dateB = new Date(b.deadline).getTime();
        return projectSortDir === "asc" ? dateA - dateB : dateB - dateA;
      }
    });
  }, [projects, projectSortField, projectSortDir]);

  useEffect(() => {
    checkAuth();
    fetchResumes();
    fetchProjects();
    fetchSubscription();
    fetchPlans();
    fetchStudentPlanSubscription();
    fetchStudentPlans();
    fetchWallet();

    // Check for tab query param
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
      // Auto-expand My Projects if landing on a project tab
      if (tab === "projects-post" || tab === "projects-view") {
        setProjectsExpanded(true);
      }
    }
  }, []);

  // Auto-expand My Projects submenu when activeTab is a project tab
  useEffect(() => {
    if (activeTab === "projects-post" || activeTab === "projects-view") {
      setProjectsExpanded(true);
    }
  }, [activeTab]);

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        if (data.needsRegistration) {
          setLocation("/login");
          return;
        }
        setUser(data.user);
      } else {
        setLocation("/login");
      }
    } catch (error) {
      setLocation("/login");
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    try {
      const response = await fetch("/api/resumes");
      if (response.ok) {
        const data = await response.json();
        setResumes(data.resumes);
      }
    } catch (error) {
      console.error("Failed to fetch resumes:", error);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/projects");
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects);
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    }
  };

  const fetchSubscription = async () => {
    try {
      const response = await fetch("/api/subscription");
      if (response.ok) {
        const data = await response.json();
        setSubscription(data);
      }
    } catch (error) {
      console.error("Failed to fetch subscription:", error);
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await fetch("/api/plans");
      if (response.ok) {
        const data = await response.json();
        setAvailablePlans(data.plans);
      }
    } catch (error) {
      console.error("Failed to fetch plans:", error);
    }
  };

  const fetchStudentPlanSubscription = async () => {
    try {
      const response = await fetch("/api/my-plan-subscription");
      if (response.ok) {
        const data = await response.json();
        setStudentPlanSubscription(data);
      }
    } catch (error) {
      console.error("Failed to fetch student plan subscription:", error);
    }
  };

  const fetchStudentPlans = async () => {
    try {
      const response = await fetch("/api/student-plans");
      if (response.ok) {
        const data = await response.json();
        setAvailableStudentPlans(data.plans);
      }
    } catch (error) {
      console.error("Failed to fetch student plans:", error);
    }
  };

  const fetchWallet = async () => {
    setWalletLoading(true);
    try {
      const response = await fetch("/api/wallet");
      if (response.ok) {
        const data = await response.json();
        setWalletInfo(data.wallet);
        setWalletTransactions(data.transactions);
      }
    } catch (error) {
      console.error("Failed to fetch wallet:", error);
    } finally {
      setWalletLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      setLocation("/");
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  const handleDeleteResume = async (id: string) => {
    try {
      const response = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("Resume deleted");
        setResumes(resumes.filter(r => r.id !== id));
      } else {
        toast.error("Failed to delete resume");
      }
    } catch (error) {
      toast.error("Failed to delete resume");
    }
    setDeleteResumeId(null);
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const response = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("Project deleted");
        setProjects(projects.filter(p => p.id !== id));
      } else {
        toast.error("Failed to delete project");
      }
    } catch (error) {
      toast.error("Failed to delete project");
    }
    setDeleteProjectId(null);
  };

  const handleDownload = (resumeId: string, format: "pdf" | "docx") => {
    setLocation(`/build?resume=${resumeId}&download=${format}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getTemplateName = (templateId: string) => {
    const parts = templateId.split("-");
    if (parts.length >= 2) {
      return parts[0].charAt(0).toUpperCase() + parts[0].slice(1) + " - " + parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
    }
    return templateId;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const sidebarItems = [
    { id: "resumes", icon: FolderOpen, label: "My Resumes" },
    { id: "wallet", icon: Wallet, label: "My Wallet" },
    { id: "downloads", icon: Download, label: "Downloads" },
    { id: "subscription", icon: CreditCard, label: "Subscription" },
    { id: "templates", icon: LayoutTemplate, label: "Templates" },
    { id: "profile", icon: User, label: "Profile" },
  ];

  const toggleProjectSort = (field: "assignmentId" | "deadline") => {
    if (projectSortField === field) {
      setProjectSortDir(projectSortDir === "asc" ? "desc" : "asc");
    } else {
      setProjectSortField(field);
      setProjectSortDir("asc");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 fixed left-0 top-0 h-full z-20 flex flex-col">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20">
              R
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">ResuMake</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {/* My Resumes */}
          <button
            onClick={() => setActiveTab("resumes")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
              activeTab === "resumes" 
                ? "bg-primary/10 text-primary font-semibold" 
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
            data-testid="nav-resumes"
          >
            <FolderOpen className="w-5 h-5" />
            <span className="font-medium">My Resumes</span>
          </button>

          {/* My Projects - Expandable */}
          <div>
            <button
              onClick={() => setProjectsExpanded(!projectsExpanded)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors text-left ${
                activeTab === "projects-post" || activeTab === "projects-view"
                  ? "bg-primary/10 text-primary font-semibold" 
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
              data-testid="nav-projects"
            >
              <div className="flex items-center gap-3">
                <Briefcase className="w-5 h-5" />
                <span className="font-medium">My Projects</span>
              </div>
              {projectsExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
            
            {projectsExpanded && (
              <div className="ml-6 mt-1 space-y-1">
                <button
                  onClick={() => setActiveTab("projects-post")}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left text-sm ${
                    activeTab === "projects-post"
                      ? "bg-primary/10 text-primary font-semibold" 
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                  data-testid="nav-projects-post"
                >
                  <Send className="w-4 h-4" />
                  <span>Post Project</span>
                </button>
                <button
                  onClick={() => setActiveTab("projects-view")}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left text-sm ${
                    activeTab === "projects-view"
                      ? "bg-primary/10 text-primary font-semibold" 
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                  data-testid="nav-projects-view"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Projects</span>
                </button>
              </div>
            )}
          </div>

          {/* Other sidebar items */}
          {sidebarItems.slice(1).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                activeTab === item.id 
                  ? "bg-primary/10 text-primary font-semibold" 
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <Link href="/templates">
            <Button className="w-full shadow-lg shadow-primary/20" size="lg">
              <Plus className="w-5 h-5 mr-2" /> Create Resume
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 ml-64">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
          <div className="px-8 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {activeTab === "resumes" && "My Resumes"}
                {activeTab === "projects-post" && "Post New Project"}
                {activeTab === "projects-view" && "View Projects"}
                {activeTab === "wallet" && "My Wallet"}
                {activeTab === "downloads" && "Download Resumes"}
                {activeTab === "subscription" && "My Subscription"}
                {activeTab === "templates" && "Choose a Template"}
                {activeTab === "profile" && "Profile Settings"}
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                {activeTab === "resumes" && `${resumes.length} resume${resumes.length !== 1 ? 's' : ''} created`}
                {activeTab === "projects-post" && "Submit your assignment details"}
                {activeTab === "projects-view" && `${projects.length} project${projects.length !== 1 ? 's' : ''} posted`}
                {activeTab === "wallet" && "Track your balance and transaction history"}
                {activeTab === "downloads" && "Download your resumes as PDF or Word"}
                {activeTab === "subscription" && "Manage your subscription plan"}
                {activeTab === "templates" && "400+ professional templates to choose from"}
                {activeTab === "profile" && "Manage your account settings"}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right mr-2">
                <p className="text-sm font-medium text-slate-900">{user?.name || "User"}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="p-8">
          {activeTab === "resumes" && (
            <>
              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <Card 
                  className="bg-gradient-to-br from-primary to-blue-600 text-white border-0 hover:shadow-xl transition-shadow cursor-pointer" 
                  onClick={() => setLocation("/templates")}
                  data-testid="card-create-resume"
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Plus className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Create Resume</h3>
                      <p className="text-blue-100 text-sm">Start from 100+ templates</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card 
                  className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0 hover:shadow-xl transition-shadow cursor-pointer" 
                  onClick={() => setActiveTab("downloads")}
                  data-testid="card-download-pdf"
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Download className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Download PDF</h3>
                      <p className="text-emerald-100 text-sm">High-quality export</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card 
                  className="bg-gradient-to-br from-violet-500 to-purple-600 text-white border-0 hover:shadow-xl transition-shadow cursor-pointer" 
                  onClick={() => setActiveTab("downloads")}
                  data-testid="card-download-word"
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <FileDown className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Download Word</h3>
                      <p className="text-violet-100 text-sm">Editable .docx format</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Resumes Grid */}
              {resumes.length === 0 ? (
                <Card className="border-dashed border-2 border-slate-300 bg-white">
                  <CardContent className="flex flex-col items-center justify-center py-20">
                    <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mb-6">
                      <FileText className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-2">No resumes yet</h3>
                    <p className="text-slate-500 mb-8 text-center max-w-md">
                      Get started by creating your first professional resume. Choose from our collection of 100+ templates.
                    </p>
                    <div className="flex gap-4">
                      <Link href="/templates">
                        <Button size="lg" className="shadow-lg shadow-primary/20">
                          <Sparkles className="w-5 h-5 mr-2" /> Create Your First Resume
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {resumes.map((resume) => (
                    <Card key={resume.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden bg-white" data-testid={`card-resume-${resume.id}`}>
                      <div className="aspect-[1/1.2] bg-gradient-to-br from-slate-100 to-slate-50 relative flex items-center justify-center border-b">
                        <FileText className="w-16 h-16 text-slate-300" />
                        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/5 transition-colors" />
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-bold text-slate-900 text-lg mb-1 truncate">{resume.title}</h3>
                        <div className="flex items-center gap-1 text-slate-500 text-sm mb-4">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Updated {new Date(resume.updatedAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="default" className="flex-1" asChild>
                            <Link href={`/build?resume=${resume.id}`}>
                              <Edit className="w-4 h-4 mr-2" /> Edit
                            </Link>
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => handleDownload(resume.id, "pdf")}
                            title="Download PDF"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => setDeleteResumeId(resume.id)}
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "projects-post" && (
            <>
              {/* Post Project Action */}
              <div className="mb-8">
                <Card 
                  className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0 hover:shadow-xl transition-shadow cursor-pointer max-w-md" 
                  onClick={() => setLocation("/post-project")}
                  data-testid="card-post-project"
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Send className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Post New Project</h3>
                      <p className="text-orange-100 text-sm">Submit your assignment details</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-white">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center mb-6">
                    <Send className="w-10 h-10 text-amber-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">Ready to post a project?</h3>
                  <p className="text-slate-500 mb-8 text-center max-w-md">
                    Click the button above to submit your assignment details. Our experts will help you with your academic work.
                  </p>
                  <Button 
                    size="lg" 
                    className="shadow-lg bg-amber-500 hover:bg-amber-600"
                    onClick={() => setLocation("/post-project")}
                  >
                    <Send className="w-5 h-5 mr-2" /> Start Posting
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "projects-view" && (
            <>
              <Card className="bg-white">
                <CardContent className="p-0">
                  <div className="rounded-lg border overflow-hidden overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50">
                          <TableHead 
                            className="font-semibold cursor-pointer hover:bg-slate-100"
                            onClick={() => toggleProjectSort("assignmentId")}
                          >
                            <div className="flex items-center gap-1">
                              Assignment Id
                              <ArrowUpDown className="w-4 h-4 text-slate-400" />
                            </div>
                          </TableHead>
                          <TableHead className="font-semibold">Assignment Title</TableHead>
                          <TableHead className="font-semibold">Subject</TableHead>
                          <TableHead 
                            className="font-semibold cursor-pointer hover:bg-slate-100"
                            onClick={() => toggleProjectSort("deadline")}
                          >
                            <div className="flex items-center gap-1">
                              Deadline
                              <ArrowUpDown className="w-4 h-4 text-slate-400" />
                            </div>
                          </TableHead>
                          <TableHead className="font-semibold">Payment</TableHead>
                          <TableHead className="font-semibold">Pay Status</TableHead>
                          <TableHead className="font-semibold">Status</TableHead>
                          <TableHead className="font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {projects.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center py-16">
                              <div className="flex flex-col items-center">
                                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                                  <Briefcase className="w-8 h-8 text-slate-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-700 mb-2">No projects yet</h3>
                                <p className="text-slate-500 mb-4 text-sm">Post your first project to see it here</p>
                                <Button 
                                  size="sm" 
                                  className="bg-amber-500 hover:bg-amber-600"
                                  onClick={() => {
                                    setProjectsExpanded(true);
                                    setActiveTab("projects-post");
                                  }}
                                >
                                  <Send className="w-4 h-4 mr-2" /> Post Project
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : (
                          sortedProjects.map((project) => (
                            <TableRow 
                              key={project.id} 
                              className="hover:bg-slate-50" 
                              data-testid={`row-project-${project.id}`}
                            >
                              <TableCell className="font-mono text-sm">
                                {project.assignmentId}
                              </TableCell>
                              <TableCell className="font-medium">
                                {project.title}
                              </TableCell>
                              <TableCell className="text-slate-600">
                                {project.subject}
                              </TableCell>
                              <TableCell className="text-slate-600">
                                {new Date(project.deadline).toLocaleDateString("en-US", {
                                  month: "numeric",
                                  day: "numeric",
                                  year: "numeric",
                                  hour: "numeric",
                                  minute: "2-digit",
                                  hour12: true
                                })}
                              </TableCell>
                              <TableCell className="text-slate-600">
                                {project.sPayment || "0"}
                              </TableCell>
                              <TableCell>
                                <span className={
                                  project.status === "Paid" ? "text-green-600" :
                                  "text-slate-600"
                                }>
                                  {project.status}
                                </span>
                              </TableCell>
                              <TableCell>
                                <span className={
                                  project.assignmentStatus === "Accepted" ? "text-emerald-600 font-medium" :
                                  project.assignmentStatus === "Completed" ? "text-emerald-600" :
                                  project.assignmentStatus === "In-Progress" ? "text-blue-600" :
                                  project.assignmentStatus === "Change Order" ? "text-orange-600" :
                                  project.assignmentStatus === "Cancelled" ? "text-red-600" :
                                  "text-slate-600"
                                }>
                                  {project.assignmentStatus}
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-purple-600 border-purple-200 hover:bg-purple-50"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toast.info("Chat feature coming soon");
                                    }}
                                  >
                                    Chat
                                  </Button>
                                  {project.assignmentStatus === "Accepted" && (
                                    <Button
                                      size="sm"
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                      onClick={async (e) => {
                                        e.stopPropagation();
                                        try {
                                          const res = await fetch(`/api/projects/${project.id}/submissions`);
                                          if (res.ok) {
                                            const data = await res.json();
                                            const acceptedSubmission = data.submissions?.find((s: any) => s.status === "accepted");
                                            if (acceptedSubmission && acceptedSubmission.files?.length > 0) {
                                              acceptedSubmission.files.forEach((file: any) => {
                                                const link = document.createElement('a');
                                                link.href = file.fileUrl;
                                                link.download = file.fileName;
                                                link.target = '_blank';
                                                document.body.appendChild(link);
                                                link.click();
                                                document.body.removeChild(link);
                                              });
                                              toast.success("Solution files downloaded!");
                                            } else {
                                              toast.info("No solution files available yet");
                                            }
                                          } else {
                                            toast.error("Failed to fetch solution files");
                                          }
                                        } catch (error) {
                                          console.error("Error downloading solution:", error);
                                          toast.error("Error downloading solution");
                                        }
                                      }}
                                      data-testid={`button-download-solution-${project.id}`}
                                    >
                                      <Download className="w-4 h-4 mr-1" /> Solution
                                    </Button>
                                  )}
                                  {project.status !== "Paid" && project.status !== "Completed" && project.assignmentStatus !== "Accepted" && (
                                    <Button
                                      size="sm"
                                      className="bg-purple-600 hover:bg-purple-700 text-white"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toast.info("Payment feature coming soon");
                                      }}
                                    >
                                      Pay Now
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "wallet" && (
            <>
              {/* Wallet Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-emerald-100 text-sm font-medium">Current Balance</p>
                        <p className="text-3xl font-bold mt-1">
                          {walletInfo ? `${walletInfo.balance.toFixed(2)} AED` : "0.00 AED"}
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                        <Wallet className="w-7 h-7" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium">Total Deposited</p>
                        <p className="text-3xl font-bold mt-1">
                          {walletInfo ? `${walletInfo.totalDeposited.toFixed(2)} AED` : "0.00 AED"}
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                        <TrendingUp className="w-7 h-7" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm font-medium">Total Spent</p>
                        <p className="text-3xl font-bold mt-1">
                          {walletInfo ? `${walletInfo.totalSpent.toFixed(2)} AED` : "0.00 AED"}
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                        <TrendingDown className="w-7 h-7" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Plan Info Banner */}
              {studentPlanSubscription?.hasSubscription && studentPlanSubscription.plan && (
                <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200 mb-6">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Crown className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-purple-900">{studentPlanSubscription.plan.name} Plan</p>
                        <p className="text-sm text-purple-600">Your current pricing tier</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="border-purple-300 text-purple-700 hover:bg-purple-100" onClick={() => setActiveTab("subscription")}>
                      View Plan Details
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Transaction History */}
              <Card className="bg-white">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Transaction History
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchWallet}
                    disabled={walletLoading}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${walletLoading ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  {walletLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : walletTransactions.length === 0 ? (
                    <div className="text-center py-12">
                      <Wallet className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-slate-700 mb-2">No transactions yet</h3>
                      <p className="text-slate-500">Your transaction history will appear here once you make your first transaction.</p>
                    </div>
                  ) : (
                    <div className="rounded-lg border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-slate-50">
                            <TableHead className="font-semibold">Type</TableHead>
                            <TableHead className="font-semibold">Description</TableHead>
                            <TableHead className="font-semibold text-right">Amount</TableHead>
                            <TableHead className="font-semibold text-right">Balance After</TableHead>
                            <TableHead className="font-semibold">Date</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {walletTransactions.map((tx) => (
                            <TableRow key={tx.id} className="hover:bg-slate-50" data-testid={`row-transaction-${tx.id}`}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {tx.type === 'deposit' && (
                                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                                      <ArrowDownCircle className="w-4 h-4 text-emerald-600" />
                                    </div>
                                  )}
                                  {tx.type === 'charge' && (
                                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                      <ArrowUpCircle className="w-4 h-4 text-red-600" />
                                    </div>
                                  )}
                                  {tx.type === 'refund' && (
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                      <RefreshCw className="w-4 h-4 text-blue-600" />
                                    </div>
                                  )}
                                  {tx.type === 'admin_adjust' && (
                                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                      <Sparkles className="w-4 h-4 text-purple-600" />
                                    </div>
                                  )}
                                  <Badge variant={
                                    tx.type === 'deposit' ? 'default' :
                                    tx.type === 'charge' ? 'destructive' :
                                    tx.type === 'refund' ? 'secondary' :
                                    'outline'
                                  } className={
                                    tx.type === 'deposit' ? 'bg-emerald-100 text-emerald-800' :
                                    tx.type === 'charge' ? 'bg-red-100 text-red-800' :
                                    tx.type === 'refund' ? 'bg-blue-100 text-blue-800' :
                                    'bg-purple-100 text-purple-800'
                                  }>
                                    {tx.type === 'deposit' ? 'Deposit' :
                                     tx.type === 'charge' ? 'Charge' :
                                     tx.type === 'refund' ? 'Refund' :
                                     'Adjustment'}
                                  </Badge>
                                </div>
                              </TableCell>
                              <TableCell className="text-slate-600 max-w-xs truncate">
                                {tx.description || "-"}
                              </TableCell>
                              <TableCell className={`text-right font-semibold ${tx.amount >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                {tx.amount >= 0 ? '+' : ''}{tx.amount.toFixed(2)} AED
                              </TableCell>
                              <TableCell className="text-right text-slate-600">
                                {tx.balanceAfter.toFixed(2)} AED
                              </TableCell>
                              <TableCell className="text-slate-500 text-sm">
                                {new Date(tx.createdAt).toLocaleString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "downloads" && (
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5 text-primary" />
                  All Your Resumes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {resumes.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-700 mb-2">No resumes to download</h3>
                    <p className="text-slate-500 mb-6">Create your first resume to see it here.</p>
                    <Link href="/templates">
                      <Button>
                        <Plus className="w-4 h-4 mr-2" /> Create Resume
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50">
                          <TableHead className="font-semibold">Resume Title</TableHead>
                          <TableHead className="font-semibold">Template</TableHead>
                          <TableHead className="font-semibold">Created</TableHead>
                          <TableHead className="font-semibold">Last Updated</TableHead>
                          <TableHead className="font-semibold text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {resumes.map((resume) => (
                          <TableRow key={resume.id} className="hover:bg-slate-50" data-testid={`row-resume-${resume.id}`}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                  <FileText className="w-5 h-5 text-primary" />
                                </div>
                                <span>{resume.title}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                {getTemplateName(resume.templateId)}
                              </span>
                            </TableCell>
                            <TableCell className="text-slate-600">
                              {formatDate(resume.createdAt)}
                            </TableCell>
                            <TableCell className="text-slate-600">
                              {formatDate(resume.updatedAt)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-center gap-2">
                                <Button 
                                  size="sm" 
                                  variant="default"
                                  onClick={() => handleDownload(resume.id, "pdf")}
                                  className="bg-emerald-600 hover:bg-emerald-700"
                                  data-testid={`button-download-pdf-${resume.id}`}
                                >
                                  <Download className="w-4 h-4 mr-1" /> PDF
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="default"
                                  onClick={() => handleDownload(resume.id, "docx")}
                                  className="bg-violet-600 hover:bg-violet-700"
                                  data-testid={`button-download-word-${resume.id}`}
                                >
                                  <FileDown className="w-4 h-4 mr-1" /> Word
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  asChild
                                >
                                  <Link href={`/build?resume=${resume.id}`}>
                                    <Edit className="w-4 h-4" />
                                  </Link>
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "subscription" && (
            <div className="space-y-6">
              {subscription?.hasSubscription ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Crown className="w-5 h-5 text-amber-500" />
                      Current Plan: {subscription.subscription?.planName}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-sm text-slate-500 mb-1">Downloads Used</p>
                        <p className="text-2xl font-bold text-slate-800">
                          {subscription.subscription?.downloadsUsed} / {subscription.subscription?.downloadLimit}
                        </p>
                        <Progress 
                          value={((subscription.subscription?.downloadsUsed || 0) / (subscription.subscription?.downloadLimit || 1)) * 100}
                          className="h-2 mt-2"
                        />
                      </div>
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-sm text-slate-500 mb-1">Remaining Downloads</p>
                        <p className="text-2xl font-bold text-emerald-600">
                          {subscription.subscription?.downloadsRemaining}
                        </p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-sm text-slate-500 mb-1">Expires</p>
                        <p className="text-2xl font-bold text-slate-800">
                          {subscription.subscription?.endDate 
                            ? new Date(subscription.subscription.endDate).toLocaleDateString()
                            : "Never"
                          }
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <Badge variant={subscription.subscription?.hasWatermark ? "secondary" : "default"} className={!subscription.subscription?.hasWatermark ? "bg-emerald-500" : ""}>
                          {subscription.subscription?.hasWatermark ? "Has Watermark" : "No Watermark"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={subscription.subscription?.allowWordExport ? "default" : "secondary"} className={subscription.subscription?.allowWordExport ? "bg-violet-500" : ""}>
                          {subscription.subscription?.allowWordExport ? "Word Export Enabled" : "PDF Only"}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center">
                        <Crown className="w-8 h-8 text-amber-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-800">
                          {subscription?.expired ? "Your subscription has expired" : "Get Started with Free Plan"}
                        </h3>
                        <p className="text-slate-600">
                          {subscription?.defaultPlan 
                            ? `${subscription.defaultPlan.name} plan: ${subscription.defaultPlan.downloadLimit} download${subscription.defaultPlan.downloadLimit > 1 ? 's' : ''}`
                            : "Sign up to access resume downloads"
                          }
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Available Resume Plans</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {availablePlans.map((plan) => (
                      <div
                        key={plan.id}
                        className={`rounded-xl border-2 p-6 transition-all ${
                          subscription?.subscription?.planName === plan.name
                            ? "border-primary bg-primary/5"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                        data-testid={`card-plan-${plan.id}`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-slate-800">{plan.name}</h3>
                            <p className="text-3xl font-bold text-primary mt-1">
                              {plan.price === 0 ? "Free" : `${plan.price} AED`}
                            </p>
                          </div>
                          {subscription?.subscription?.planName === plan.name && (
                            <Badge className="bg-primary">Current</Badge>
                          )}
                        </div>
                        
                        <ul className="space-y-2 text-sm text-slate-600 mb-4">
                          <li className="flex items-center gap-2">
                            <Download className="w-4 h-4 text-emerald-500" />
                            {plan.downloadLimit} resume download{plan.downloadLimit > 1 ? 's' : ''}
                          </li>
                          <li className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-blue-500" />
                            {plan.validityDays === 0 ? "Lifetime access" : `${plan.validityDays} days validity`}
                          </li>
                          <li className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-violet-500" />
                            {plan.hasWatermark ? "With watermark" : "No watermark"}
                          </li>
                          <li className="flex items-center gap-2">
                            <FileDown className="w-4 h-4 text-amber-500" />
                            {plan.allowWordExport ? "PDF + Word export" : "PDF only"}
                          </li>
                        </ul>

                        {subscription?.subscription?.planName !== plan.name && plan.price > 0 && (
                          <div className="pt-4 border-t">
                            <p className="text-xs text-slate-500 mb-2">
                              Contact admin to upgrade to this plan
                            </p>
                          </div>
                        )}
                      </div>
                    ))}

                    {availablePlans.length === 0 && (
                      <div className="col-span-2 text-center py-8 text-slate-500">
                        No plans available at the moment
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Separator className="my-8" />

              <h2 className="text-2xl font-bold text-slate-900 mb-6">Project Pricing Plans</h2>

              {studentPlanSubscription?.hasSubscription ? (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-emerald-500" />
                      Active Project Plan: {studentPlanSubscription.subscription?.planName}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-sm text-slate-500 mb-1">Monthly Fee</p>
                        <p className="text-2xl font-bold text-slate-800">
                          {studentPlanSubscription.plan?.monthlyFee} AED
                        </p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-sm text-slate-500 mb-1">Valid Until</p>
                        <p className="text-2xl font-bold text-slate-800">
                          {studentPlanSubscription.subscription?.endDate
                            ? new Date(studentPlanSubscription.subscription.endDate).toLocaleDateString()
                            : "Unlimited"
                          }
                        </p>
                      </div>
                    </div>
                    {studentPlanSubscription.plan?.description && (
                      <p className="text-slate-600 text-sm mt-2">{studentPlanSubscription.plan.description}</p>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 mb-6">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <Briefcase className="w-8 h-8 text-emerald-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-800">
                          No Active Project Plan
                        </h3>
                        <p className="text-slate-600">
                          Subscribe to a project plan to get discounted rates on your assignments.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Available Project Plans</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {availableStudentPlans.map((plan) => (
                      <div
                        key={plan.id}
                        className={`rounded-xl border-2 p-6 transition-all ${
                          studentPlanSubscription?.subscription?.planId === plan.id
                            ? "border-emerald-500 bg-emerald-50"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                        data-testid={`card-student-plan-${plan.id}`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-slate-800">{plan.name}</h3>
                            <p className="text-3xl font-bold text-emerald-600 mt-1">
                              {plan.monthlyFee} AED
                              <span className="text-sm font-normal text-slate-500">/month</span>
                            </p>
                          </div>
                          {studentPlanSubscription?.subscription?.planId === plan.id && (
                            <Badge className="bg-emerald-500">Current</Badge>
                          )}
                        </div>
                        
                        {plan.description && (
                          <p className="text-sm text-slate-600 mb-4">{plan.description}</p>
                        )}
                        
                        <ul className="space-y-2 text-sm text-slate-600 mb-4">
                          <li className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-blue-500" />
                            {plan.validityDays === 0 ? "No expiration" : `${plan.validityDays} days validity`}
                          </li>
                        </ul>

                        {studentPlanSubscription?.subscription?.planId !== plan.id && (
                          <div className="pt-4 border-t">
                            <p className="text-xs text-slate-500 mb-2">
                              Contact admin to subscribe to this plan
                            </p>
                          </div>
                        )}
                      </div>
                    ))}

                    {availableStudentPlans.length === 0 && (
                      <div className="col-span-3 text-center py-8 text-slate-500">
                        No project plans available at the moment
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "templates" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Search templates..."
                    value={templateSearch}
                    onChange={(e) => setTemplateSearch(e.target.value)}
                    className="pl-10"
                    data-testid="input-template-search"
                  />
                </div>
              </div>

              <ScrollArea className="w-full whitespace-nowrap pb-4">
                <div className="flex gap-2">
                  <Button
                    variant={templateCategory === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTemplateCategory("all")}
                    className="rounded-full"
                    data-testid="filter-all"
                  >
                    All Templates
                  </Button>
                  {allLayouts.map((layout) => (
                    <Button
                      key={layout}
                      variant={templateCategory === layout ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTemplateCategory(layout)}
                      className="rounded-full capitalize"
                      data-testid={`filter-${layout}`}
                    >
                      {layout}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredTemplates.map((template) => (
                  <Card
                    key={template.id}
                    className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group border-2 hover:border-primary"
                    onClick={() => setLocation(`/build?template=${template.id}`)}
                    data-testid={`template-card-${template.id}`}
                  >
                    <div className="aspect-[3/4] relative overflow-hidden bg-slate-100">
                      <MiniPreview template={template} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                        <Button size="sm" className="shadow-lg">
                          Use Template
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-3">
                      <p className="font-medium text-sm text-slate-800 truncate">{template.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{template.layout}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredTemplates.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                  No templates match your search criteria
                </div>
              )}

              <div className="text-center text-sm text-slate-500 pt-4">
                Showing {filteredTemplates.length} of {templates.length} templates
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-2xl">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-3xl font-bold">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{user?.name || "User"}</h3>
                      <p className="text-slate-500">{user?.email}</p>
                      {user?.phone && <p className="text-slate-500">{user?.phone}</p>}
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold text-slate-800 mb-4">Account Statistics</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-3xl font-bold text-primary">{resumes.length}</p>
                        <p className="text-slate-600 text-sm">Resumes Created</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-3xl font-bold text-emerald-600">100+</p>
                        <p className="text-slate-600 text-sm">Templates Available</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Delete Resume Confirmation Dialog */}
      <AlertDialog open={!!deleteResumeId} onOpenChange={() => setDeleteResumeId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Resume?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your resume.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteResumeId && handleDeleteResume(deleteResumeId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Project Confirmation Dialog */}
      <AlertDialog open={!!deleteProjectId} onOpenChange={() => setDeleteProjectId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your project and all associated files.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteProjectId && handleDeleteProject(deleteProjectId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

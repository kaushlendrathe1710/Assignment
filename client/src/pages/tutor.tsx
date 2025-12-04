import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  BookOpen, Clock, FileText, CheckCircle, Loader2, 
  LogOut, AlertCircle, Calendar, DollarSign, User,
  Briefcase, ArrowRight, Upload, XCircle, RefreshCw, Download,
  LayoutDashboard, FolderOpen, UserCircle, Send, Eye,
  ClipboardList, FileCheck, RotateCcw, CheckCircle2, X,
  ChevronRight, TrendingUp, Wallet, Star
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { format } from "date-fns";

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
  description?: string;
  tutorPayment?: number;
  assignmentStatus: string;
  status: string;
  createdAt: string;
  studentName?: string;
  studentEmail?: string;
  files?: any[];
}

interface Application {
  id: string;
  projectId: string;
  tutorId: string;
  status: string;
  appliedAt: string;
  project?: Project;
}

interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: string;
  tutorApproved: boolean;
  tutorSkills?: string;
  tutorBio?: string;
}

interface SolutionSubmission {
  id: string;
  projectId: string;
  version: number;
  status: string;
  rejectionReason?: string;
  submittedAt: string;
  files: { id: string; fileName: string; fileUrl: string }[];
}

type SidebarSection = "dashboard" | "projects" | "profile";
type ProjectTab = "available" | "applications" | "in-progress" | "submitted" | "revisions" | "completed";

export default function TutorDashboard() {
  const [_, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<SidebarSection>("dashboard");
  const [activeProjectTab, setActiveProjectTab] = useState<ProjectTab>("available");
  
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [inProgressProjects, setInProgressProjects] = useState<Project[]>([]);
  const [submittedProjects, setSubmittedProjects] = useState<Project[]>([]);
  const [revisionProjects, setRevisionProjects] = useState<Project[]>([]);
  const [completedProjects, setCompletedProjects] = useState<Project[]>([]);
  
  const [applying, setApplying] = useState<string | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [latestSubmission, setLatestSubmission] = useState<SolutionSubmission | null>(null);
  const [projectDetailsOpen, setProjectDetailsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    tutorSkills: "",
    tutorBio: ""
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        phone: user.phone || "",
        tutorSkills: user.tutorSkills || "",
        tutorBio: user.tutorBio || ""
      });
    }
  }, [user]);

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        if (data.user.role !== "tutor") {
          toast.error("Access denied. Tutor privileges required.");
          setLocation("/dashboard");
          return;
        }
        setUser(data.user);
        fetchAllData();
      } else {
        setLocation("/login");
      }
    } catch {
      setLocation("/login");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllData = async () => {
    try {
      const [availableRes, assignedRes, applicationsRes, changeOrderRes] = await Promise.all([
        fetch("/api/tutor/projects/available"),
        fetch("/api/tutor/projects/assigned"),
        fetch("/api/tutor/applications"),
        fetch("/api/tutor/projects/change-order")
      ]);
      
      if (availableRes.ok) {
        const data = await availableRes.json();
        setAvailableProjects(data.projects || []);
      }
      
      if (assignedRes.ok) {
        const data = await assignedRes.json();
        const projects = data.projects || [];
        setInProgressProjects(projects.filter((p: Project) => p.assignmentStatus === "In-Progress"));
        setSubmittedProjects(projects.filter((p: Project) => p.assignmentStatus === "Completed"));
        setCompletedProjects(projects.filter((p: Project) => p.assignmentStatus === "Accepted"));
      }
      
      if (applicationsRes.ok) {
        const data = await applicationsRes.json();
        setApplications(data.applications || []);
      }
      
      if (changeOrderRes.ok) {
        const data = await changeOrderRes.json();
        setRevisionProjects(data.projects || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleApply = async (projectId: string) => {
    setApplying(projectId);
    try {
      const response = await fetch(`/api/tutor/projects/${projectId}/apply`, {
        method: "POST",
      });
      
      if (response.ok) {
        toast.success("Application submitted! The admin will review and assign if selected.");
        fetchAllData();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to apply to project");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setApplying(null);
    }
  };

  const handleWithdraw = async (projectId: string) => {
    setApplying(projectId);
    try {
      const response = await fetch(`/api/tutor/projects/${projectId}/withdraw`, {
        method: "POST",
      });
      
      if (response.ok) {
        toast.success("Application withdrawn");
        fetchAllData();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to withdraw application");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setApplying(null);
    }
  };

  const handleOpenUploadDialog = async (project: Project) => {
    setSelectedProject(project);
    setSelectedFiles([]);
    setLatestSubmission(null);
    setUploadDialogOpen(true);
    
    try {
      const response = await fetch(`/api/projects/${project.id}/submissions`);
      if (response.ok) {
        const data = await response.json();
        if (data.submissions && data.submissions.length > 0) {
          setLatestSubmission(data.submissions[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
    }
  };

  const handleViewDetails = (project: Project) => {
    setSelectedProject(project);
    setProjectDetailsOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitSolution = async () => {
    if (!selectedProject || selectedFiles.length === 0) {
      toast.error("Please select at least one file to upload");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append("files", file);
      });

      const response = await fetch(`/api/tutor/projects/${selectedProject.id}/submit-solution`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        toast.success("Solution submitted successfully! Awaiting admin review.");
        setUploadDialogOpen(false);
        setSelectedProject(null);
        setSelectedFiles([]);
        fetchAllData();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to submit solution");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        toast.success("Profile updated successfully");
      } else {
        toast.error("Failed to update profile");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setLocation("/login");
    } catch {
      toast.error("Failed to logout");
    }
  };

  const getDeadlineColor = (deadline: string) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const hoursRemaining = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursRemaining < 0) return "text-red-500";
    if (hoursRemaining < 24) return "text-orange-500";
    if (hoursRemaining < 72) return "text-yellow-500";
    return "text-green-500";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In-Progress":
        return <Badge className="bg-blue-500">In Progress</Badge>;
      case "Completed":
        return <Badge className="bg-yellow-500">Pending Review</Badge>;
      case "Accepted":
        return <Badge className="bg-emerald-600">Accepted</Badge>;
      case "Change Order":
        return <Badge className="bg-orange-500">Revision Needed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getApplicationStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-yellow-500">Pending</Badge>;
      case "assigned":
        return <Badge className="bg-green-500">Assigned</Badge>;
      case "rejected":
        return <Badge className="bg-red-500">Rejected</Badge>;
      case "withdrawn":
        return <Badge variant="secondary">Withdrawn</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const pendingApplications = applications.filter(a => a.status === "pending");
  const appliedProjectIds = new Set(pendingApplications.map(a => a.projectId));

  const totalEarnings = completedProjects.reduce((sum, p) => sum + (p.tutorPayment || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user?.tutorApproved) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <Card className="max-w-md w-full bg-slate-800 border-slate-700">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-amber-600" />
            </div>
            <CardTitle className="text-white">Pending Approval</CardTitle>
            <CardDescription className="text-slate-400">
              Your tutor application is being reviewed by an admin. You'll receive access once approved.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-slate-700 rounded-lg">
              <p className="text-sm text-slate-300 mb-2"><strong>Your Details:</strong></p>
              <p className="text-sm text-slate-400">Name: {user?.name}</p>
              <p className="text-sm text-slate-400">Email: {user?.email}</p>
              {user?.tutorSkills && (
                <p className="text-sm text-slate-400">Skills: {user.tutorSkills}</p>
              )}
            </div>
            <Button variant="outline" className="w-full" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col fixed h-full">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-xl">
              T
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Tutor Portal</h1>
              <p className="text-xs text-slate-400">Welcome back!</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveSection("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === "dashboard" 
                ? "bg-primary text-white" 
                : "text-slate-300 hover:bg-slate-700"
            }`}
            data-testid="nav-dashboard"
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveSection("projects")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === "projects" 
                ? "bg-primary text-white" 
                : "text-slate-300 hover:bg-slate-700"
            }`}
            data-testid="nav-projects"
          >
            <FolderOpen className="w-5 h-5" />
            <span>Projects</span>
            {(revisionProjects.length > 0 || pendingApplications.length > 0) && (
              <Badge className="ml-auto bg-orange-500 text-xs">
                {revisionProjects.length + pendingApplications.length}
              </Badge>
            )}
          </button>

          <button
            onClick={() => setActiveSection("profile")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === "profile" 
                ? "bg-primary text-white" 
                : "text-slate-300 hover:bg-slate-700"
            }`}
            data-testid="nav-profile"
          >
            <UserCircle className="w-5 h-5" />
            <span>Profile</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="mb-4 p-3 bg-slate-700/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <User className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-white truncate">{user?.name}</span>
            </div>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <Button 
            variant="outline" 
            className="w-full border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        {activeSection === "dashboard" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Dashboard</h2>
              <p className="text-slate-400">Overview of your tutoring activity</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Available Projects</p>
                      <p className="text-2xl font-bold text-white">{availableProjects.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">In Progress</p>
                      <p className="text-2xl font-bold text-white">{inProgressProjects.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Completed</p>
                      <p className="text-2xl font-bold text-white">{completedProjects.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                      <Wallet className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Total Earnings</p>
                      <p className="text-2xl font-bold text-white">{totalEarnings} AED</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-400" />
                    Needs Attention
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {revisionProjects.length > 0 && (
                    <button
                      onClick={() => { setActiveSection("projects"); setActiveProjectTab("revisions"); }}
                      className="w-full flex items-center justify-between p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg hover:bg-orange-500/20 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <RotateCcw className="w-5 h-5 text-orange-400" />
                        <span className="text-slate-300">{revisionProjects.length} project(s) need revision</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </button>
                  )}
                  {pendingApplications.length > 0 && (
                    <button
                      onClick={() => { setActiveSection("projects"); setActiveProjectTab("applications"); }}
                      className="w-full flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg hover:bg-yellow-500/20 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Send className="w-5 h-5 text-yellow-400" />
                        <span className="text-slate-300">{pendingApplications.length} pending application(s)</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </button>
                  )}
                  {submittedProjects.length > 0 && (
                    <button
                      onClick={() => { setActiveSection("projects"); setActiveProjectTab("submitted"); }}
                      className="w-full flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg hover:bg-blue-500/20 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileCheck className="w-5 h-5 text-blue-400" />
                        <span className="text-slate-300">{submittedProjects.length} submission(s) under review</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </button>
                  )}
                  {revisionProjects.length === 0 && pendingApplications.length === 0 && submittedProjects.length === 0 && (
                    <p className="text-slate-500 text-center py-4">No items need attention</p>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-400" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {inProgressProjects.slice(0, 3).map(project => (
                    <div key={project.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                      <div>
                        <p className="text-sm text-white font-medium truncate">{project.title}</p>
                        <p className="text-xs text-slate-400">{project.subject}</p>
                      </div>
                      {getStatusBadge(project.assignmentStatus)}
                    </div>
                  ))}
                  {inProgressProjects.length === 0 && (
                    <p className="text-slate-500 text-center py-4">No active projects</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeSection === "projects" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Projects</h2>
              <p className="text-slate-400">Manage your assignments and submissions</p>
            </div>

            {/* Project Tabs */}
            <div className="flex flex-wrap gap-2 bg-slate-800 p-2 rounded-lg border border-slate-700">
              <button
                onClick={() => setActiveProjectTab("available")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeProjectTab === "available"
                    ? "bg-primary text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
                data-testid="tab-available"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Available
                  <Badge variant="secondary" className="text-xs">{availableProjects.length}</Badge>
                </div>
              </button>

              <button
                onClick={() => setActiveProjectTab("applications")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeProjectTab === "applications"
                    ? "bg-primary text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
                data-testid="tab-applications"
              >
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  My Applications
                  {pendingApplications.length > 0 && (
                    <Badge className="bg-yellow-500 text-xs">{pendingApplications.length}</Badge>
                  )}
                </div>
              </button>

              <button
                onClick={() => setActiveProjectTab("in-progress")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeProjectTab === "in-progress"
                    ? "bg-primary text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
                data-testid="tab-in-progress"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  In-Progress
                  <Badge variant="secondary" className="text-xs">{inProgressProjects.length}</Badge>
                </div>
              </button>

              <button
                onClick={() => setActiveProjectTab("submitted")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeProjectTab === "submitted"
                    ? "bg-primary text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
                data-testid="tab-submitted"
              >
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4" />
                  Submitted
                  <Badge variant="secondary" className="text-xs">{submittedProjects.length}</Badge>
                </div>
              </button>

              <button
                onClick={() => setActiveProjectTab("revisions")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeProjectTab === "revisions"
                    ? "bg-orange-500 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
                data-testid="tab-revisions"
              >
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Revisions
                  {revisionProjects.length > 0 && (
                    <Badge className="bg-orange-500 text-xs">{revisionProjects.length}</Badge>
                  )}
                </div>
              </button>

              <button
                onClick={() => setActiveProjectTab("completed")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeProjectTab === "completed"
                    ? "bg-green-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
                data-testid="tab-completed"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Completed
                  <Badge variant="secondary" className="text-xs">{completedProjects.length}</Badge>
                </div>
              </button>
            </div>

            {/* Available Projects Tab */}
            {activeProjectTab === "available" && (
              <div className="space-y-4">
                {availableProjects.length === 0 ? (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="py-12 text-center">
                      <Briefcase className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-400">No projects available at the moment.</p>
                      <p className="text-sm text-slate-500 mt-2">Check back later for new assignments.</p>
                    </CardContent>
                  </Card>
                ) : (
                  availableProjects.map((project) => (
                    <Card key={project.id} className="bg-slate-800 border-slate-700">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                              <Badge variant="outline" className="border-slate-600 text-slate-300">
                                {project.assignmentId}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-4 h-4" />
                                {project.subject}
                              </span>
                              <span className="flex items-center gap-1">
                                <FileText className="w-4 h-4" />
                                {project.numberOfPages} pages
                              </span>
                              <span className={`flex items-center gap-1 ${getDeadlineColor(project.deadline)}`}>
                                <Calendar className="w-4 h-4" />
                                {format(new Date(project.deadline), "MMM d, yyyy h:mm a")}
                              </span>
                              {project.tutorPayment && (
                                <span className="flex items-center gap-1 text-green-400">
                                  <DollarSign className="w-4 h-4" />
                                  {project.tutorPayment} AED
                                </span>
                              )}
                            </div>
                            {project.description && (
                              <p className="text-sm text-slate-500 line-clamp-2">{project.description}</p>
                            )}
                            <div className="flex gap-2 flex-wrap">
                              <Badge variant="secondary">{project.englishLevel}</Badge>
                              <Badge variant="secondary">{project.referencingStyle}</Badge>
                              <Badge variant="secondary">{project.documentType}</Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              onClick={() => handleViewDetails(project)}
                              className="border-slate-600 text-slate-300"
                              data-testid={`button-view-${project.id}`}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                            {appliedProjectIds.has(project.id) ? (
                              <Button 
                                onClick={() => handleWithdraw(project.id)}
                                disabled={applying === project.id}
                                variant="outline"
                                className="border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-white"
                                data-testid={`button-withdraw-${project.id}`}
                              >
                                {applying === project.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Clock className="w-4 h-4 mr-2" />
                                    Withdraw
                                  </>
                                )}
                              </Button>
                            ) : (
                              <Button 
                                onClick={() => handleApply(project.id)}
                                disabled={applying === project.id}
                                className="bg-primary hover:bg-primary/90"
                                data-testid={`button-apply-${project.id}`}
                              >
                                {applying === project.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    Apply <ArrowRight className="w-4 h-4 ml-2" />
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* My Applications Tab */}
            {activeProjectTab === "applications" && (
              <div className="space-y-4">
                {applications.length === 0 ? (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="py-12 text-center">
                      <Send className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-400">You haven't applied to any projects yet.</p>
                      <p className="text-sm text-slate-500 mt-2">Browse available projects and submit applications.</p>
                    </CardContent>
                  </Card>
                ) : (
                  applications.map((app) => (
                    <Card key={app.id} className="bg-slate-800 border-slate-700">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="text-lg font-semibold text-white">
                                {app.project?.title || "Project"}
                              </h3>
                              {getApplicationStatusBadge(app.status)}
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                Applied: {format(new Date(app.appliedAt), "MMM d, yyyy")}
                              </span>
                              {app.project?.subject && (
                                <span className="flex items-center gap-1">
                                  <BookOpen className="w-4 h-4" />
                                  {app.project.subject}
                                </span>
                              )}
                              {app.project?.tutorPayment && (
                                <span className="flex items-center gap-1 text-green-400">
                                  <DollarSign className="w-4 h-4" />
                                  {app.project.tutorPayment} AED
                                </span>
                              )}
                            </div>
                          </div>
                          {app.status === "pending" && (
                            <Button 
                              onClick={() => handleWithdraw(app.projectId)}
                              disabled={applying === app.projectId}
                              variant="outline"
                              className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                              data-testid={`button-withdraw-app-${app.id}`}
                            >
                              {applying === app.projectId ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <X className="w-4 h-4 mr-2" />
                                  Withdraw
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* In-Progress Tab */}
            {activeProjectTab === "in-progress" && (
              <div className="space-y-4">
                {inProgressProjects.length === 0 ? (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="py-12 text-center">
                      <Clock className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-400">No projects in progress.</p>
                      <p className="text-sm text-slate-500 mt-2">Apply to available projects to get started.</p>
                    </CardContent>
                  </Card>
                ) : (
                  inProgressProjects.map((project) => (
                    <Card key={project.id} className="bg-slate-800 border-slate-700 border-l-4 border-l-blue-500">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                              <Badge variant="outline" className="border-slate-600 text-slate-300">
                                {project.assignmentId}
                              </Badge>
                              {getStatusBadge(project.assignmentStatus)}
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-4 h-4" />
                                {project.subject}
                              </span>
                              <span className="flex items-center gap-1">
                                <FileText className="w-4 h-4" />
                                {project.numberOfPages} pages
                              </span>
                              <span className={`flex items-center gap-1 ${getDeadlineColor(project.deadline)}`}>
                                <Calendar className="w-4 h-4" />
                                {format(new Date(project.deadline), "MMM d, yyyy h:mm a")}
                              </span>
                              {project.tutorPayment && (
                                <span className="flex items-center gap-1 text-green-400">
                                  <DollarSign className="w-4 h-4" />
                                  {project.tutorPayment} AED
                                </span>
                              )}
                            </div>
                            {project.description && (
                              <p className="text-sm text-slate-500">{project.description}</p>
                            )}
                            {project.files && project.files.length > 0 && (
                              <div className="mt-3 p-3 bg-slate-700/50 rounded-lg">
                                <p className="text-sm text-slate-400 mb-2">Project Files:</p>
                                <div className="flex gap-2 flex-wrap">
                                  {project.files.map((file: any) => (
                                    <a 
                                      key={file.id}
                                      href={file.fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-1 text-xs bg-slate-600 px-2 py-1 rounded text-blue-400 hover:text-blue-300"
                                    >
                                      <Download className="w-3 h-3" />
                                      {file.fileName}
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          <Button 
                            onClick={() => handleOpenUploadDialog(project)}
                            className="bg-green-600 hover:bg-green-700"
                            data-testid={`button-submit-${project.id}`}
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Submit Solution
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* Submitted Tab */}
            {activeProjectTab === "submitted" && (
              <div className="space-y-4">
                {submittedProjects.length === 0 ? (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="py-12 text-center">
                      <FileCheck className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-400">No submissions pending review.</p>
                      <p className="text-sm text-slate-500 mt-2">Complete your in-progress projects to see them here.</p>
                    </CardContent>
                  </Card>
                ) : (
                  submittedProjects.map((project) => (
                    <Card key={project.id} className="bg-slate-800 border-slate-700 border-l-4 border-l-yellow-500">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                              <Badge variant="outline" className="border-slate-600 text-slate-300">
                                {project.assignmentId}
                              </Badge>
                              <Badge className="bg-yellow-500">Pending Review</Badge>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-4 h-4" />
                                {project.subject}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {format(new Date(project.deadline), "MMM d, yyyy")}
                              </span>
                              {project.tutorPayment && (
                                <span className="flex items-center gap-1 text-green-400">
                                  <DollarSign className="w-4 h-4" />
                                  {project.tutorPayment} AED
                                </span>
                              )}
                            </div>
                            <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                              <p className="text-sm text-yellow-300">
                                Your solution is being reviewed by the admin. You'll be notified once it's accepted or if revisions are needed.
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* Revisions Tab */}
            {activeProjectTab === "revisions" && (
              <div className="space-y-4">
                {revisionProjects.length === 0 ? (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="py-12 text-center">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                      <p className="text-slate-400">No revisions needed!</p>
                      <p className="text-sm text-slate-500 mt-2">All your submissions are up to date.</p>
                    </CardContent>
                  </Card>
                ) : (
                  revisionProjects.map((project) => (
                    <Card key={project.id} className="bg-slate-800 border-slate-700 border-l-4 border-l-orange-500">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                              <Badge variant="outline" className="border-slate-600 text-slate-300">
                                {project.assignmentId}
                              </Badge>
                              <Badge className="bg-orange-500">Revision Needed</Badge>
                            </div>
                            <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                              <div className="flex items-center gap-2 text-orange-400 mb-1">
                                <AlertCircle className="w-4 h-4" />
                                <span className="font-medium">Revision Required</span>
                              </div>
                              <p className="text-sm text-slate-300">
                                Please review the feedback below and resubmit your solution.
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-4 h-4" />
                                {project.subject}
                              </span>
                              <span className="flex items-center gap-1">
                                <FileText className="w-4 h-4" />
                                {project.numberOfPages} pages
                              </span>
                              <span className={`flex items-center gap-1 ${getDeadlineColor(project.deadline)}`}>
                                <Calendar className="w-4 h-4" />
                                {format(new Date(project.deadline), "MMM d, yyyy h:mm a")}
                              </span>
                              {project.tutorPayment && (
                                <span className="flex items-center gap-1 text-green-400">
                                  <DollarSign className="w-4 h-4" />
                                  {project.tutorPayment} AED
                                </span>
                              )}
                            </div>
                          </div>
                          <Button 
                            onClick={() => handleOpenUploadDialog(project)}
                            className="bg-orange-500 hover:bg-orange-600"
                            data-testid={`button-resubmit-${project.id}`}
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Resubmit Solution
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* Completed Tab */}
            {activeProjectTab === "completed" && (
              <div className="space-y-4">
                {completedProjects.length === 0 ? (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="py-12 text-center">
                      <Star className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-400">No completed projects yet.</p>
                      <p className="text-sm text-slate-500 mt-2">Submit your work to see completed projects here.</p>
                    </CardContent>
                  </Card>
                ) : (
                  completedProjects.map((project) => (
                    <Card key={project.id} className="bg-slate-800 border-slate-700 border-l-4 border-l-green-500">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                              <Badge variant="outline" className="border-slate-600 text-slate-300">
                                {project.assignmentId}
                              </Badge>
                              <Badge className="bg-green-600">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Accepted
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-4 h-4" />
                                {project.subject}
                              </span>
                              <span className="flex items-center gap-1">
                                <FileText className="w-4 h-4" />
                                {project.numberOfPages} pages
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {format(new Date(project.deadline), "MMM d, yyyy")}
                              </span>
                              {project.tutorPayment && (
                                <span className="flex items-center gap-1 text-green-400 font-medium">
                                  <DollarSign className="w-4 h-4" />
                                  Earned: {project.tutorPayment} AED
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeSection === "profile" && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Profile Settings</h2>
              <p className="text-slate-400">Manage your tutor profile information</p>
            </div>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Personal Information</CardTitle>
                <CardDescription className="text-slate-400">
                  Update your profile details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Email</Label>
                  <Input 
                    value={user?.email || ""} 
                    disabled 
                    className="bg-slate-700 border-slate-600 text-slate-400"
                  />
                  <p className="text-xs text-slate-500">Email cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Full Name</Label>
                  <Input 
                    value={profileForm.name}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                    className="bg-slate-700 border-slate-600 text-white"
                    data-testid="input-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Phone Number</Label>
                  <Input 
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="bg-slate-700 border-slate-600 text-white"
                    data-testid="input-phone"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Skills & Expertise</Label>
                  <Input 
                    value={profileForm.tutorSkills}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, tutorSkills: e.target.value }))}
                    placeholder="e.g., Mathematics, Physics, Programming"
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    data-testid="input-skills"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Bio</Label>
                  <Textarea 
                    value={profileForm.tutorBio}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, tutorBio: e.target.value }))}
                    placeholder="Tell us about your experience and qualifications..."
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 min-h-[100px]"
                    data-testid="input-bio"
                  />
                </div>

                <Button 
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-save-profile"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Account Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <span className="text-slate-300">Role</span>
                  <Badge className="bg-primary">Tutor</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <span className="text-slate-300">Approval Status</span>
                  <Badge className="bg-green-600">Approved</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Project Details Dialog */}
      <Dialog open={projectDetailsOpen} onOpenChange={setProjectDetailsOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">{selectedProject?.title}</DialogTitle>
            <DialogDescription className="text-slate-400">
              Project ID: {selectedProject?.assignmentId}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-400 text-sm">Subject</Label>
                <p className="text-white">{selectedProject?.subject}</p>
              </div>
              <div>
                <Label className="text-slate-400 text-sm">Document Type</Label>
                <p className="text-white">{selectedProject?.documentType}</p>
              </div>
              <div>
                <Label className="text-slate-400 text-sm">Pages</Label>
                <p className="text-white">{selectedProject?.numberOfPages}</p>
              </div>
              <div>
                <Label className="text-slate-400 text-sm">English Level</Label>
                <p className="text-white">{selectedProject?.englishLevel}</p>
              </div>
              <div>
                <Label className="text-slate-400 text-sm">Referencing Style</Label>
                <p className="text-white">{selectedProject?.referencingStyle}</p>
              </div>
              <div>
                <Label className="text-slate-400 text-sm">Deadline</Label>
                <p className={getDeadlineColor(selectedProject?.deadline || "")}>
                  {selectedProject?.deadline && format(new Date(selectedProject.deadline), "MMM d, yyyy h:mm a")}
                </p>
              </div>
            </div>

            {selectedProject?.tutorPayment && (
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                <div className="flex items-center gap-2 text-green-400">
                  <DollarSign className="w-5 h-5" />
                  <span className="font-medium">Payment: {selectedProject.tutorPayment} AED</span>
                </div>
              </div>
            )}

            {selectedProject?.description && (
              <div>
                <Label className="text-slate-400 text-sm">Description</Label>
                <p className="text-slate-300 mt-1">{selectedProject.description}</p>
              </div>
            )}

            {selectedProject?.files && selectedProject.files.length > 0 && (
              <div>
                <Label className="text-slate-400 text-sm">Attached Files</Label>
                <div className="flex gap-2 flex-wrap mt-2">
                  {selectedProject.files.map((file: any) => (
                    <a 
                      key={file.id}
                      href={file.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs bg-slate-700 px-2 py-1 rounded text-blue-400 hover:text-blue-300"
                    >
                      <Download className="w-3 h-3" />
                      {file.fileName}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setProjectDetailsOpen(false)}
              className="border-slate-600 text-slate-300"
            >
              Close
            </Button>
            {selectedProject && !appliedProjectIds.has(selectedProject.id) && (
              <Button 
                onClick={() => {
                  handleApply(selectedProject.id);
                  setProjectDetailsOpen(false);
                }}
                className="bg-primary hover:bg-primary/90"
              >
                Apply Now
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Solution Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">
              {selectedProject?.assignmentStatus === "Change Order" 
                ? "Resubmit Solution" 
                : "Submit Solution"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Upload your solution files for {selectedProject?.title}
            </DialogDescription>
          </DialogHeader>

          {latestSubmission && latestSubmission.status === "rejected" && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <div className="flex items-center gap-2 text-red-400 mb-1">
                <XCircle className="w-4 h-4" />
                <span className="font-medium">Previous Submission Rejected</span>
              </div>
              {latestSubmission.rejectionReason && (
                <p className="text-sm text-slate-300 mt-1">
                  <strong>Reason:</strong> {latestSubmission.rejectionReason}
                </p>
              )}
              <p className="text-xs text-slate-400 mt-2">
                Version {latestSubmission.version} - {format(new Date(latestSubmission.submittedAt), "MMM d, yyyy h:mm a")}
              </p>
            </div>
          )}

          {latestSubmission && latestSubmission.files && latestSubmission.files.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-slate-400">Previous submission files:</p>
              <div className="flex flex-wrap gap-2">
                {latestSubmission.files.map((file) => (
                  <a
                    key={file.id}
                    href={file.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs bg-slate-700 px-2 py-1 rounded text-blue-400 hover:text-blue-300"
                  >
                    <Download className="w-3 h-3" />
                    {file.fileName}
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div 
              className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg"
              />
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-300">Click to select files or drag and drop</p>
              <p className="text-xs text-slate-500 mt-1">PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, PNG, JPG (max 10MB each)</p>
            </div>

            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-slate-400">Files to upload:</p>
                <div className="space-y-1">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-slate-700 px-3 py-2 rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-300">{file.name}</span>
                        <span className="text-xs text-slate-500">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveFile(index)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setUploadDialogOpen(false)}
              className="border-slate-600 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitSolution}
              disabled={uploading || selectedFiles.length === 0}
              className="bg-primary hover:bg-primary/90"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Submit Solution
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

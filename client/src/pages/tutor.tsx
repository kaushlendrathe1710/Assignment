import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BookOpen, Clock, FileText, CheckCircle, Loader2, 
  LogOut, AlertCircle, Calendar, DollarSign, User,
  Briefcase, ArrowRight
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

export default function TutorDashboard() {
  const [_, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  const [assignedProjects, setAssignedProjects] = useState<Project[]>([]);
  const [applying, setApplying] = useState<string | null>(null);
  const [completing, setCompleting] = useState<string | null>(null);
  const [appliedProjects, setAppliedProjects] = useState<Set<string>>(new Set());

  useEffect(() => {
    checkAuth();
  }, []);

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
        fetchProjects();
      } else {
        setLocation("/login");
      }
    } catch {
      setLocation("/login");
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const [availableRes, assignedRes, applicationsRes] = await Promise.all([
        fetch("/api/tutor/projects/available"),
        fetch("/api/tutor/projects/assigned"),
        fetch("/api/tutor/applications")
      ]);
      
      if (availableRes.ok) {
        const data = await availableRes.json();
        setAvailableProjects(data.projects || []);
      }
      
      if (assignedRes.ok) {
        const data = await assignedRes.json();
        setAssignedProjects(data.projects || []);
      }
      
      if (applicationsRes.ok) {
        const data = await applicationsRes.json();
        const appliedSet = new Set<string>(
          (data.applications || [])
            .filter((app: any) => app.status === "pending")
            .map((app: any) => app.projectId)
        );
        setAppliedProjects(appliedSet);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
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
        setAppliedProjects(prev => new Set(Array.from(prev).concat(projectId)));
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
        setAppliedProjects(prev => {
          const newSet = new Set(prev);
          newSet.delete(projectId);
          return newSet;
        });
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

  const handleComplete = async (projectId: string) => {
    setCompleting(projectId);
    try {
      const response = await fetch(`/api/tutor/projects/${projectId}/complete`, {
        method: "PATCH",
      });
      
      if (response.ok) {
        toast.success("Project marked as completed!");
        fetchProjects();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to complete project");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setCompleting(null);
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
        return <Badge className="bg-green-500">Completed</Badge>;
      case "Accepted":
        return <Badge className="bg-emerald-600">Accepted</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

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
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-xl">
                R
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Tutor Dashboard</h1>
                <p className="text-sm text-slate-400">Welcome, {user?.name}</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout} className="border-slate-600 text-slate-300 hover:text-white">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                  <p className="text-2xl font-bold text-white">
                    {assignedProjects.filter(p => p.assignmentStatus === "In-Progress").length}
                  </p>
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
                  <p className="text-2xl font-bold text-white">
                    {assignedProjects.filter(p => p.assignmentStatus === "Completed" || p.assignmentStatus === "Accepted").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="available" className="space-y-6">
          <TabsList className="bg-slate-800 border border-slate-700">
            <TabsTrigger value="available" className="data-[state=active]:bg-primary">
              Available ({availableProjects.length})
            </TabsTrigger>
            <TabsTrigger value="assigned" className="data-[state=active]:bg-primary">
              My Projects ({assignedProjects.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="available">
            {availableProjects.length === 0 ? (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="py-12 text-center">
                  <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                  <p className="text-slate-400">No projects available at the moment.</p>
                  <p className="text-sm text-slate-500 mt-2">Check back later for new assignments.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {availableProjects.map((project) => (
                  <Card key={project.id} className="bg-slate-800 border-slate-700">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-3">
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
                        {appliedProjects.has(project.id) ? (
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
                                Applied - Withdraw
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
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="assigned">
            {assignedProjects.length === 0 ? (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="py-12 text-center">
                  <Briefcase className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                  <p className="text-slate-400">You don't have any assigned projects yet.</p>
                  <p className="text-sm text-slate-500 mt-2">Accept a project from the available tab to get started.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {assignedProjects.map((project) => (
                  <Card key={project.id} className="bg-slate-800 border-slate-700">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-3">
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
                            <span className="flex items-center gap-1">
                              <User className="w-4 h-4" />
                              {project.studentName}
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
                          {project.files && project.files.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm text-slate-400 mb-1">Attached Files:</p>
                              <div className="flex gap-2 flex-wrap">
                                {project.files.map((file: any) => (
                                  <a 
                                    key={file.id}
                                    href={file.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs bg-slate-700 px-2 py-1 rounded text-blue-400 hover:text-blue-300"
                                  >
                                    {file.fileName}
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        {project.assignmentStatus === "In-Progress" && (
                          <Button 
                            onClick={() => handleComplete(project.id)}
                            disabled={completing === project.id}
                            className="bg-green-600 hover:bg-green-700"
                            data-testid={`button-complete-${project.id}`}
                          >
                            {completing === project.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Mark Complete
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

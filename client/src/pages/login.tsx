import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Mail, LogIn, Loader2, CheckCircle, User, Phone, GraduationCap, BookOpen } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Login() {
  const [_, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedRole, setSelectedRole] = useState<"student" | "tutor" | null>(null);
  const [tutorSkills, setTutorSkills] = useState("");
  const [tutorBio, setTutorBio] = useState("");
  const [needsRoleSelection, setNeedsRoleSelection] = useState(false);
  const [step, setStep] = useState<"email" | "otp" | "role" | "register">("email");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Check your email for the login code!");
        setStep("otp");
      } else {
        toast.error(data.error || "Failed to send OTP");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otp }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.needsRoleSelection && data.needsRegistration) {
          toast.success("OTP verified! Please select your role.");
          setNeedsRoleSelection(true);
          setStep("role");
        } else if (data.needsRegistration) {
          toast.success("OTP verified! Please complete your registration.");
          setStep("register");
        } else {
          toast.success("Login successful!");
          // Redirect based on role
          if (data.isAdmin) {
            setLocation("/admin");
          } else if (data.isTutor) {
            setLocation("/tutor");
          } else {
            setLocation("/dashboard");
          }
        }
      } else {
        toast.error(data.error || "Invalid code");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelection = (role: "student" | "tutor") => {
    setSelectedRole(role);
    setStep("register");
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const requestBody: any = { name, phone };
      
      // Only include role if user is selecting during registration
      if (needsRoleSelection && selectedRole) {
        requestBody.role = selectedRole;
        if (selectedRole === "tutor") {
          requestBody.tutorSkills = tutorSkills;
          requestBody.tutorBio = tutorBio;
        }
      }

      const response = await fetch("/api/auth/complete-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.isTutor && !data.tutorApproved) {
          toast.success("Registration complete! Your tutor application is pending admin approval.");
          setLocation("/tutor");
        } else if (data.isAdmin) {
          toast.success("Registration complete! Welcome to AssignPro.");
          setLocation("/admin");
        } else if (data.isTutor) {
          toast.success("Registration complete! Welcome to AssignPro.");
          setLocation("/tutor");
        } else {
          toast.success("Registration complete! Welcome to AssignPro.");
          setLocation("/dashboard");
        }
      } else {
        toast.error(data.error || "Failed to complete registration");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-violet-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-violet-500/30">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-700 to-indigo-600 bg-clip-text text-transparent">AssignPro</span>
          </div>
          <p className="text-slate-600">Your Academic Success Partner</p>
        </div>

        <Card className="shadow-xl border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === "email" && (
                <>
                  <Mail className="w-5 h-5 text-primary" />
                  Sign in with Email
                </>
              )}
              {step === "otp" && (
                <>
                  <CheckCircle className="w-5 h-5 text-primary" />
                  Enter Verification Code
                </>
              )}
              {step === "role" && (
                <>
                  <User className="w-5 h-5 text-primary" />
                  Choose Your Role
                </>
              )}
              {step === "register" && (
                <>
                  <User className="w-5 h-5 text-primary" />
                  Complete Your Profile
                </>
              )}
            </CardTitle>
            <CardDescription>
              {step === "email" && "We'll send you a secure login code"}
              {step === "otp" && `Code sent to ${email}`}
              {step === "role" && "Are you here to get help or provide help?"}
              {step === "register" && (selectedRole === "tutor" ? "Tell us about your expertise" : "Tell us a bit about yourself")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === "email" && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    data-testid="input-email"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading}
                  data-testid="button-send-otp"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Send Login Code
                    </>
                  )}
                </Button>
              </form>
            )}
            
            {step === "otp" && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp">6-Digit Code</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                    disabled={loading}
                    maxLength={6}
                    className="text-center text-2xl tracking-widest font-mono"
                    data-testid="input-otp"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || otp.length !== 6}
                  data-testid="button-verify-otp"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4 mr-2" />
                      Verify & Continue
                    </>
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="w-full" 
                  onClick={() => setStep("email")}
                  disabled={loading}
                >
                  Use a different email
                </Button>
              </form>
            )}

            {step === "role" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleRoleSelection("student")}
                    className="flex flex-col items-center justify-center p-6 border-2 border-slate-200 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
                    data-testid="button-select-student"
                  >
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
                      <GraduationCap className="w-8 h-8 text-blue-600" />
                    </div>
                    <span className="font-semibold text-slate-900">Student</span>
                    <span className="text-xs text-slate-500 text-center mt-1">I need help with assignments</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleSelection("tutor")}
                    className="flex flex-col items-center justify-center p-6 border-2 border-slate-200 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
                    data-testid="button-select-tutor"
                  >
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-green-200 transition-colors">
                      <BookOpen className="w-8 h-8 text-green-600" />
                    </div>
                    <span className="font-semibold text-slate-900">Tutor</span>
                    <span className="text-xs text-slate-500 text-center mt-1">I want to help students</span>
                  </button>
                </div>
              </div>
            )}

            {step === "register" && (
              <form onSubmit={handleCompleteRegistration} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={loading}
                      className="pl-10"
                      data-testid="input-name"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Mobile Number (with country code)</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 555 123 4567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      disabled={loading}
                      className="pl-10"
                      data-testid="input-phone"
                    />
                  </div>
                  <p className="text-xs text-slate-500">Include your country code (e.g., +1, +91, +44)</p>
                </div>

                {selectedRole === "tutor" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="tutorSkills">Your Expertise / Subjects</Label>
                      <Input
                        id="tutorSkills"
                        type="text"
                        placeholder="e.g., Mathematics, Physics, Essay Writing"
                        value={tutorSkills}
                        onChange={(e) => setTutorSkills(e.target.value)}
                        disabled={loading}
                        data-testid="input-tutor-skills"
                      />
                      <p className="text-xs text-slate-500">Comma-separated list of subjects you can help with</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tutorBio">Short Bio</Label>
                      <Textarea
                        id="tutorBio"
                        placeholder="Tell us about your qualifications and experience..."
                        value={tutorBio}
                        onChange={(e) => setTutorBio(e.target.value)}
                        disabled={loading}
                        rows={3}
                        data-testid="input-tutor-bio"
                      />
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-amber-800">
                        <strong>Note:</strong> Your tutor application will need admin approval before you can receive assignments.
                      </p>
                    </div>
                  </>
                )}

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || name.length < 2 || phone.length < 10}
                  data-testid="button-complete-registration"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Completing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {selectedRole === "tutor" ? "Submit Application" : "Complete Registration"}
                    </>
                  )}
                </Button>
                {needsRoleSelection && (
                  <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full" 
                    onClick={() => setStep("role")}
                    disabled={loading}
                  >
                    Change role selection
                  </Button>
                )}
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-slate-500 mt-6">
          {step === "email" && "No password needed. We'll send you a secure one-time code."}
          {step === "otp" && "The code will expire in 10 minutes."}
          {step === "role" && "You can always change this later in your settings."}
          {step === "register" && (selectedRole === "tutor" 
            ? "Your application will be reviewed by an admin." 
            : "This information helps us personalize your experience.")}
        </p>
      </div>
    </div>
  );
}

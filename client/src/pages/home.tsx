import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowRight, 
  FileText, 
  CheckCircle, 
  Sparkles, 
  Upload, 
  Users, 
  Clock, 
  Shield, 
  Wallet,
  BookOpen,
  GraduationCap,
  Star,
  Zap,
  FileCheck,
  MessageSquare,
  Award,
  TrendingUp,
  LogIn,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface PlanRate {
  documentType: string;
  ratePerUnit: number | null;
  basePrice: number | null;
  additionalRate: number | null;
  minPayment: number | null;
  requiresAdminApproval: boolean;
}

interface StudentPlan {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  currency: string;
  validityDays: number;
  sortOrder: number;
  rates: PlanRate[];
}

export default function Home() {
  const [plans, setPlans] = useState<StudentPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student-plans/with-rates")
      .then(res => res.json())
      .then(data => {
        if (data.plans) {
          setPlans(data.plans.sort((a: StudentPlan, b: StudentPlan) => a.sortOrder - b.sortOrder));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getPlanFeatures = (planName: string): string[] => {
    switch (planName.toLowerCase()) {
      case 'basic':
        return ["Word & PDF Documents", "Standard Delivery", "Email Support", "1 Revision Included"];
      case 'standard':
        return ["All Document Types", "Priority Delivery", "Chat Support", "3 Revisions Included", "Dedicated Tutor Pool"];
      case 'premium':
        return ["All Document Types", "Express Delivery", "24/7 Priority Support", "Unlimited Revisions", "Top-Rated Tutors", "Quality Guarantee"];
      default:
        return ["Standard Features"];
    }
  };

  const getReportRate = (plan: StudentPlan): string => {
    const reportRate = plan.rates.find(r => r.documentType === 'report');
    if (reportRate && reportRate.ratePerUnit) {
      return reportRate.ratePerUnit.toString();
    }
    return "Contact";
  };

  const getPptRate = (plan: StudentPlan): string => {
    const pptRate = plan.rates.find(r => r.documentType === 'ppt');
    if (pptRate && pptRate.ratePerUnit) {
      return pptRate.ratePerUnit.toString();
    }
    return "Contact";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white font-sans overflow-hidden">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center relative z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-500/30">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-violet-700 to-indigo-600 bg-clip-text text-transparent">
            AssignPro
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#how-it-works" className="hover:text-violet-600 transition-colors" data-testid="link-how-it-works">How It Works</a>
          <a href="#features" className="hover:text-violet-600 transition-colors" data-testid="link-features">Features</a>
          <a href="#pricing" className="hover:text-violet-600 transition-colors" data-testid="link-pricing">Pricing</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" className="rounded-full px-5 text-slate-700 hover:text-violet-600" data-testid="button-login">
              <LogIn className="w-4 h-4 mr-2" /> Login
            </Button>
          </Link>
          <Link href="/login">
            <Button className="rounded-full px-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25" size="lg" data-testid="button-get-started">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-6 pt-16 pb-24 lg:pt-24 lg:pb-32 relative">
          {/* Background decorations */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-200 rounded-full blur-3xl opacity-30 -z-10"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-30 -z-10"></div>
          
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="lg:w-1/2 space-y-8 text-center lg:text-left">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-100 to-indigo-100 text-violet-700 text-sm font-semibold"
              >
                <Sparkles className="w-4 h-4" />
                <span>Trusted by 10,000+ Students</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]"
              >
                Ace Your Assignments{" "}
                <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  Effortlessly
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-xl text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                Get expert help with your essays, reports, presentations, and more. 
                Submit quality work on time, every time. Your success is our priority.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 pt-4 justify-center lg:justify-start"
              >
                <Link href="/login">
                  <Button size="lg" className="h-14 px-8 text-lg rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all hover:-translate-y-1" data-testid="button-post-assignment">
                    Post Your Assignment <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <a href="#how-it-works" data-testid="link-see-how-it-works">
                  <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-2 border-slate-200 hover:border-violet-300 hover:bg-violet-50">
                    See How It Works
                  </Button>
                </a>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="pt-8 flex flex-wrap items-center gap-6 text-slate-500 text-sm font-medium justify-center lg:justify-start"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  <span>Expert Tutors</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  <span>On-Time Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  <span>Quality Guaranteed</span>
                </div>
              </motion.div>
            </div>
            
            {/* Hero Visual */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:w-1/2 relative"
            >
              <div className="relative">
                {/* Main card */}
                <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 p-8 border border-slate-100">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">New Assignment</h3>
                      <p className="text-sm text-slate-500">Business Case Study</p>
                    </div>
                    <div className="ml-auto px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                      In Progress
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Document Type</span>
                      <span className="font-medium text-slate-700">Word Report</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Word Count</span>
                      <span className="font-medium text-slate-700">2,500 words</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Deadline</span>
                      <span className="font-medium text-slate-700">Dec 10, 2025</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Price</span>
                      <span className="font-bold text-violet-600">125 AED</span>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        JD
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Expert Assigned</p>
                        <p className="text-xs text-slate-500">MBA Graduate • 4.9 Rating</p>
                      </div>
                      <div className="ml-auto flex items-center gap-1 text-amber-500">
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating elements */}
                <motion.div 
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="absolute -left-4 top-1/4 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                    <FileCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">Completed!</div>
                    <div className="text-xs text-slate-500">Ready to download</div>
                  </div>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="absolute -right-4 bottom-1/4 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">500 AED</div>
                    <div className="text-xs text-slate-500">Wallet Balance</div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-gradient-to-r from-violet-600 to-indigo-600">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { value: "10K+", label: "Happy Students", icon: GraduationCap },
                { value: "25K+", label: "Projects Completed", icon: FileText },
                { value: "500+", label: "Expert Tutors", icon: Users },
                { value: "98%", label: "On-Time Delivery", icon: Clock },
              ].map((stat, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center text-white"
                >
                  <stat.icon className="w-8 h-8 mx-auto mb-3 opacity-80" />
                  <div className="text-4xl font-bold mb-1">{stat.value}</div>
                  <div className="text-violet-200 text-sm font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-24 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 text-violet-700 text-sm font-semibold mb-6"
              >
                <Zap className="w-4 h-4" />
                <span>Simple Process</span>
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl font-bold text-slate-900 mb-4"
              >
                How It Works
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-slate-600 text-lg"
              >
                Get your assignments done in 4 simple steps
              </motion.p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-8 relative">
              {/* Connection line */}
              <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-violet-200 via-violet-400 to-violet-200"></div>
              
              {[
                { 
                  step: "1", 
                  title: "Post Your Assignment", 
                  desc: "Share your requirements, deadline, and upload any guidelines or materials.",
                  icon: Upload,
                  color: "from-violet-500 to-purple-500"
                },
                { 
                  step: "2", 
                  title: "Get Matched", 
                  desc: "Expert tutors review and apply. We match you with the best fit for your project.",
                  icon: Users,
                  color: "from-indigo-500 to-blue-500"
                },
                { 
                  step: "3", 
                  title: "Track Progress", 
                  desc: "Monitor your project status. Communicate directly with your assigned tutor.",
                  icon: MessageSquare,
                  color: "from-blue-500 to-cyan-500"
                },
                { 
                  step: "4", 
                  title: "Download & Succeed", 
                  desc: "Receive quality work, review it, and download. Revisions included if needed.",
                  icon: Award,
                  color: "from-emerald-500 to-teal-500"
                },
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="relative text-center"
                >
                  <div className={`w-16 h-16 mx-auto mb-6 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center text-white shadow-lg relative z-10`}>
                    <item.icon className="w-7 h-7" />
                  </div>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 bg-white border-4 border-violet-200 rounded-full flex items-center justify-center text-violet-600 font-bold text-sm -mt-2 z-20">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3 mt-2">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 bg-slate-50">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-sm font-semibold mb-6"
              >
                <Star className="w-4 h-4" />
                <span>Why Choose Us</span>
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl font-bold text-slate-900 mb-4"
              >
                Everything You Need to Succeed
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-slate-600 text-lg"
              >
                We provide comprehensive academic support to help you achieve your goals
              </motion.p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { 
                  title: "Multiple Document Types", 
                  desc: "Essays, reports, case studies, presentations, spreadsheets - we handle all formats with expertise.",
                  icon: FileText,
                  gradient: "from-violet-500 to-purple-500"
                },
                { 
                  title: "Expert Verified Tutors", 
                  desc: "All our tutors are verified professionals with advanced degrees in their respective fields.",
                  icon: Shield,
                  gradient: "from-indigo-500 to-blue-500"
                },
                { 
                  title: "Transparent Pricing", 
                  desc: "Word-based pricing with no hidden fees. See exactly what you'll pay before you submit.",
                  icon: Wallet,
                  gradient: "from-emerald-500 to-teal-500"
                },
                { 
                  title: "Quality Guarantee", 
                  desc: "Every submission goes through quality review. Request revisions if needed at no extra cost.",
                  icon: Award,
                  gradient: "from-amber-500 to-orange-500"
                },
                { 
                  title: "Fast Turnaround", 
                  desc: "Need it urgent? We offer express delivery options without compromising on quality.",
                  icon: Clock,
                  gradient: "from-rose-500 to-pink-500"
                },
                { 
                  title: "Secure Payments", 
                  desc: "Your wallet is secure. Funds are only released when you're satisfied with the work.",
                  icon: TrendingUp,
                  gradient: "from-cyan-500 to-blue-500"
                },
              ].map((feature, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full bg-white border-0 shadow-lg shadow-slate-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <CardContent className="p-8">
                      <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg`}>
                        <feature.icon className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                      <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-24 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold mb-6"
              >
                <Wallet className="w-4 h-4" />
                <span>Simple Pricing</span>
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl font-bold text-slate-900 mb-4"
              >
                Choose Your Plan
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-slate-600 text-lg"
              >
                Flexible pricing based on your needs. The more you use, the more you save.
              </motion.p>
            </div>
            
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {plans.map((plan, i) => {
                  const isPopular = plan.name.toLowerCase() === 'standard';
                  const reportRate = getReportRate(plan);
                  const pptRate = getPptRate(plan);
                  const features = getPlanFeatures(plan.name);
                  
                  return (
                    <motion.div 
                      key={plan.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.15 }}
                      className={`relative ${isPopular ? 'md:-mt-4 md:mb-4' : ''}`}
                    >
                      {isPopular && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-amber-400 to-orange-400 text-white text-sm font-bold rounded-full shadow-lg">
                          Most Popular
                        </div>
                      )}
                      <Card className={`h-full ${isPopular ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white border-0 shadow-2xl shadow-violet-500/30' : 'bg-white border-slate-200 shadow-lg'}`}>
                        <CardContent className="p-8">
                          <h3 className={`text-2xl font-bold mb-2 ${isPopular ? 'text-white' : 'text-slate-900'}`}>{plan.name}</h3>
                          <p className={`text-sm mb-6 ${isPopular ? 'text-violet-200' : 'text-slate-500'}`}>{plan.description}</p>
                          <div className="mb-2">
                            <span className={`text-5xl font-bold ${isPopular ? 'text-white' : 'text-slate-900'}`}>{reportRate}</span>
                            <span className={`text-sm ml-1 ${isPopular ? 'text-violet-200' : 'text-slate-500'}`}>AED / 100 words</span>
                          </div>
                          <p className={`text-xs mb-6 ${isPopular ? 'text-violet-300' : 'text-slate-400'}`}>
                            PPT: {pptRate} AED per slide
                          </p>
                          <ul className="space-y-3 mb-8">
                            {features.map((feature, j) => (
                              <li key={j} className="flex items-center gap-3">
                                <CheckCircle className={`w-5 h-5 flex-shrink-0 ${isPopular ? 'text-emerald-300' : 'text-emerald-500'}`} />
                                <span className={`text-sm ${isPopular ? 'text-violet-100' : 'text-slate-600'}`}>{feature}</span>
                              </li>
                            ))}
                          </ul>
                          <Link href="/login">
                            <Button 
                              className={`w-full h-12 rounded-full font-semibold ${isPopular ? 'bg-white text-violet-600 hover:bg-violet-50' : 'bg-slate-900 hover:bg-slate-800'}`} 
                              data-testid={`button-plan-${plan.name.toLowerCase()}`}
                            >
                              Get Started
                            </Button>
                          </Link>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Subjects Section */}
        <section className="py-24 bg-slate-50">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl font-bold text-slate-900 mb-4"
              >
                We Cover All Subjects
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-slate-600 text-lg"
              >
                From business to engineering, our experts have you covered
              </motion.p>
            </div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="flex flex-wrap justify-center gap-3"
            >
              {[
                "Business Management", "Marketing", "Finance", "Accounting", 
                "Economics", "Computer Science", "Engineering", "Law",
                "Psychology", "Nursing", "Healthcare", "Literature",
                "History", "Sociology", "Political Science", "Mathematics",
                "Statistics", "Data Analysis", "Project Management", "HR Management"
              ].map((subject, i) => (
                <motion.span 
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.03 }}
                  className="px-5 py-2.5 bg-white rounded-full text-slate-700 font-medium text-sm shadow-sm border border-slate-200 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 transition-all cursor-default"
                >
                  {subject}
                </motion.span>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-24 bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>
          <div className="container mx-auto px-6 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-semibold mb-6 backdrop-blur-sm">
                <Sparkles className="w-4 h-4" />
                <span>Start Your Journey Today</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 max-w-3xl mx-auto leading-tight">
                Ready to Transform Your Academic Life?
              </h2>
              <p className="text-violet-200 text-xl mb-10 max-w-2xl mx-auto">
                Join thousands of students who trust AssignPro for their academic success. 
                Your first project is just a click away.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/login">
                  <Button size="lg" className="h-14 px-10 text-lg rounded-full bg-white text-violet-600 hover:bg-violet-50 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1" data-testid="button-cta-get-started">
                    Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="h-14 px-10 text-lg rounded-full border-2 border-white/50 text-white hover:bg-white/10 backdrop-blur-sm" data-testid="button-cta-learn-more">
                    <BookOpen className="mr-2 w-5 h-5" /> Learn More
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 bg-slate-900 text-slate-400">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold text-white">AssignPro</span>
              </div>
              <div className="flex items-center gap-8 text-sm">
                <a href="#" className="hover:text-white transition-colors" data-testid="link-privacy">Privacy Policy</a>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-terms">Terms of Service</a>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-contact">Contact Us</a>
              </div>
              <p className="text-sm">
                © 2025 AssignPro. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

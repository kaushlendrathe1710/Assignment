import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2, FileUp, X, Send, Calculator, Info, Wallet, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const subjects = [
  "General academic writing",
  "Case study",
  "Research paper",
  "Essay writing",
  "Dissertation",
  "Thesis",
  "Report writing",
  "Literature review",
  "Coursework",
  "Assignment help",
  "Other",
];

const englishLevels = ["Basic", "Intermediate", "Advanced", "Native"];

const referencingStyles = [
  "APA",
  "MLA",
  "Harvard",
  "Chicago",
  "IEEE",
  "Vancouver",
  "Oxford",
  "Other",
];

interface PendingFile {
  file: File;
  name: string;
}

export default function PostProject() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [loadingWallet, setLoadingWallet] = useState(true);
  const [pricingPreview, setPricingPreview] = useState<{
    hasPlan: boolean;
    planName?: string;
    pricing: {
      requiresAdminApproval: boolean;
      breakdown?: Array<{ type: string; description: string; amount: number | null }>;
      subtotal?: number;
      discountAmount?: number;
      discountDescription?: string | null;
      total?: number;
      message?: string;
    } | null;
    message?: string;
  } | null>(null);
  const [loadingPricing, setLoadingPricing] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    documentTypes: [] as string[],
    numberOfPages: 0,
    numberOfWords: 0,
    numberOfSlides: 0,
    englishLevel: "Basic",
    referencingStyle: "APA",
    deadline: "",
    description: "",
  });

  const handleDocumentTypeChange = (type: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      documentTypes: checked
        ? [...prev.documentTypes, type]
        : prev.documentTypes.filter((t) => t !== type),
    }));
  };

  // Fetch wallet balance on mount
  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const response = await fetch("/api/wallet");
        if (response.ok) {
          const data = await response.json();
          setWalletBalance(data.wallet.balance);
        }
      } catch (error) {
        console.error("Error fetching wallet:", error);
      } finally {
        setLoadingWallet(false);
      }
    };
    fetchWallet();
  }, []);

  useEffect(() => {
    const fetchPricingPreview = async () => {
      if (formData.documentTypes.length === 0) {
        setPricingPreview(null);
        return;
      }

      if (formData.numberOfWords === 0 && formData.numberOfPages === 0 && formData.numberOfSlides === 0) {
        setPricingPreview(null);
        return;
      }

      setLoadingPricing(true);
      try {
        const response = await fetch("/api/projects/preview-pricing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentType: JSON.stringify(formData.documentTypes),
            numberOfWords: formData.numberOfWords,
            numberOfPages: formData.numberOfPages,
            numberOfSlides: formData.numberOfSlides,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setPricingPreview(data);
        } else {
          setPricingPreview(null);
        }
      } catch (error) {
        console.error("Error fetching pricing preview:", error);
        setPricingPreview(null);
      } finally {
        setLoadingPricing(false);
      }
    };

    const debounceTimeout = setTimeout(fetchPricingPreview, 500);
    return () => clearTimeout(debounceTimeout);
  }, [formData.documentTypes, formData.numberOfWords, formData.numberOfPages, formData.numberOfSlides]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setPendingFiles((prev) => [...prev, { file, name: file.name }]);
    }
    
    e.target.value = "";
  };

  const removeFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async (projectId: string): Promise<void> => {
    for (const pendingFile of pendingFiles) {
      const formDataUpload = new FormData();
      formDataUpload.append("file", pendingFile.file);

      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: "POST",
        body: formDataUpload,
      });

      if (!response.ok) {
        console.error("Failed to upload file:", pendingFile.name);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Please enter an assignment title");
      return;
    }
    if (!formData.subject) {
      toast.error("Please select a subject");
      return;
    }
    if (!formData.deadline) {
      toast.error("Please select a deadline");
      return;
    }
    if (formData.documentTypes.length === 0) {
      toast.error("Please select at least one document type");
      return;
    }

    if (formData.documentTypes.includes("Word") && formData.numberOfWords <= 0) {
      toast.error("Please enter the number of words for Word documents");
      return;
    }

    if (formData.documentTypes.includes("PPT") && formData.numberOfSlides <= 0) {
      toast.error("Please enter the number of slides for PPT presentations");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          subject: formData.subject,
          documentType: JSON.stringify(formData.documentTypes),
          numberOfPages: formData.numberOfPages,
          numberOfWords: formData.numberOfWords,
          numberOfSlides: formData.numberOfSlides,
          englishLevel: formData.englishLevel,
          referencingStyle: formData.referencingStyle,
          deadline: formData.deadline,
          description: formData.description,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create project");
      }

      const data = await response.json();
      const { project, walletCharged, insufficientFunds, message } = data;

      // Upload files if any
      if (pendingFiles.length > 0) {
        await uploadFiles(project.id);
      }

      if (walletCharged) {
        toast.success(message || "Project posted and payment deducted from wallet!");
      } else if (insufficientFunds) {
        toast.warning(message || "Project posted but wallet has insufficient funds. Please add funds.", {
          duration: 5000
        });
      } else {
        toast.success("Project posted successfully!");
      }
      
      setLocation("/dashboard?tab=projects");
    } catch (error) {
      console.error("Error creating project:", error);
      toast.error(error instanceof Error ? error.message : "Failed to post project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/dashboard")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
          <div className="flex-1" />
          <h1 className="text-xl font-bold text-slate-900">Post New Project</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <Card className="bg-white mb-6">
            <CardHeader>
              <CardTitle>Assignment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Assignment Title *</Label>
                  <Input
                    id="title"
                    placeholder="Enter assignment title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    data-testid="input-title"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject *</Label>
                  <Select
                    value={formData.subject}
                    onValueChange={(value) =>
                      setFormData({ ...formData, subject: value })
                    }
                  >
                    <SelectTrigger id="subject" data-testid="select-subject">
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map((subject) => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Document Type *</Label>
                <div className="flex flex-wrap gap-6">
                  {["Word", "PPT", "Excel", "Miscellaneous"].map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`doc-${type}`}
                        checked={formData.documentTypes.includes(type)}
                        onCheckedChange={(checked) =>
                          handleDocumentTypeChange(type, checked === true)
                        }
                        data-testid={`checkbox-${type.toLowerCase()}`}
                      />
                      <label
                        htmlFor={`doc-${type}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {type}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {formData.documentTypes.includes("Word") && (
                  <div className="space-y-2">
                    <Label htmlFor="words">Number of Words *</Label>
                    <Input
                      id="words"
                      type="number"
                      min="0"
                      placeholder="e.g., 1500"
                      value={formData.numberOfWords || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numberOfWords: parseInt(e.target.value) || 0,
                        })
                      }
                      data-testid="input-words"
                    />
                    <p className="text-xs text-slate-500">Required for Word documents</p>
                  </div>
                )}

                {formData.documentTypes.includes("PPT") && (
                  <div className="space-y-2">
                    <Label htmlFor="slides">Number of Slides *</Label>
                    <Input
                      id="slides"
                      type="number"
                      min="0"
                      placeholder="e.g., 15"
                      value={formData.numberOfSlides || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numberOfSlides: parseInt(e.target.value) || 0,
                        })
                      }
                      data-testid="input-slides"
                    />
                    <p className="text-xs text-slate-500">Required for PPT presentations</p>
                  </div>
                )}

                {(formData.documentTypes.includes("Excel") || formData.documentTypes.includes("Miscellaneous")) && (
                  <div className="space-y-2">
                    <Label htmlFor="pages">Number of Pages</Label>
                    <Input
                      id="pages"
                      type="number"
                      min="0"
                      placeholder="0"
                      value={formData.numberOfPages || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numberOfPages: parseInt(e.target.value) || 0,
                        })
                      }
                      data-testid="input-pages"
                    />
                    <p className="text-xs text-slate-500">For Excel/Other documents</p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="englishLevel">English Level</Label>
                  <Select
                    value={formData.englishLevel}
                    onValueChange={(value) =>
                      setFormData({ ...formData, englishLevel: value })
                    }
                  >
                    <SelectTrigger
                      id="englishLevel"
                      data-testid="select-english-level"
                    >
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      {englishLevels.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="referencingStyle">Referencing Style</Label>
                  <Select
                    value={formData.referencingStyle}
                    onValueChange={(value) =>
                      setFormData({ ...formData, referencingStyle: value })
                    }
                  >
                    <SelectTrigger
                      id="referencingStyle"
                      data-testid="select-referencing"
                    >
                      <SelectValue placeholder="Select style" />
                    </SelectTrigger>
                    <SelectContent>
                      {referencingStyles.map((style) => (
                        <SelectItem key={style} value={style}>
                          {style}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadline">Deadline *</Label>
                  <Input
                    id="deadline"
                    type="datetime-local"
                    value={formData.deadline}
                    onChange={(e) =>
                      setFormData({ ...formData, deadline: e.target.value })
                    }
                    data-testid="input-deadline"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your assignment requirements..."
                  className="min-h-[120px]"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  data-testid="textarea-description"
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing Preview */}
          <Card className="bg-white mb-6 border-blue-200" data-testid="card-pricing-preview">
            <CardHeader className="bg-blue-50 border-b border-blue-200">
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Calculator className="w-5 h-5" />
                Estimated Price
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {loadingPricing ? (
                <div className="flex items-center gap-2 text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Calculating price...
                </div>
              ) : !pricingPreview ? (
                <div className="flex items-center gap-2 text-slate-500">
                  <Info className="w-4 h-4" />
                  Select document type and enter word count/pages to see pricing
                </div>
              ) : !pricingPreview.hasPlan ? (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-amber-800">{pricingPreview.message}</p>
                </div>
              ) : pricingPreview.pricing?.requiresAdminApproval ? (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-amber-800 font-medium">Admin Approval Required</p>
                  <p className="text-amber-700 text-sm mt-1">
                    {pricingPreview.pricing.message}
                  </p>
                  {pricingPreview.pricing.breakdown && pricingPreview.pricing.breakdown.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {pricingPreview.pricing.breakdown.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-amber-700">{item.type}: {item.description}</span>
                          <span className="text-amber-800">
                            {item.amount !== null ? `AED ${item.amount}` : "Pending approval"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                      {pricingPreview.planName} Plan
                    </Badge>
                  </div>
                  
                  {pricingPreview.pricing?.breakdown && pricingPreview.pricing.breakdown.length > 0 && (
                    <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                      {pricingPreview.pricing.breakdown.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-slate-600">{item.type}: {item.description}</span>
                          <span className="font-medium text-slate-800">
                            {item.amount !== null ? `AED ${item.amount}` : "TBD"}
                          </span>
                        </div>
                      ))}
                      <div className="border-t border-slate-200 pt-2 mt-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Subtotal</span>
                          <span className="font-medium text-slate-800">AED {pricingPreview.pricing.subtotal}</span>
                        </div>
                        {pricingPreview.pricing.discountAmount && pricingPreview.pricing.discountAmount > 0 && (
                          <div className="flex justify-between text-sm text-green-600">
                            <span>Discount</span>
                            <span>-AED {pricingPreview.pricing.discountAmount}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <span className="text-lg font-medium text-blue-800">Estimated Total</span>
                    <span className="text-2xl font-bold text-blue-700" data-testid="text-estimated-total">
                      AED {pricingPreview.pricing?.total || 0}
                    </span>
                  </div>

                  {/* Wallet Balance Check */}
                  <div className="mt-4 p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-emerald-600" />
                        <span className="font-medium text-slate-700">Wallet Balance</span>
                      </div>
                      {loadingWallet ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                      ) : (
                        <span className={`font-bold ${walletBalance !== null && walletBalance >= (pricingPreview.pricing?.total || 0) ? 'text-emerald-600' : 'text-red-600'}`}>
                          AED {walletBalance?.toFixed(2) || "0.00"}
                        </span>
                      )}
                    </div>
                    
                    {!loadingWallet && walletBalance !== null && pricingPreview.pricing?.total && walletBalance < pricingPreview.pricing.total && (
                      <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-200 flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-red-700 font-medium">Insufficient Wallet Balance</p>
                          <p className="text-red-600 text-sm mt-1">
                            You need AED {(pricingPreview.pricing.total - walletBalance).toFixed(2)} more to submit this project. 
                            Please add funds to your wallet or contact admin.
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {!loadingWallet && walletBalance !== null && pricingPreview.pricing?.total && walletBalance >= pricingPreview.pricing.total && (
                      <p className="mt-2 text-emerald-600 text-sm flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                        Amount will be deducted from your wallet upon submission
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white mb-6">
            <CardHeader>
              <CardTitle>Guidelines & Supporting Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  multiple
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg"
                  data-testid="input-file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <FileUp className="w-10 h-10 text-slate-400 mb-4" />
                  <p className="text-slate-600 font-medium mb-1">
                    Upload Assignment Guidelines and Supporting Docs
                  </p>
                  <p className="text-slate-400 text-sm">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-slate-400 text-xs mt-2">
                    PDF, DOC, DOCX, TXT, PPT, XLS, Images (Max 10MB each)
                  </p>
                </label>
              </div>

              {pendingFiles.length > 0 && (
                <div className="space-y-2">
                  <Label>Selected Files ({pendingFiles.length})</Label>
                  <div className="space-y-2">
                    {pendingFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-slate-50 p-3 rounded-lg"
                        data-testid={`file-item-${index}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <FileUp className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-medium text-slate-700">
                            {file.name}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          className="text-slate-500 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/dashboard")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="min-w-[150px]"
              data-testid="button-submit"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Post Project
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2, FileUp, X, Send } from "lucide-react";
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

  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    documentTypes: [] as string[],
    numberOfPages: 0,
    numberOfWords: 0,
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

      const { project } = await response.json();

      // Upload files if any
      if (pendingFiles.length > 0) {
        await uploadFiles(project.id);
      }

      toast.success("Project posted successfully!");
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="words">Number of Words</Label>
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

                <div className="space-y-2">
                  <Label htmlFor="pages">Number of Pages/Slides</Label>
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
                  <p className="text-xs text-slate-500">For PPT/slides</p>
                </div>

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

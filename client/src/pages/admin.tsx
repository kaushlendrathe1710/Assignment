import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  LogOut, Loader2, Users, FileText, Download, 
  LayoutDashboard, Settings, Shield, Search,
  Trash2, UserPlus, UserMinus, Crown, CreditCard, Plus, Edit, Check, Briefcase, Eye,
  ArrowUpDown, ChevronDown, ChevronUp, MoreVertical, MessageCircle, ChevronLeft, ChevronRight,
  BookOpen, GraduationCap, X, Wallet, TrendingUp, TrendingDown, ArrowDownCircle, ArrowUpCircle, RefreshCw, Sparkles, DollarSign, Clock
} from "lucide-react";
import { toast } from "sonner";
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
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function StudentPlanForm({ 
  plan, 
  onSave, 
  onCancel 
}: { 
  plan: StudentPlan | null; 
  onSave: (plan: Partial<StudentPlan>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: plan?.name || "",
    description: plan?.description || "",
    basePrice: plan?.basePrice || 0,
    currency: plan?.currency || "AED",
    validityDays: plan?.validityDays || 30,
    isActive: plan?.isActive ?? true,
    sortOrder: plan?.sortOrder || 0,
  });

  const handleSubmit = () => {
    const data: Partial<StudentPlan> = {
      ...formData,
      id: plan?.id,
    };
    onSave(data);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-slate-300 mb-2 block">Plan Name</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Premium"
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-student-plan-name"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Base Price (AED)</Label>
          <Input
            type="number"
            value={formData.basePrice}
            onChange={(e) => setFormData({ ...formData, basePrice: parseInt(e.target.value) || 0 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-student-plan-price"
          />
        </div>
        <div className="md:col-span-2">
          <Label className="text-slate-300 mb-2 block">Description</Label>
          <Input
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Plan description..."
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-student-plan-desc"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Validity (days)</Label>
          <Input
            type="number"
            value={formData.validityDays}
            onChange={(e) => setFormData({ ...formData, validityDays: parseInt(e.target.value) || 30 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-student-plan-validity"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Sort Order</Label>
          <Input
            type="number"
            value={formData.sortOrder}
            onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-student-plan-order"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="student-plan-active"
            checked={formData.isActive}
            onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
          />
          <Label htmlFor="student-plan-active" className="text-slate-300">Active</Label>
        </div>
      </div>
      <div className="flex gap-2 justify-end mt-4">
        <Button variant="outline" className="border-slate-600 text-slate-300" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit}>
          {plan ? "Update Plan" : "Create Plan"}
        </Button>
      </div>
    </div>
  );
}

function DiscountForm({ 
  discount, 
  plans,
  onSave, 
  onCancel 
}: { 
  discount: PlanDiscount | null;
  plans: StudentPlan[];
  onSave: (discount: Partial<PlanDiscount>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: discount?.name || "",
    planId: discount?.planId || "",
    discountType: discount?.discountType || "percentage",
    discountValue: discount?.discountValue || 0,
    appliesTo: discount?.appliesTo || "all",
    isActive: discount?.isActive ?? true,
    validFrom: discount?.validFrom || "",
    validUntil: discount?.validUntil || "",
  });

  const handleSubmit = () => {
    const data: Partial<PlanDiscount> = {
      ...formData,
      id: discount?.id,
      planId: formData.planId || null,
      validFrom: formData.validFrom || null,
      validUntil: formData.validUntil || null,
    };
    onSave(data);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-slate-300 mb-2 block">Discount Name</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Early Bird Discount"
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-discount-name"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Apply to Plan</Label>
          <Select 
            value={formData.planId || "all"} 
            onValueChange={(v) => setFormData({ ...formData, planId: v === "all" ? "" : v })}
          >
            <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
              <SelectValue placeholder="Select plan" />
            </SelectTrigger>
            <SelectContent className="bg-slate-700 border-slate-600">
              <SelectItem value="all" className="text-white">All Plans</SelectItem>
              {plans.map((p) => (
                <SelectItem key={p.id} value={p.id} className="text-white">{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Discount Type</Label>
          <Select 
            value={formData.discountType} 
            onValueChange={(v) => setFormData({ ...formData, discountType: v })}
          >
            <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent className="bg-slate-700 border-slate-600">
              <SelectItem value="percentage" className="text-white">Percentage (%)</SelectItem>
              <SelectItem value="fixed" className="text-white">Fixed Amount (AED)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">
            Discount Value {formData.discountType === "percentage" ? "(%)" : "(AED)"}
          </Label>
          <Input
            type="number"
            value={formData.discountValue}
            onChange={(e) => setFormData({ ...formData, discountValue: parseInt(e.target.value) || 0 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-discount-value"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="discount-active"
            checked={formData.isActive}
            onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
          />
          <Label htmlFor="discount-active" className="text-slate-300">Active</Label>
        </div>
      </div>
      <div className="flex gap-2 justify-end mt-4">
        <Button variant="outline" className="border-slate-600 text-slate-300" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="bg-purple-600 hover:bg-purple-700" onClick={handleSubmit}>
          {discount ? "Update Discount" : "Create Discount"}
        </Button>
      </div>
    </div>
  );
}

function PricingRateEditor({ 
  planId, 
  rates,
  onSave, 
  onDelete 
}: { 
  planId: string;
  rates: PlanPricingRate[];
  onSave: (rate: Partial<PlanPricingRate>) => void;
  onDelete: (rateId: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingRate, setEditingRate] = useState<PlanPricingRate | null>(null);
  const [formData, setFormData] = useState({
    documentType: "",
    unit: "word",
    ratePerUnit: 0 as number | null,
    basePrice: 0 as number | null,
    additionalRate: 0 as number | null,
    minPayment: 0 as number | null,
    requiresAdminApproval: false,
  });

  const handleOpenForm = (rate?: PlanPricingRate) => {
    if (rate) {
      setEditingRate(rate);
      setFormData({
        documentType: rate.documentType,
        unit: rate.unit,
        ratePerUnit: rate.ratePerUnit,
        basePrice: rate.basePrice,
        additionalRate: rate.additionalRate,
        minPayment: rate.minPayment,
        requiresAdminApproval: rate.requiresAdminApproval,
      });
    } else {
      setEditingRate(null);
      setFormData({
        documentType: "",
        unit: "word",
        ratePerUnit: 0,
        basePrice: 0,
        additionalRate: 0,
        minPayment: 0,
        requiresAdminApproval: false,
      });
    }
    setShowForm(true);
  };

  const handleSave = () => {
    onSave({
      id: editingRate?.id,
      ...formData,
    });
    setShowForm(false);
    setEditingRate(null);
  };

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" className="border-slate-600 text-slate-300">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="bg-slate-700 border-slate-600">
          <DropdownMenuItem 
            className="text-white cursor-pointer"
            onClick={() => handleOpenForm()}
          >
            <Plus className="w-4 h-4 mr-2" /> Add Rate
          </DropdownMenuItem>
          {rates.map((rate) => (
            <DropdownMenuItem 
              key={rate.id}
              className="text-white cursor-pointer"
              onClick={() => handleOpenForm(rate)}
            >
              <Edit className="w-4 h-4 mr-2" /> Edit {rate.documentType}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingRate ? "Edit Pricing Rate" : "Add Pricing Rate"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-slate-300 mb-2 block">Document Type</Label>
              <Select 
                value={formData.documentType} 
                onValueChange={(v) => setFormData({ ...formData, documentType: v })}
              >
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="word" className="text-white">Word Document</SelectItem>
                  <SelectItem value="ppt" className="text-white">PowerPoint</SelectItem>
                  <SelectItem value="excel" className="text-white">Excel</SelectItem>
                  <SelectItem value="miscellaneous" className="text-white">Miscellaneous</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-slate-300 mb-2 block">Unit</Label>
              <Select 
                value={formData.unit} 
                onValueChange={(v) => setFormData({ ...formData, unit: v })}
              >
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="word" className="text-white">Per Word</SelectItem>
                  <SelectItem value="slide" className="text-white">Per Slide</SelectItem>
                  <SelectItem value="item" className="text-white">Per Item</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="requires-approval"
                checked={formData.requiresAdminApproval}
                onCheckedChange={(checked) => setFormData({ 
                  ...formData, 
                  requiresAdminApproval: checked
                })}
              />
              <Label htmlFor="requires-approval" className="text-slate-300">
                Requires Admin Quote (no fixed rate)
              </Label>
            </div>
            {!formData.requiresAdminApproval && formData.documentType === 'word' && (
              <>
                <div className="border border-slate-600 rounded-lg p-4 space-y-4">
                  <h4 className="text-white font-medium">Word Document Pricing</h4>
                  <div>
                    <Label className="text-slate-300 mb-2 block">Base Price (≤1000 words) in AED</Label>
                    <Input
                      type="number"
                      value={formData.basePrice || 0}
                      onChange={(e) => setFormData({ ...formData, basePrice: parseInt(e.target.value) || 0 })}
                      className="bg-slate-700 border-slate-600 text-white"
                      data-testid="input-base-price"
                    />
                    <p className="text-xs text-slate-400 mt-1">Price for projects up to 1000 words</p>
                  </div>
                  <div>
                    <Label className="text-slate-300 mb-2 block">Additional Rate (per 100 words) in AED</Label>
                    <Input
                      type="number"
                      value={formData.additionalRate || 0}
                      onChange={(e) => setFormData({ ...formData, additionalRate: parseInt(e.target.value) || 0 })}
                      className="bg-slate-700 border-slate-600 text-white"
                      data-testid="input-additional-rate"
                    />
                    <p className="text-xs text-slate-400 mt-1">Rate for each additional 100 words over 1000</p>
                  </div>
                </div>
              </>
            )}
            {!formData.requiresAdminApproval && formData.documentType === 'ppt' && (
              <>
                <div className="border border-slate-600 rounded-lg p-4 space-y-4">
                  <h4 className="text-white font-medium">PPT Pricing</h4>
                  <div>
                    <Label className="text-slate-300 mb-2 block">Rate per Slide (AED)</Label>
                    <Input
                      type="number"
                      value={formData.ratePerUnit || 0}
                      onChange={(e) => setFormData({ ...formData, ratePerUnit: parseInt(e.target.value) || 0 })}
                      className="bg-slate-700 border-slate-600 text-white"
                      data-testid="input-rate-value"
                    />
                  </div>
                  <div>
                    <Label className="text-slate-300 mb-2 block">Minimum Payment (AED)</Label>
                    <Input
                      type="number"
                      value={formData.minPayment || 0}
                      onChange={(e) => setFormData({ ...formData, minPayment: parseInt(e.target.value) || 0 })}
                      className="bg-slate-700 border-slate-600 text-white"
                      data-testid="input-min-payment"
                    />
                    <p className="text-xs text-slate-400 mt-1">Minimum payment regardless of slide count</p>
                  </div>
                </div>
              </>
            )}
            <div className="flex gap-2 justify-between mt-4">
              {editingRate && (
                <Button 
                  variant="outline" 
                  className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                  onClick={() => {
                    onDelete(editingRate.id);
                    setShowForm(false);
                  }}
                >
                  Delete
                </Button>
              )}
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" className="border-slate-600 text-slate-300" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>
                  {editingRate ? "Update" : "Add"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PlanForm({ 
  plan, 
  onSave, 
  onCancel 
}: { 
  plan: SubscriptionPlan | null; 
  onSave: (plan: Partial<SubscriptionPlan>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: plan?.name || "",
    price: plan?.price || 0,
    downloadLimit: plan?.downloadLimit || 1,
    validityDays: plan?.validityDays || 0,
    hasWatermark: plan?.hasWatermark ?? true,
    watermarkText: plan?.watermarkText || "Mymegaminds",
    allowWordExport: plan?.allowWordExport ?? false,
    isActive: plan?.isActive ?? true,
    isDefault: plan?.isDefault ?? false,
    sortOrder: plan?.sortOrder || 0,
  });

  const handleSubmit = () => {
    const data: Partial<SubscriptionPlan> = {
      ...formData,
      id: plan?.id,
    };
    onSave(data);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-slate-300 mb-2 block">Plan Name</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Premium"
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-plan-name"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Price (AED)</Label>
          <Input
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-plan-price"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Download Limit</Label>
          <Input
            type="number"
            value={formData.downloadLimit}
            onChange={(e) => setFormData({ ...formData, downloadLimit: parseInt(e.target.value) || 1 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-plan-downloads"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Validity (days, 0 = lifetime)</Label>
          <Input
            type="number"
            value={formData.validityDays}
            onChange={(e) => setFormData({ ...formData, validityDays: parseInt(e.target.value) || 0 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-plan-validity"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Watermark Text</Label>
          <Input
            value={formData.watermarkText}
            onChange={(e) => setFormData({ ...formData, watermarkText: e.target.value })}
            placeholder="e.g., Mymegaminds"
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-plan-watermark"
          />
        </div>
        <div>
          <Label className="text-slate-300 mb-2 block">Sort Order</Label>
          <Input
            type="number"
            value={formData.sortOrder}
            onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
            className="bg-slate-700 border-slate-600 text-white"
            data-testid="input-plan-sort"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 pt-2">
        <div className="flex items-center gap-2">
          <Switch
            checked={formData.hasWatermark}
            onCheckedChange={(checked) => setFormData({ ...formData, hasWatermark: checked })}
            data-testid="switch-watermark"
          />
          <Label className="text-slate-300">Has Watermark</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={formData.allowWordExport}
            onCheckedChange={(checked) => setFormData({ ...formData, allowWordExport: checked })}
            data-testid="switch-word"
          />
          <Label className="text-slate-300">Allow Word Export</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={formData.isActive}
            onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            data-testid="switch-active"
          />
          <Label className="text-slate-300">Active</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={formData.isDefault}
            onCheckedChange={(checked) => setFormData({ ...formData, isDefault: checked })}
            data-testid="switch-default"
          />
          <Label className="text-slate-300">Default Plan</Label>
        </div>
      </div>

      <div className="flex gap-2 pt-4">
        <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700" data-testid="button-save-plan">
          <Check className="w-4 h-4 mr-2" /> Save Plan
        </Button>
        <Button variant="outline" onClick={onCancel} className="border-slate-600 text-slate-300" data-testid="button-cancel-plan">
          Cancel
        </Button>
      </div>
    </div>
  );
}

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  downloadLimit: number;
  validityDays: number;
  hasWatermark: boolean;
  watermarkText: string | null;
  allowWordExport: boolean;
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
}

interface UserData {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: string;
}

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: string;
  createdAt: string;
}

interface Stats {
  totalUsers: number;
  totalResumes: number;
  totalDownloads: number;
  newUsersToday: number;
}

interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  downloadsUsed: number;
  downloadsRemaining: number;
  startDate: string;
  endDate: string | null;
  isActive: boolean;
  paymentReference: string | null;
  userEmail?: string;
  userName?: string | null;
  planName?: string;
  planPrice?: number;
}

interface Project {
  id: string;
  userId: string;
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
  assignedTo: string | null;
  assignedCoAdmin: string | null;
  tutorPayment: string | null;
  sPayment: string | null;
  feedbackReview: string | null;
  additionalNotes: string | null;
  createdAt: string;
  updatedAt: string;
  userEmail?: string;
  userName?: string | null;
  assignedToName?: string | null;
  assignedCoAdminName?: string | null;
  files?: { id: string; fileName: string; fileUrl: string; }[];
}

interface Tutor {
  id: string;
  name: string | null;
  email: string;
  phone?: string | null;
  tutorSkills?: string | null;
  tutorBio?: string | null;
  tutorApproved?: boolean;
  tutorStatus?: string;
  tutorStatusReason?: string | null;
  tutorStatusUpdatedAt?: string | null;
  createdAt?: string;
}

interface ProjectApplication {
  id: string;
  projectId: string;
  tutorId: string;
  status: string;
  appliedAt: string;
  updatedAt: string;
  tutorName: string | null;
  tutorEmail: string;
  tutorApproved: boolean | null;
}

interface StudentPlan {
  id: string;
  name: string;
  description: string | null;
  basePrice: number;
  currency: string;
  validityDays: number;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  rates?: PlanPricingRate[];
  discounts?: PlanDiscount[];
}

interface PlanPricingRate {
  id: string;
  planId: string;
  documentType: string;
  unit: string;
  ratePerUnit: number | null;
  basePrice: number | null;
  additionalRate: number | null;
  minPayment: number | null;
  requiresAdminApproval: boolean;
  createdAt: string;
}

interface PlanDiscount {
  id: string;
  planId: string | null;
  name: string;
  discountType: string;
  discountValue: number;
  appliesTo: string;
  isActive: boolean;
  validFrom: string | null;
  validUntil: string | null;
  createdAt: string;
}

interface WalletWithUser {
  id: string;
  userId: string;
  balance: number;
  totalDeposited: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
  };
}

interface WalletStats {
  totalDeposits: number;
  totalCharges: number;
  totalRefunds: number;
  totalBalance: number;
  walletCount: number;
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

interface WalletDetail {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
  };
  wallet: {
    id: string;
    balance: number;
    totalDeposited: number;
    totalSpent: number;
    createdAt: string;
    updatedAt: string;
  };
  transactions: WalletTransaction[];
}

export default function AdminDashboard() {
  const [_, setLocation] = useLocation();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const [promoteUserId, setPromoteUserId] = useState<string | null>(null);
  const [demoteUserId, setDemoteUserId] = useState<string | null>(null);
  
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [showNewPlanForm, setShowNewPlanForm] = useState(false);
  const [activateUserId, setActivateUserId] = useState<string | null>(null);
  const [activatePlanId, setActivatePlanId] = useState<string>("");
  const [paymentRef, setPaymentRef] = useState("");
  const [subSearchQuery, setSubSearchQuery] = useState("");
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectSearchQuery, setProjectSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState(false);
  const [projectTab, setProjectTab] = useState("All");
  const [projectSortKey, setProjectSortKey] = useState<"assignmentId" | "deadline" | "assignedTo">("deadline");
  const [projectSortDir, setProjectSortDir] = useState<"asc" | "desc">("desc");

  const [pendingTutors, setPendingTutors] = useState<Tutor[]>([]);
  const [approvedTutors, setApprovedTutors] = useState<Tutor[]>([]);
  const [rejectedTutors, setRejectedTutors] = useState<Tutor[]>([]);
  const [blockedTutors, setBlockedTutors] = useState<Tutor[]>([]);
  const [deletedTutors, setDeletedTutors] = useState<Tutor[]>([]);
  const [tutorSearchQuery, setTutorSearchQuery] = useState("");
  const [tutorTab, setTutorTab] = useState<"pending" | "approved" | "rejected" | "blocked" | "deleted">("pending");
  const [tutorActionReason, setTutorActionReason] = useState("");
  const [showReasonDialog, setShowReasonDialog] = useState<{tutorId: string; action: string} | null>(null);

  const [showApplicationsDialog, setShowApplicationsDialog] = useState<string | null>(null);
  const [projectApplications, setProjectApplications] = useState<ProjectApplication[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [assigningTutor, setAssigningTutor] = useState<string | null>(null);

  const [showSubmissionReviewDialog, setShowSubmissionReviewDialog] = useState<string | null>(null);
  const [currentSubmission, setCurrentSubmission] = useState<any>(null);
  const [loadingSubmission, setLoadingSubmission] = useState(false);
  const [reviewingSubmission, setReviewingSubmission] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const [studentPlans, setStudentPlans] = useState<StudentPlan[]>([]);
  const [showStudentPlanForm, setShowStudentPlanForm] = useState(false);
  const [editingStudentPlan, setEditingStudentPlan] = useState<StudentPlan | null>(null);
  const [planDiscounts, setPlanDiscounts] = useState<PlanDiscount[]>([]);
  const [showDiscountForm, setShowDiscountForm] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<PlanDiscount | null>(null);
  const [pricingConfig, setPricingConfig] = useState<Record<string, number>>({});

  // Wallet management state
  const [adminWallets, setAdminWallets] = useState<WalletWithUser[]>([]);
  const [walletStats, setWalletStats] = useState<WalletStats | null>(null);
  const [walletSearchQuery, setWalletSearchQuery] = useState("");
  const [loadingWallets, setLoadingWallets] = useState(false);
  const [selectedWalletUser, setSelectedWalletUser] = useState<string | null>(null);
  const [walletDetail, setWalletDetail] = useState<WalletDetail | null>(null);
  const [loadingWalletDetail, setLoadingWalletDetail] = useState(false);
  const [showAdjustDialog, setShowAdjustDialog] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustDescription, setAdjustDescription] = useState("");
  const [adjusting, setAdjusting] = useState(false);

  const projectTabs = [
    "All", "New Assignment", "Approved", "Urgent", "Broadcasted", 
    "Assigned", "Completed", "Accepted", "Change Order", "Rejected", "Cancelled"
  ];

  const filteredAndSortedProjects = projects
    .filter(p => {
      // Tab filter - maps tabs to assignmentStatus values
      // All: shows all projects
      // New Assignment: projects pending admin approval (assignmentStatus = "Pending")
      // Approved: admin approved projects (assignmentStatus = "Approved")
      // Urgent: projects with deadline within 24 hours OR past deadline
      // Cancelled: admin cancelled projects (assignmentStatus = "Cancelled")
      if (projectTab !== "All") {
        const matchesTab = (() => {
          switch (projectTab) {
            case "New Assignment":
              return p.assignmentStatus === "Pending";
            case "Approved":
              return p.assignmentStatus === "Approved";
            case "Urgent": {
              const deadline = new Date(p.deadline);
              const now = new Date();
              const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
              return hoursUntilDeadline <= 24 && p.assignmentStatus !== "Completed" && p.assignmentStatus !== "Cancelled";
            }
            case "Broadcasted":
              return p.assignmentStatus === "Broadcasted";
            case "Assigned":
              return p.assignmentStatus === "In-Progress";
            case "Completed":
              return p.assignmentStatus === "Completed";
            case "Accepted":
              return p.assignmentStatus === "Accepted";
            case "Rejected":
              return p.assignmentStatus === "Rejected";
            case "Change Order":
              return p.assignmentStatus === "Change Order";
            case "Cancelled":
              return p.assignmentStatus === "Cancelled";
            default:
              return true;
          }
        })();
        if (!matchesTab) return false;
      }
      // Search filter - applied in addition to tab filter
      if (projectSearchQuery) {
        const query = projectSearchQuery.toLowerCase();
        const matchesSearch = 
          p.assignmentId.toLowerCase().includes(query) ||
          p.title.toLowerCase().includes(query) ||
          p.subject.toLowerCase().includes(query) ||
          (p.userName && p.userName.toLowerCase().includes(query)) ||
          (p.userEmail && p.userEmail.toLowerCase().includes(query)) ||
          (p.assignedToName && p.assignedToName.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (projectSortKey === "assignmentId") {
        comparison = a.assignmentId.localeCompare(b.assignmentId);
      } else if (projectSortKey === "deadline") {
        comparison = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      } else if (projectSortKey === "assignedTo") {
        const nameA = a.assignedToName || "";
        const nameB = b.assignedToName || "";
        comparison = nameA.localeCompare(nameB);
      }
      return projectSortDir === "asc" ? comparison : -comparison;
    });

  const toggleProjectSort = (key: "assignmentId" | "deadline" | "assignedTo") => {
    if (projectSortKey === key) {
      setProjectSortDir(projectSortDir === "asc" ? "desc" : "asc");
    } else {
      setProjectSortKey(key);
      setProjectSortDir("asc");
    }
  };

  const getSortIcon = (key: "assignmentId" | "deadline" | "assignedTo") => {
    if (projectSortKey !== key) return <ArrowUpDown className="w-3 h-3 opacity-50" />;
    return projectSortDir === "asc" 
      ? <ChevronUp className="w-3 h-3" /> 
      : <ChevronDown className="w-3 h-3" />;
  };

  const handleApproveProject = async (projectId: string) => {
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentStatus: "Approved" }),
      });
      if (response.ok) {
        toast.success("Project approved successfully");
        fetchProjects();
      } else {
        toast.error("Failed to approve project");
      }
    } catch {
      toast.error("Failed to approve project");
    }
  };

  const handleCancelProject = async (projectId: string) => {
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentStatus: "Cancelled" }),
      });
      if (response.ok) {
        toast.success("Project cancelled successfully");
        fetchProjects();
      } else {
        toast.error("Failed to cancel project");
      }
    } catch {
      toast.error("Failed to cancel project");
    }
  };

  const handleBroadcastProject = async (projectId: string) => {
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentStatus: "Broadcasted" }),
      });
      if (response.ok) {
        toast.success("Project broadcasted successfully");
        fetchProjects();
      } else {
        toast.error("Failed to broadcast project");
      }
    } catch {
      toast.error("Failed to broadcast project");
    }
  };

  const fetchProjectApplications = async (projectId: string) => {
    setLoadingApplications(true);
    try {
      const response = await fetch(`/api/admin/projects/${projectId}/applications`);
      if (response.ok) {
        const data = await response.json();
        setProjectApplications(data.applications);
      } else {
        toast.error("Failed to fetch applications");
      }
    } catch {
      toast.error("Failed to fetch applications");
    } finally {
      setLoadingApplications(false);
    }
  };

  const handleOpenApplicationsDialog = async (projectId: string) => {
    setShowApplicationsDialog(projectId);
    await fetchProjectApplications(projectId);
  };

  const handleAssignTutorFromApplication = async (projectId: string, tutorId: string) => {
    setAssigningTutor(tutorId);
    try {
      const response = await fetch(`/api/admin/projects/${projectId}/assign-from-application`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tutorId }),
      });
      if (response.ok) {
        toast.success("Tutor assigned successfully");
        setShowApplicationsDialog(null);
        setProjectApplications([]);
        fetchProjects();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to assign tutor");
      }
    } catch {
      toast.error("Failed to assign tutor");
    } finally {
      setAssigningTutor(null);
    }
  };

  const handleOpenSubmissionReview = async (projectId: string) => {
    setShowSubmissionReviewDialog(projectId);
    setLoadingSubmission(true);
    setRejectionReason("");
    setAdminNotes("");
    try {
      const response = await fetch(`/api/admin/projects/${projectId}/latest-submission`);
      if (response.ok) {
        const data = await response.json();
        setCurrentSubmission(data.submission);
      } else {
        toast.error("Failed to fetch submission");
      }
    } catch {
      toast.error("Failed to fetch submission");
    } finally {
      setLoadingSubmission(false);
    }
  };

  const handleAcceptSubmission = async () => {
    if (!currentSubmission) return;
    setReviewingSubmission(true);
    try {
      const response = await fetch(`/api/admin/submissions/${currentSubmission.id}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: adminNotes || undefined }),
      });
      if (response.ok) {
        toast.success("Submission accepted successfully");
        setShowSubmissionReviewDialog(null);
        setCurrentSubmission(null);
        setAdminNotes("");
        fetchProjects();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to accept submission");
      }
    } catch {
      toast.error("Failed to accept submission");
    } finally {
      setReviewingSubmission(false);
    }
  };

  const handleRejectSubmission = async () => {
    if (!currentSubmission) return;
    if (!rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }
    setReviewingSubmission(true);
    try {
      const response = await fetch(`/api/admin/submissions/${currentSubmission.id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          reason: rejectionReason,
          notes: adminNotes || undefined
        }),
      });
      if (response.ok) {
        toast.success("Submission rejected. Tutor will need to resubmit.");
        setShowSubmissionReviewDialog(null);
        setCurrentSubmission(null);
        setRejectionReason("");
        setAdminNotes("");
        fetchProjects();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to reject submission");
      }
    } catch {
      toast.error("Failed to reject submission");
    } finally {
      setReviewingSubmission(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      fetchPlans();
      fetchUsers();
      if (activeTab === "overview") {
        fetchStats();
      } else if (activeTab === "subscriptions") {
        fetchSubscriptions();
      } else if (activeTab === "projects") {
        fetchProjects();
      } else if (activeTab === "tutors") {
        fetchTutors();
      } else if (activeTab === "student-plans") {
        fetchStudentPlans();
        fetchDiscounts();
        fetchPricingConfig();
      } else if (activeTab === "wallets") {
        fetchWallets();
      }
    }
  }, [activeTab, user]);

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        if (!data.isAdmin) {
          toast.error("Access denied. Admin privileges required.");
          setLocation("/dashboard");
          return;
        }
        setUser(data.user);
        fetchStats();
      } else {
        setLocation("/login");
      }
    } catch (error) {
      setLocation("/login");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await fetch("/api/admin/plans");
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans);
      }
    } catch (error) {
      console.error("Failed to fetch plans:", error);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch("/api/admin/subscriptions");
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data.subscriptions);
      }
    } catch (error) {
      console.error("Failed to fetch subscriptions:", error);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/admin/projects");
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects);
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    }
  };

  const fetchTutors = async () => {
    try {
      const [pendingRes, approvedRes, rejectedRes, blockedRes, deletedRes] = await Promise.all([
        fetch("/api/admin/tutors/pending"),
        fetch("/api/admin/tutors"),
        fetch("/api/admin/tutors/rejected"),
        fetch("/api/admin/tutors/blocked"),
        fetch("/api/admin/tutors/deleted")
      ]);
      
      if (pendingRes.ok) {
        const data = await pendingRes.json();
        setPendingTutors(data.tutors || []);
      }
      
      if (approvedRes.ok) {
        const data = await approvedRes.json();
        setApprovedTutors(data.tutors || []);
      }
      
      if (rejectedRes.ok) {
        const data = await rejectedRes.json();
        setRejectedTutors(data.tutors || []);
      }
      
      if (blockedRes.ok) {
        const data = await blockedRes.json();
        setBlockedTutors(data.tutors || []);
      }
      
      if (deletedRes.ok) {
        const data = await deletedRes.json();
        setDeletedTutors(data.tutors || []);
      }
    } catch (error) {
      console.error("Failed to fetch tutors:", error);
    }
  };

  const fetchStudentPlans = async () => {
    try {
      const response = await fetch("/api/admin/student-plans");
      if (response.ok) {
        const data = await response.json();
        setStudentPlans(data.plans || []);
      }
    } catch (error) {
      console.error("Failed to fetch student plans:", error);
    }
  };

  const fetchPricingConfig = async () => {
    try {
      const response = await fetch("/api/admin/pricing-config");
      if (response.ok) {
        const data = await response.json();
        setPricingConfig(data.config || {});
      }
    } catch (error) {
      console.error("Failed to fetch pricing config:", error);
    }
  };

  const handleUpdatePricingConfig = async (key: string, value: number) => {
    try {
      const response = await fetch(`/api/admin/pricing-config/${key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (response.ok) {
        setPricingConfig(prev => ({ ...prev, [key]: value }));
        toast.success("Pricing config updated");
      } else {
        toast.error("Failed to update pricing config");
      }
    } catch (error) {
      console.error("Failed to update pricing config:", error);
      toast.error("Failed to update pricing config");
    }
  };

  const fetchDiscounts = async () => {
    try {
      const response = await fetch("/api/admin/discounts");
      if (response.ok) {
        const data = await response.json();
        setPlanDiscounts(data.discounts || []);
      }
    } catch (error) {
      console.error("Failed to fetch discounts:", error);
    }
  };

  const fetchWallets = async () => {
    setLoadingWallets(true);
    try {
      const [walletsRes, statsRes] = await Promise.all([
        fetch("/api/admin/wallets"),
        fetch("/api/admin/wallets/stats")
      ]);
      
      if (walletsRes.ok) {
        const data = await walletsRes.json();
        setAdminWallets(data.wallets || []);
      }
      
      if (statsRes.ok) {
        const data = await statsRes.json();
        setWalletStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch wallets:", error);
    } finally {
      setLoadingWallets(false);
    }
  };

  const fetchWalletDetail = async (userId: string) => {
    setLoadingWalletDetail(true);
    try {
      const response = await fetch(`/api/admin/wallets/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setWalletDetail(data);
      }
    } catch (error) {
      console.error("Failed to fetch wallet detail:", error);
    } finally {
      setLoadingWalletDetail(false);
    }
  };

  const handleAdjustBalance = async () => {
    if (!showAdjustDialog || !adjustAmount || !adjustDescription) {
      toast.error("Please fill in all fields");
      return;
    }

    const amount = parseFloat(adjustAmount);
    if (isNaN(amount) || amount === 0) {
      toast.error("Please enter a valid non-zero amount");
      return;
    }

    setAdjusting(true);
    try {
      const response = await fetch(`/api/admin/wallets/${showAdjustDialog}/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          description: adjustDescription
        })
      });

      if (response.ok) {
        toast.success(`Balance ${amount > 0 ? 'credited' : 'debited'} successfully`);
        setShowAdjustDialog(null);
        setAdjustAmount("");
        setAdjustDescription("");
        fetchWallets();
        if (selectedWalletUser === showAdjustDialog) {
          fetchWalletDetail(showAdjustDialog);
        }
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to adjust balance");
      }
    } catch (error) {
      console.error("Failed to adjust balance:", error);
      toast.error("Failed to adjust balance");
    } finally {
      setAdjusting(false);
    }
  };

  const handleSaveStudentPlan = async (planData: Partial<StudentPlan>) => {
    try {
      const isEditing = !!planData.id;
      const url = isEditing 
        ? `/api/admin/student-plans/${planData.id}` 
        : "/api/admin/student-plans";
      const method = isEditing ? "PATCH" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(planData),
      });
      
      if (response.ok) {
        toast.success(isEditing ? "Plan updated successfully" : "Plan created successfully");
        setShowStudentPlanForm(false);
        setEditingStudentPlan(null);
        fetchStudentPlans();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to save plan");
      }
    } catch {
      toast.error("Failed to save plan");
    }
  };

  const handleDeleteStudentPlan = async (planId: string) => {
    if (!confirm("Are you sure you want to delete this plan? This will also delete all associated pricing rates.")) {
      return;
    }
    
    try {
      const response = await fetch(`/api/admin/student-plans/${planId}`, {
        method: "DELETE",
      });
      
      if (response.ok) {
        toast.success("Plan deleted successfully");
        fetchStudentPlans();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete plan");
      }
    } catch {
      toast.error("Failed to delete plan");
    }
  };

  const handleSavePricingRate = async (planId: string, rateData: Partial<PlanPricingRate>) => {
    try {
      const isEditing = !!rateData.id;
      const url = isEditing 
        ? `/api/admin/pricing-rates/${rateData.id}` 
        : `/api/admin/student-plans/${planId}/rates`;
      const method = isEditing ? "PATCH" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rateData),
      });
      
      if (response.ok) {
        toast.success(isEditing ? "Rate updated successfully" : "Rate created successfully");
        fetchStudentPlans();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to save rate");
      }
    } catch {
      toast.error("Failed to save rate");
    }
  };

  const handleDeletePricingRate = async (rateId: string) => {
    try {
      const response = await fetch(`/api/admin/pricing-rates/${rateId}`, {
        method: "DELETE",
      });
      
      if (response.ok) {
        toast.success("Rate deleted successfully");
        fetchStudentPlans();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete rate");
      }
    } catch {
      toast.error("Failed to delete rate");
    }
  };

  const handleSaveDiscount = async (discountData: Partial<PlanDiscount>) => {
    try {
      const isEditing = !!discountData.id;
      const url = isEditing 
        ? `/api/admin/discounts/${discountData.id}` 
        : "/api/admin/discounts";
      const method = isEditing ? "PATCH" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(discountData),
      });
      
      if (response.ok) {
        toast.success(isEditing ? "Discount updated successfully" : "Discount created successfully");
        setShowDiscountForm(false);
        setEditingDiscount(null);
        fetchDiscounts();
        fetchStudentPlans();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to save discount");
      }
    } catch {
      toast.error("Failed to save discount");
    }
  };

  const handleDeleteDiscount = async (discountId: string) => {
    try {
      const response = await fetch(`/api/admin/discounts/${discountId}`, {
        method: "DELETE",
      });
      
      if (response.ok) {
        toast.success("Discount deleted successfully");
        fetchDiscounts();
        fetchStudentPlans();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete discount");
      }
    } catch {
      toast.error("Failed to delete discount");
    }
  };

  const handleApproveTutor = async (tutorId: string) => {
    try {
      const response = await fetch(`/api/admin/tutors/${tutorId}/approve`, {
        method: "POST",
      });
      if (response.ok) {
        toast.success("Tutor approved successfully");
        fetchTutors();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to approve tutor");
      }
    } catch {
      toast.error("Failed to approve tutor");
    }
  };

  const handleRejectTutor = async (tutorId: string, reason?: string) => {
    try {
      const response = await fetch(`/api/admin/tutors/${tutorId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      if (response.ok) {
        toast.success("Tutor application rejected");
        fetchTutors();
        setShowReasonDialog(null);
        setTutorActionReason("");
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to reject tutor");
      }
    } catch {
      toast.error("Failed to reject tutor");
    }
  };

  const handleBlockTutor = async (tutorId: string, reason?: string) => {
    try {
      const response = await fetch(`/api/admin/tutors/${tutorId}/block`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      if (response.ok) {
        toast.success("Tutor blocked successfully");
        fetchTutors();
        setShowReasonDialog(null);
        setTutorActionReason("");
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to block tutor");
      }
    } catch {
      toast.error("Failed to block tutor");
    }
  };

  const handleUnblockTutor = async (tutorId: string) => {
    try {
      const response = await fetch(`/api/admin/tutors/${tutorId}/unblock`, {
        method: "POST",
      });
      if (response.ok) {
        toast.success("Tutor unblocked successfully");
        fetchTutors();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to unblock tutor");
      }
    } catch {
      toast.error("Failed to unblock tutor");
    }
  };

  const handleDeleteTutor = async (tutorId: string) => {
    try {
      const response = await fetch(`/api/admin/tutors/${tutorId}/delete`, {
        method: "POST",
      });
      if (response.ok) {
        toast.success("Tutor deleted successfully");
        fetchTutors();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete tutor");
      }
    } catch {
      toast.error("Failed to delete tutor");
    }
  };

  const handleRestoreTutor = async (tutorId: string, previousStatus?: string) => {
    try {
      const response = await fetch(`/api/admin/tutors/${tutorId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ previousStatus: previousStatus || "pending" }),
      });
      if (response.ok) {
        toast.success("Tutor restored successfully");
        fetchTutors();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to restore tutor");
      }
    } catch {
      toast.error("Failed to restore tutor");
    }
  };

  const handleUpdateProject = async (projectId: string, updates: Partial<Project>) => {
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (response.ok) {
        toast.success("Project updated");
        fetchProjects();
        setSelectedProject(null);
        setEditingProject(false);
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to update project");
      }
    } catch (error) {
      toast.error("Failed to update project");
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

  const handleDeleteUser = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("User deleted successfully");
        setUsers(users.filter(u => u.id !== id));
        fetchStats();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete user");
      }
    } catch (error) {
      toast.error("Failed to delete user");
    }
    setDeleteUserId(null);
  };

  const handlePromoteUser = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/users/${id}/promote`, { method: "POST" });
      if (response.ok) {
        toast.success("User promoted to admin");
        fetchUsers();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to promote user");
      }
    } catch (error) {
      toast.error("Failed to promote user");
    }
    setPromoteUserId(null);
  };

  const handleDemoteUser = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/users/${id}/demote`, { method: "POST" });
      if (response.ok) {
        toast.success("Admin demoted to user");
        fetchUsers();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to demote admin");
      }
    } catch (error) {
      toast.error("Failed to demote admin");
    }
    setDemoteUserId(null);
  };

  const handleSavePlan = async (plan: Partial<SubscriptionPlan>) => {
    try {
      const isNew = !plan.id;
      const url = isNew ? "/api/admin/plans" : `/api/admin/plans/${plan.id}`;
      const method = isNew ? "POST" : "PATCH";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(plan),
      });
      
      if (response.ok) {
        toast.success(isNew ? "Plan created" : "Plan updated");
        fetchPlans();
        setEditingPlan(null);
        setShowNewPlanForm(false);
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to save plan");
      }
    } catch (error) {
      toast.error("Failed to save plan");
    }
  };

  const handleDeletePlan = async (planId: string) => {
    if (!confirm("Are you sure you want to delete this plan?")) return;
    
    try {
      const response = await fetch(`/api/admin/plans/${planId}`, {
        method: "DELETE",
      });
      
      if (response.ok) {
        toast.success("Plan deleted");
        fetchPlans();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete plan");
      }
    } catch (error) {
      toast.error("Failed to delete plan");
    }
  };

  const handleActivateSubscription = async () => {
    if (!activateUserId || !activatePlanId) {
      toast.error("Please select a plan");
      return;
    }
    
    try {
      const response = await fetch("/api/admin/subscriptions/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: activateUserId,
          planId: activatePlanId,
          paymentReference: paymentRef || undefined,
        }),
      });
      
      if (response.ok) {
        toast.success("Subscription activated");
        fetchSubscriptions();
        setActivateUserId(null);
        setActivatePlanId("");
        setPaymentRef("");
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to activate subscription");
      }
    } catch (error) {
      toast.error("Failed to activate subscription");
    }
  };

  const handleDeactivateSubscription = async (subId: string) => {
    if (!confirm("Are you sure you want to deactivate this subscription?")) return;
    
    try {
      const response = await fetch(`/api/admin/subscriptions/${subId}/deactivate`, {
        method: "POST",
      });
      
      if (response.ok) {
        toast.success("Subscription deactivated");
        fetchSubscriptions();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to deactivate subscription");
      }
    } catch (error) {
      toast.error("Failed to deactivate subscription");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.name && u.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const regularUsers = filteredUsers.filter(u => u.role === "user" || u.role === "student");
  const adminUsers = filteredUsers.filter(u => u.role === "admin" || u.role === "superadmin");
  const tutorUsers = filteredUsers.filter(u => u.role === "tutor");

  const filterTutors = (tutors: Tutor[]) => tutors.filter(t =>
    t.email.toLowerCase().includes(tutorSearchQuery.toLowerCase()) ||
    (t.name && t.name.toLowerCase().includes(tutorSearchQuery.toLowerCase())) ||
    (t.tutorSkills && t.tutorSkills.toLowerCase().includes(tutorSearchQuery.toLowerCase()))
  );
  
  const filteredPendingTutors = filterTutors(pendingTutors);
  const filteredApprovedTutors = filterTutors(approvedTutors);
  const filteredRejectedTutors = filterTutors(rejectedTutors);
  const filteredBlockedTutors = filterTutors(blockedTutors);
  const filteredDeletedTutors = filterTutors(deletedTutors);
  
  const getCurrentTutorList = () => {
    switch (tutorTab) {
      case "pending": return filteredPendingTutors;
      case "approved": return filteredApprovedTutors;
      case "rejected": return filteredRejectedTutors;
      case "blocked": return filteredBlockedTutors;
      case "deleted": return filteredDeletedTutors;
      default: return filteredPendingTutors;
    }
  };

  const isSuperAdmin = user?.role === "superadmin";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const sidebarItems = [
    { id: "overview", icon: LayoutDashboard, label: "Dashboard" },
    { id: "users", icon: Users, label: "Users" },
    { id: "tutors", icon: GraduationCap, label: "Tutors" },
    { id: "projects", icon: Briefcase, label: "Projects" },
    { id: "wallets", icon: Wallet, label: "Student Wallets" },
    { id: "admins", icon: Shield, label: "Admins", superAdminOnly: true },
    { id: "student-plans", icon: BookOpen, label: "Student Plans", superAdminOnly: true },
    { id: "plans", icon: CreditCard, label: "Resume Plans", superAdminOnly: true },
    { id: "subscriptions", icon: CreditCard, label: "User Subscriptions" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  const filteredSubscriptions = subscriptions.filter(s => 
    (s.userEmail && s.userEmail.toLowerCase().includes(subSearchQuery.toLowerCase())) ||
    (s.userName && s.userName.toLowerCase().includes(subSearchQuery.toLowerCase())) ||
    (s.planName && s.planName.toLowerCase().includes(subSearchQuery.toLowerCase()))
  );

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "superadmin":
        return <Badge className="bg-amber-500 text-white"><Crown className="w-3 h-3 mr-1" /> Super Admin</Badge>;
      case "admin":
        return <Badge className="bg-blue-500 text-white"><Shield className="w-3 h-3 mr-1" /> Admin</Badge>;
      default:
        return <Badge variant="secondary">User</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 fixed left-0 top-0 h-full z-20 flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white">Admin</span>
              <p className="text-xs text-slate-400">Control Panel</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {sidebarItems.map((item) => {
            if (item.superAdminOnly && !isSuperAdmin) return null;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                  activeTab === item.id 
                    ? "bg-amber-500/20 text-amber-400 font-semibold" 
                    : "text-slate-400 hover:bg-slate-700 hover:text-white"
                }`}
                data-testid={`nav-${item.id}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <Link href="/dashboard">
            <Button variant="outline" className="w-full border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white">
              <FileText className="w-4 h-4 mr-2" /> User Dashboard
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 ml-64">
        {/* Top Bar */}
        <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
          <div className="px-8 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">
                {activeTab === "overview" && "Dashboard Overview"}
                {activeTab === "users" && "User Management"}
                {activeTab === "tutors" && "Tutor Management"}
                {activeTab === "projects" && "Project Management"}
                {activeTab === "wallets" && "Student Wallets"}
                {activeTab === "admins" && "Admin Management"}
                {activeTab === "student-plans" && "Student Pricing Plans"}
                {activeTab === "plans" && "Resume Subscription Plans"}
                {activeTab === "subscriptions" && "User Subscriptions"}
                {activeTab === "settings" && "Settings"}
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                {activeTab === "overview" && "Monitor your platform statistics"}
                {activeTab === "users" && "View and manage all registered users"}
                {activeTab === "tutors" && "Review pending tutor applications and manage approved tutors"}
                {activeTab === "projects" && "View and manage all academic projects"}
                {activeTab === "wallets" && "Manage student wallet balances and view transactions"}
                {activeTab === "admins" && "Manage admin access and permissions"}
                {activeTab === "student-plans" && "Configure pricing tiers and document rates for students"}
                {activeTab === "plans" && "Create and manage resume subscription plans"}
                {activeTab === "subscriptions" && "View and activate user subscriptions"}
                {activeTab === "settings" && "Configure system settings"}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right mr-2">
                <p className="text-sm font-medium text-white">{user?.name || "Admin"}</p>
                <p className="text-xs text-slate-400">{user?.role === "superadmin" ? "Super Admin" : "Admin"}</p>
              </div>
              <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 font-bold">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </div>
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="p-8">
          {activeTab === "overview" && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-white">{stats?.totalUsers || 0}</p>
                        <p className="text-slate-400 text-sm">Total Users</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <FileText className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-white">{stats?.totalResumes || 0}</p>
                        <p className="text-slate-400 text-sm">Resumes Created</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-violet-500/20 rounded-xl flex items-center justify-center">
                        <Download className="w-6 h-6 text-violet-400" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-white">{stats?.totalDownloads || 0}</p>
                        <p className="text-slate-400 text-sm">Total Downloads</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                        <UserPlus className="w-6 h-6 text-amber-400" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-white">{stats?.newUsersToday || 0}</p>
                        <p className="text-slate-400 text-sm">New Today</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Links */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card 
                  className="bg-gradient-to-br from-blue-600 to-blue-700 border-0 cursor-pointer hover:shadow-xl transition-shadow"
                  onClick={() => setActiveTab("users")}
                  data-testid="card-manage-users"
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                      <Users className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Manage Users</h3>
                      <p className="text-blue-100">View, search, and manage user accounts</p>
                    </div>
                  </CardContent>
                </Card>

                {isSuperAdmin && (
                  <Card 
                    className="bg-gradient-to-br from-amber-500 to-amber-600 border-0 cursor-pointer hover:shadow-xl transition-shadow"
                    onClick={() => setActiveTab("admins")}
                    data-testid="card-manage-admins"
                  >
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                        <Shield className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">Manage Admins</h3>
                        <p className="text-amber-100">Promote or demote admin access</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          )}

          {activeTab === "users" && (
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="border-b border-slate-700">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    All Users ({regularUsers.length})
                  </CardTitle>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 w-64"
                      data-testid="input-search-users"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700 hover:bg-slate-700/50">
                      <TableHead className="text-slate-300">User</TableHead>
                      <TableHead className="text-slate-300">Phone</TableHead>
                      <TableHead className="text-slate-300">Role</TableHead>
                      <TableHead className="text-slate-300">Joined</TableHead>
                      {isSuperAdmin && <TableHead className="text-slate-300 text-center">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {regularUsers.map((u) => (
                      <TableRow key={u.id} className="border-slate-700 hover:bg-slate-700/50" data-testid={`row-user-${u.id}`}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-600 rounded-full flex items-center justify-center text-white font-medium">
                              {u.name?.charAt(0).toUpperCase() || u.email.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-white">{u.name || "No name"}</p>
                              <p className="text-sm text-slate-400">{u.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-300">{u.phone || "-"}</TableCell>
                        <TableCell>{getRoleBadge(u.role)}</TableCell>
                        <TableCell className="text-slate-400">{formatDate(u.createdAt)}</TableCell>
                        {isSuperAdmin && (
                          <TableCell>
                            <div className="flex items-center justify-center gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white"
                                onClick={() => setPromoteUserId(u.id)}
                                data-testid={`button-promote-${u.id}`}
                              >
                                <UserPlus className="w-4 h-4 mr-1" /> Promote
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                                onClick={() => setDeleteUserId(u.id)}
                                data-testid={`button-delete-${u.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                    {regularUsers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={isSuperAdmin ? 5 : 4} className="text-center py-8 text-slate-400">
                          No users found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {activeTab === "projects" && (
            <div className="space-y-4">
              {/* Title and Navigation */}
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">All Projects</h2>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700" data-testid="button-prev-page">
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700" data-testid="button-next-page">
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto pb-2">
                {projectTabs.map((tab) => (
                  <Button
                    key={tab}
                    size="sm"
                    variant={projectTab === tab ? "default" : "ghost"}
                    className={
                      projectTab === tab
                        ? "bg-purple-600 hover:bg-purple-700 text-white whitespace-nowrap"
                        : "text-slate-400 hover:text-white hover:bg-slate-700 whitespace-nowrap"
                    }
                    onClick={() => setProjectTab(tab)}
                    data-testid={`tab-projects-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {tab}
                  </Button>
                ))}
              </div>

              {/* Search and View */}
              <div className="flex items-center justify-between">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search projects..."
                    value={projectSearchQuery}
                    onChange={(e) => setProjectSearchQuery(e.target.value)}
                    className="pl-9 bg-slate-800 border-slate-600 text-white placeholder:text-slate-400 w-72"
                    data-testid="input-search-projects"
                  />
                </div>
                <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700" data-testid="button-view-projects">
                  <Eye className="w-4 h-4 mr-2" /> View
                </Button>
              </div>

              {/* Projects Table */}
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700 hover:bg-slate-700/50">
                          <TableHead 
                            className={`cursor-pointer hover:text-white ${projectSortKey === "assignmentId" ? "text-white" : "text-slate-300"}`}
                            onClick={() => toggleProjectSort("assignmentId")}
                            data-testid="header-sort-assignment-id"
                          >
                            <div className="flex items-center gap-1">
                              Assignment Id
                              {getSortIcon("assignmentId")}
                            </div>
                          </TableHead>
                          <TableHead className="text-slate-300">Assignment Title</TableHead>
                          <TableHead className="text-slate-300">Subject</TableHead>
                          <TableHead 
                            className={`cursor-pointer hover:text-white ${projectSortKey === "deadline" ? "text-white" : "text-slate-300"}`}
                            onClick={() => toggleProjectSort("deadline")}
                            data-testid="header-sort-deadline"
                          >
                            <div className="flex items-center gap-1">
                              Deadline
                              {getSortIcon("deadline")}
                            </div>
                          </TableHead>
                          <TableHead className="text-slate-300">Student</TableHead>
                          <TableHead 
                            className={`cursor-pointer hover:text-white ${projectSortKey === "assignedTo" ? "text-white" : "text-slate-300"}`}
                            onClick={() => toggleProjectSort("assignedTo")}
                            data-testid="header-sort-assigned-to"
                          >
                            <div className="flex items-center gap-1">
                              Assigned To
                              {getSortIcon("assignedTo")}
                            </div>
                          </TableHead>
                          <TableHead className="text-slate-300">T Payment</TableHead>
                          <TableHead className="text-slate-300">S Payment</TableHead>
                          <TableHead className="text-slate-300">Pay Status</TableHead>
                          <TableHead className="text-slate-300">Status</TableHead>
                          <TableHead className="text-slate-300">Chat</TableHead>
                          <TableHead className="text-slate-300">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredAndSortedProjects.map((project) => (
                          <TableRow key={project.id} className="border-slate-700 hover:bg-slate-700/50" data-testid={`row-project-${project.id}`}>
                            <TableCell className="font-mono text-xs text-slate-300">{project.assignmentId}</TableCell>
                            <TableCell className="text-white">{project.title}</TableCell>
                            <TableCell className="text-slate-300 max-w-[150px] truncate">{project.subject}</TableCell>
                            <TableCell className="text-slate-300 whitespace-nowrap">
                              {new Date(project.deadline).toLocaleDateString('en-GB', { 
                                day: 'numeric', 
                                month: 'numeric', 
                                year: 'numeric' 
                              })} {new Date(project.deadline).toLocaleTimeString('en-GB', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </TableCell>
                            <TableCell className="text-slate-300">{project.userName || "-"}</TableCell>
                            <TableCell className="text-slate-300">{project.assignedToName || "-"}</TableCell>
                            <TableCell className="text-slate-300">{project.tutorPayment || "0"}</TableCell>
                            <TableCell className="text-slate-300">{project.sPayment || "0"}</TableCell>
                            <TableCell>
                              <span className={
                                project.status === "Paid" 
                                  ? "text-emerald-400" 
                                  : "text-amber-400"
                              }>
                                {project.status === "Paid" ? "Paid" : "Un-Paid"}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className={
                                project.assignmentStatus === "Completed" ? "text-emerald-400" :
                                project.assignmentStatus === "In-Progress" ? "text-blue-400" :
                                project.assignmentStatus === "Cancelled" ? "text-red-400" :
                                "text-amber-400"
                              }>
                                {project.assignmentStatus === "In-Progress" ? "Assigned" : project.assignmentStatus}
                              </span>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    className="text-slate-400 hover:text-white h-8 px-2"
                                    data-testid={`button-chat-${project.id}`}
                                  >
                                    Chat <ChevronDown className="w-3 h-3 ml-1" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="bg-slate-800 border-slate-700">
                                  <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer" data-testid={`menu-open-chat-${project.id}`}>
                                    <MessageCircle className="w-4 h-4 mr-2" />
                                    Open Chat
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer" data-testid={`menu-view-conversation-${project.id}`}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Conversation
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                            <TableCell>
                              {projectTab === "New Assignment" ? (
                                <div className="flex items-center gap-2">
                                  <Button 
                                    size="sm" 
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white h-7 px-3"
                                    onClick={() => handleApproveProject(project.id)}
                                    data-testid={`button-approve-${project.id}`}
                                  >
                                    <Check className="w-3 h-3 mr-1" />
                                    Approve
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white h-7 px-3"
                                    onClick={() => handleCancelProject(project.id)}
                                    data-testid={`button-cancel-${project.id}`}
                                  >
                                    <Trash2 className="w-3 h-3 mr-1" />
                                    Cancel
                                  </Button>
                                </div>
                              ) : projectTab === "Approved" ? (
                                <div className="flex items-center gap-2">
                                  <Button 
                                    size="sm" 
                                    className="bg-purple-600 hover:bg-purple-700 text-white h-7 px-3"
                                    onClick={() => handleBroadcastProject(project.id)}
                                    data-testid={`button-broadcast-${project.id}`}
                                  >
                                    Broadcast
                                  </Button>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button 
                                        size="icon" 
                                        variant="ghost" 
                                        className="text-slate-400 hover:text-white h-8 w-8"
                                        data-testid={`button-actions-${project.id}`}
                                      >
                                        <MoreVertical className="w-4 h-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="bg-slate-800 border-slate-700">
                                      <DropdownMenuItem 
                                        className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                                        onClick={() => { setSelectedProject(project); setEditingProject(true); }}
                                        data-testid={`menu-manage-${project.id}`}
                                      >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Manage
                                      </DropdownMenuItem>
                                      <DropdownMenuItem 
                                        className="text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer"
                                        onClick={() => handleCancelProject(project.id)}
                                        data-testid={`menu-cancel-${project.id}`}
                                      >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Cancel Project
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              ) : projectTab === "Broadcasted" ? (
                                <div className="flex items-center gap-2">
                                  <Button 
                                    size="sm" 
                                    className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-3"
                                    onClick={() => handleOpenApplicationsDialog(project.id)}
                                    data-testid={`button-applications-${project.id}`}
                                  >
                                    <Users className="w-3 h-3 mr-1" />
                                    Applications
                                  </Button>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button 
                                        size="icon" 
                                        variant="ghost" 
                                        className="text-slate-400 hover:text-white h-8 w-8"
                                        data-testid={`button-actions-${project.id}`}
                                      >
                                        <MoreVertical className="w-4 h-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="bg-slate-800 border-slate-700">
                                      <DropdownMenuItem 
                                        className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                                        onClick={() => { setSelectedProject(project); setEditingProject(true); }}
                                        data-testid={`menu-manage-${project.id}`}
                                      >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Manage
                                      </DropdownMenuItem>
                                      <DropdownMenuItem 
                                        className="text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer"
                                        onClick={() => handleCancelProject(project.id)}
                                        data-testid={`menu-cancel-${project.id}`}
                                      >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Cancel Project
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              ) : projectTab === "Completed" ? (
                                <div className="flex items-center gap-2">
                                  <Button 
                                    size="sm" 
                                    className="bg-yellow-600 hover:bg-yellow-700 text-white h-7 px-3"
                                    onClick={() => handleOpenSubmissionReview(project.id)}
                                    data-testid={`button-review-${project.id}`}
                                  >
                                    <FileText className="w-3 h-3 mr-1" />
                                    Review Submission
                                  </Button>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button 
                                        size="icon" 
                                        variant="ghost" 
                                        className="text-slate-400 hover:text-white h-8 w-8"
                                        data-testid={`button-actions-${project.id}`}
                                      >
                                        <MoreVertical className="w-4 h-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="bg-slate-800 border-slate-700">
                                      <DropdownMenuItem 
                                        className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                                        onClick={() => { setSelectedProject(project); setEditingProject(true); }}
                                        data-testid={`menu-manage-${project.id}`}
                                      >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Manage
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              ) : (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button 
                                      size="icon" 
                                      variant="ghost" 
                                      className="text-slate-400 hover:text-white h-8 w-8"
                                      data-testid={`button-actions-${project.id}`}
                                    >
                                      <MoreVertical className="w-4 h-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent className="bg-slate-800 border-slate-700">
                                    <DropdownMenuItem 
                                      className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                                      onClick={() => { setSelectedProject(project); setEditingProject(true); }}
                                      data-testid={`menu-manage-${project.id}`}
                                    >
                                      <Edit className="w-4 h-4 mr-2" />
                                      Manage
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      className="text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer"
                                      onClick={() => handleCancelProject(project.id)}
                                      data-testid={`menu-cancel-${project.id}`}
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Cancel Project
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                        {filteredAndSortedProjects.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={12} className="text-center py-8 text-slate-400">
                              No projects found
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "wallets" && (
            <div className="space-y-6">
              {/* Wallet Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-gradient-to-br from-emerald-600 to-green-700 border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-emerald-100 text-sm font-medium">Total Balance</p>
                        <p className="text-3xl font-bold text-white mt-1">
                          {walletStats ? `${walletStats.totalBalance.toFixed(2)} AED` : "0.00 AED"}
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                        <Wallet className="w-7 h-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium">Total Deposits</p>
                        <p className="text-3xl font-bold text-white mt-1">
                          {walletStats ? `${walletStats.totalDeposits.toFixed(2)} AED` : "0.00 AED"}
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                        <TrendingUp className="w-7 h-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-600 to-red-600 border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm font-medium">Total Charges</p>
                        <p className="text-3xl font-bold text-white mt-1">
                          {walletStats ? `${walletStats.totalCharges.toFixed(2)} AED` : "0.00 AED"}
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                        <TrendingDown className="w-7 h-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-600 to-violet-700 border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm font-medium">Active Wallets</p>
                        <p className="text-3xl font-bold text-white mt-1">
                          {walletStats?.walletCount || 0}
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                        <Users className="w-7 h-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Search and Actions */}
              <div className="flex items-center justify-between">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search by name or email..."
                    value={walletSearchQuery}
                    onChange={(e) => setWalletSearchQuery(e.target.value)}
                    className="pl-9 bg-slate-800 border-slate-600 text-white placeholder:text-slate-400 w-72"
                    data-testid="input-search-wallets"
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchWallets}
                  disabled={loadingWallets}
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loadingWallets ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>

              {/* Wallets Table */}
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="p-0">
                  {loadingWallets ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700 hover:bg-slate-700/50">
                          <TableHead className="text-slate-300">Student</TableHead>
                          <TableHead className="text-slate-300 text-right">Balance</TableHead>
                          <TableHead className="text-slate-300 text-right">Total Deposited</TableHead>
                          <TableHead className="text-slate-300 text-right">Total Spent</TableHead>
                          <TableHead className="text-slate-300">Created</TableHead>
                          <TableHead className="text-slate-300 text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {adminWallets
                          .filter(w => 
                            !walletSearchQuery ||
                            w.user.name?.toLowerCase().includes(walletSearchQuery.toLowerCase()) ||
                            w.user.email.toLowerCase().includes(walletSearchQuery.toLowerCase())
                          )
                          .map((wallet) => (
                            <TableRow key={wallet.id} className="border-slate-700 hover:bg-slate-700/50" data-testid={`row-wallet-${wallet.id}`}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 font-bold">
                                    {wallet.user.name?.charAt(0).toUpperCase() || wallet.user.email.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="text-white font-medium">{wallet.user.name || "No Name"}</p>
                                    <p className="text-slate-400 text-sm">{wallet.user.email}</p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className={`text-right font-semibold ${wallet.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {wallet.balance.toFixed(2)} AED
                              </TableCell>
                              <TableCell className="text-right text-blue-400">
                                {wallet.totalDeposited.toFixed(2)} AED
                              </TableCell>
                              <TableCell className="text-right text-orange-400">
                                {wallet.totalSpent.toFixed(2)} AED
                              </TableCell>
                              <TableCell className="text-slate-400 text-sm">
                                {new Date(wallet.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center justify-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                                    onClick={() => {
                                      setSelectedWalletUser(wallet.userId);
                                      fetchWalletDetail(wallet.userId);
                                    }}
                                    data-testid={`button-view-wallet-${wallet.id}`}
                                  >
                                    <Eye className="w-4 h-4 mr-1" />
                                    View
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-emerald-600 text-emerald-400 hover:bg-emerald-600/20"
                                    onClick={() => setShowAdjustDialog(wallet.userId)}
                                    data-testid={`button-adjust-wallet-${wallet.id}`}
                                  >
                                    <DollarSign className="w-4 h-4 mr-1" />
                                    Adjust
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        {adminWallets.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                              No wallets found
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              {/* Wallet Detail Dialog */}
              <Dialog open={!!selectedWalletUser} onOpenChange={(open) => !open && setSelectedWalletUser(null)}>
                <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-3xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                      <Wallet className="w-6 h-6 text-amber-400" />
                      Wallet Details
                    </DialogTitle>
                  </DialogHeader>
                  
                  {loadingWalletDetail ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
                    </div>
                  ) : walletDetail ? (
                    <div className="space-y-6">
                      {/* User Info */}
                      <div className="flex items-center gap-4 p-4 bg-slate-700/50 rounded-lg">
                        <div className="w-14 h-14 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 font-bold text-xl">
                          {walletDetail.user.name?.charAt(0).toUpperCase() || walletDetail.user.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-lg font-semibold text-white">{walletDetail.user.name || "No Name"}</p>
                          <p className="text-slate-400">{walletDetail.user.email}</p>
                        </div>
                      </div>

                      {/* Balance Summary */}
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 bg-emerald-600/20 rounded-lg">
                          <p className="text-emerald-300 text-sm">Balance</p>
                          <p className="text-2xl font-bold text-emerald-400">{walletDetail.wallet.balance.toFixed(2)} AED</p>
                        </div>
                        <div className="p-4 bg-blue-600/20 rounded-lg">
                          <p className="text-blue-300 text-sm">Total Deposited</p>
                          <p className="text-2xl font-bold text-blue-400">{walletDetail.wallet.totalDeposited.toFixed(2)} AED</p>
                        </div>
                        <div className="p-4 bg-orange-600/20 rounded-lg">
                          <p className="text-orange-300 text-sm">Total Spent</p>
                          <p className="text-2xl font-bold text-orange-400">{walletDetail.wallet.totalSpent.toFixed(2)} AED</p>
                        </div>
                      </div>

                      {/* Recent Transactions */}
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                          <Clock className="w-5 h-5 text-amber-400" />
                          Recent Transactions
                        </h3>
                        <div className="rounded-lg border border-slate-600 overflow-hidden">
                          <Table>
                            <TableHeader>
                              <TableRow className="border-slate-700 bg-slate-700/50">
                                <TableHead className="text-slate-300">Type</TableHead>
                                <TableHead className="text-slate-300">Description</TableHead>
                                <TableHead className="text-slate-300 text-right">Amount</TableHead>
                                <TableHead className="text-slate-300">Date</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {walletDetail.transactions.map((tx) => (
                                <TableRow key={tx.id} className="border-slate-700 hover:bg-slate-700/30">
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      {tx.type === 'deposit' && (
                                        <div className="w-7 h-7 bg-emerald-500/20 rounded-full flex items-center justify-center">
                                          <ArrowDownCircle className="w-4 h-4 text-emerald-400" />
                                        </div>
                                      )}
                                      {tx.type === 'charge' && (
                                        <div className="w-7 h-7 bg-red-500/20 rounded-full flex items-center justify-center">
                                          <ArrowUpCircle className="w-4 h-4 text-red-400" />
                                        </div>
                                      )}
                                      {tx.type === 'refund' && (
                                        <div className="w-7 h-7 bg-blue-500/20 rounded-full flex items-center justify-center">
                                          <RefreshCw className="w-4 h-4 text-blue-400" />
                                        </div>
                                      )}
                                      {tx.type === 'admin_adjust' && (
                                        <div className="w-7 h-7 bg-purple-500/20 rounded-full flex items-center justify-center">
                                          <Sparkles className="w-4 h-4 text-purple-400" />
                                        </div>
                                      )}
                                      <Badge className={
                                        tx.type === 'deposit' ? 'bg-emerald-500/20 text-emerald-400' :
                                        tx.type === 'charge' ? 'bg-red-500/20 text-red-400' :
                                        tx.type === 'refund' ? 'bg-blue-500/20 text-blue-400' :
                                        'bg-purple-500/20 text-purple-400'
                                      }>
                                        {tx.type === 'deposit' ? 'Deposit' :
                                         tx.type === 'charge' ? 'Charge' :
                                         tx.type === 'refund' ? 'Refund' :
                                         'Adjustment'}
                                      </Badge>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-slate-300 max-w-xs truncate">
                                    {tx.description || "-"}
                                  </TableCell>
                                  <TableCell className={`text-right font-semibold ${tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {tx.amount >= 0 ? '+' : ''}{tx.amount.toFixed(2)} AED
                                  </TableCell>
                                  <TableCell className="text-slate-400 text-sm">
                                    {new Date(tx.createdAt).toLocaleString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </TableCell>
                                </TableRow>
                              ))}
                              {walletDetail.transactions.length === 0 && (
                                <TableRow>
                                  <TableCell colSpan={4} className="text-center py-6 text-slate-400">
                                    No transactions yet
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </DialogContent>
              </Dialog>

              {/* Adjust Balance Dialog */}
              <Dialog open={!!showAdjustDialog} onOpenChange={(open) => {
                if (!open) {
                  setShowAdjustDialog(null);
                  setAdjustAmount("");
                  setAdjustDescription("");
                }
              }}>
                <DialogContent className="bg-slate-800 border-slate-700 text-white">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                      <DollarSign className="w-6 h-6 text-amber-400" />
                      Adjust Wallet Balance
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-slate-300 mb-2 block">Amount (AED)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={adjustAmount}
                        onChange={(e) => setAdjustAmount(e.target.value)}
                        placeholder="Enter positive to credit, negative to debit"
                        className="bg-slate-700 border-slate-600 text-white"
                        data-testid="input-adjust-amount"
                      />
                      <p className="text-xs text-slate-400 mt-1">
                        Use positive numbers to add funds, negative to deduct
                      </p>
                    </div>
                    <div>
                      <Label className="text-slate-300 mb-2 block">Description</Label>
                      <Input
                        value={adjustDescription}
                        onChange={(e) => setAdjustDescription(e.target.value)}
                        placeholder="Reason for adjustment..."
                        className="bg-slate-700 border-slate-600 text-white"
                        data-testid="input-adjust-description"
                      />
                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                      <Button
                        variant="outline"
                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                        onClick={() => {
                          setShowAdjustDialog(null);
                          setAdjustAmount("");
                          setAdjustDescription("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="bg-amber-600 hover:bg-amber-700"
                        onClick={handleAdjustBalance}
                        disabled={adjusting || !adjustAmount || !adjustDescription}
                        data-testid="button-confirm-adjust"
                      >
                        {adjusting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Confirm Adjustment
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}

          {activeTab === "tutors" && (
            <div className="space-y-4">
              {/* Tutor Sub-Tabs */}
              <div className="flex items-center gap-2 mb-4">
                {[
                  { id: "pending", label: "Pending", count: pendingTutors.length, color: "amber" },
                  { id: "approved", label: "Approved", count: approvedTutors.length, color: "green" },
                  { id: "rejected", label: "Rejected", count: rejectedTutors.length, color: "red" },
                  { id: "blocked", label: "Blocked", count: blockedTutors.length, color: "orange" },
                  { id: "deleted", label: "Deleted", count: deletedTutors.length, color: "slate" },
                ].map((tab) => (
                  <Button
                    key={tab.id}
                    size="sm"
                    variant={tutorTab === tab.id ? "default" : "ghost"}
                    className={
                      tutorTab === tab.id
                        ? `bg-${tab.color}-600 hover:bg-${tab.color}-700 text-white`
                        : "text-slate-400 hover:text-white hover:bg-slate-700"
                    }
                    onClick={() => setTutorTab(tab.id as typeof tutorTab)}
                    data-testid={`tab-tutors-${tab.id}`}
                  >
                    {tab.label} ({tab.count})
                  </Button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="flex items-center justify-between mb-4">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search tutors..."
                    value={tutorSearchQuery}
                    onChange={(e) => setTutorSearchQuery(e.target.value)}
                    className="pl-9 bg-slate-800 border-slate-600 text-white placeholder:text-slate-400 w-72"
                    data-testid="input-search-tutors"
                  />
                </div>
              </div>

              {/* Tutors Table */}
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-slate-700 hover:bg-slate-700/50">
                        <TableHead className="text-slate-300">Tutor</TableHead>
                        <TableHead className="text-slate-300">Phone</TableHead>
                        <TableHead className="text-slate-300">Skills</TableHead>
                        {(tutorTab === "rejected" || tutorTab === "blocked") && (
                          <TableHead className="text-slate-300">Reason</TableHead>
                        )}
                        <TableHead className="text-slate-300">Date</TableHead>
                        <TableHead className="text-slate-300 text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getCurrentTutorList().map((tutor) => (
                        <TableRow key={tutor.id} className="border-slate-700 hover:bg-slate-700/50" data-testid={`row-tutor-${tutor.id}`}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                                tutorTab === "pending" ? "bg-amber-500/20 text-amber-400" :
                                tutorTab === "approved" ? "bg-green-500/20 text-green-400" :
                                tutorTab === "rejected" ? "bg-red-500/20 text-red-400" :
                                tutorTab === "blocked" ? "bg-orange-500/20 text-orange-400" :
                                "bg-slate-500/20 text-slate-400"
                              }`}>
                                {tutor.name?.charAt(0).toUpperCase() || tutor.email.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium text-white">{tutor.name || "No name"}</p>
                                <p className="text-sm text-slate-400">{tutor.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-slate-300">{tutor.phone || "-"}</TableCell>
                          <TableCell className="text-slate-300 max-w-[200px] truncate">{tutor.tutorSkills || "-"}</TableCell>
                          {(tutorTab === "rejected" || tutorTab === "blocked") && (
                            <TableCell className="text-slate-400 max-w-[200px] truncate">{tutor.tutorStatusReason || "-"}</TableCell>
                          )}
                          <TableCell className="text-slate-400">
                            {tutor.tutorStatusUpdatedAt ? formatDate(tutor.tutorStatusUpdatedAt) : (tutor.createdAt ? formatDate(tutor.createdAt) : "-")}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-2">
                              {/* Pending Actions */}
                              {tutorTab === "pending" && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                                    onClick={() => handleApproveTutor(tutor.id)}
                                    data-testid={`button-approve-${tutor.id}`}
                                  >
                                    <Check className="w-4 h-4 mr-1" /> Approve
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                                    onClick={() => setShowReasonDialog({ tutorId: tutor.id, action: "reject" })}
                                    data-testid={`button-reject-${tutor.id}`}
                                  >
                                    <Trash2 className="w-4 h-4 mr-1" /> Reject
                                  </Button>
                                </>
                              )}

                              {/* Approved Actions */}
                              {tutorTab === "approved" && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white"
                                    onClick={() => setShowReasonDialog({ tutorId: tutor.id, action: "block" })}
                                    data-testid={`button-block-${tutor.id}`}
                                  >
                                    Block
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                                    onClick={() => handleDeleteTutor(tutor.id)}
                                    data-testid={`button-delete-${tutor.id}`}
                                  >
                                    Delete
                                  </Button>
                                </>
                              )}

                              {/* Rejected Actions */}
                              {tutorTab === "rejected" && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                                    onClick={() => handleApproveTutor(tutor.id)}
                                    data-testid={`button-reconsider-${tutor.id}`}
                                  >
                                    Reconsider
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                                    onClick={() => handleDeleteTutor(tutor.id)}
                                    data-testid={`button-delete-${tutor.id}`}
                                  >
                                    Delete
                                  </Button>
                                </>
                              )}

                              {/* Blocked Actions */}
                              {tutorTab === "blocked" && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                                    onClick={() => handleUnblockTutor(tutor.id)}
                                    data-testid={`button-unblock-${tutor.id}`}
                                  >
                                    Unblock
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                                    onClick={() => handleDeleteTutor(tutor.id)}
                                    data-testid={`button-delete-${tutor.id}`}
                                  >
                                    Delete
                                  </Button>
                                </>
                              )}

                              {/* Deleted Actions */}
                              {tutorTab === "deleted" && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white"
                                  onClick={() => handleRestoreTutor(tutor.id)}
                                  data-testid={`button-restore-${tutor.id}`}
                                >
                                  Restore
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {getCurrentTutorList().length === 0 && (
                        <TableRow>
                          <TableCell colSpan={tutorTab === "rejected" || tutorTab === "blocked" ? 6 : 5} className="text-center py-8 text-slate-400">
                            No {tutorTab} tutors found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Reason Dialog */}
              {showReasonDialog && (
                <Dialog open={true} onOpenChange={() => { setShowReasonDialog(null); setTutorActionReason(""); }}>
                  <DialogContent className="bg-slate-800 border-slate-700">
                    <DialogHeader>
                      <DialogTitle className="text-white">
                        {showReasonDialog.action === "reject" ? "Reject Tutor" : "Block Tutor"}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="reason" className="text-slate-300">Reason (optional)</Label>
                        <Input
                          id="reason"
                          value={tutorActionReason}
                          onChange={(e) => setTutorActionReason(e.target.value)}
                          placeholder="Enter reason..."
                          className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                          data-testid="input-reason"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          className="border-slate-600 text-slate-300"
                          onClick={() => { setShowReasonDialog(null); setTutorActionReason(""); }}
                        >
                          Cancel
                        </Button>
                        <Button 
                          className={showReasonDialog.action === "reject" ? "bg-red-600 hover:bg-red-700" : "bg-orange-600 hover:bg-orange-700"}
                          onClick={() => {
                            if (showReasonDialog.action === "reject") {
                              handleRejectTutor(showReasonDialog.tutorId, tutorActionReason);
                            } else {
                              handleBlockTutor(showReasonDialog.tutorId, tutorActionReason);
                            }
                          }}
                          data-testid="button-confirm-action"
                        >
                          {showReasonDialog.action === "reject" ? "Reject Tutor" : "Block Tutor"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          )}

          {/* Project Applications Dialog */}
          {showApplicationsDialog && (
            <Dialog open={true} onOpenChange={() => { setShowApplicationsDialog(null); setProjectApplications([]); }}>
              <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    Tutor Applications
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {loadingApplications ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
                      <span className="ml-2 text-slate-400">Loading applications...</span>
                    </div>
                  ) : projectApplications.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      No tutor applications yet for this project.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700">
                          <TableHead className="text-slate-300">Tutor</TableHead>
                          <TableHead className="text-slate-300">Status</TableHead>
                          <TableHead className="text-slate-300">Applied</TableHead>
                          <TableHead className="text-slate-300 text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {projectApplications.map((application) => (
                          <TableRow key={application.id} className="border-slate-700 hover:bg-slate-700/50" data-testid={`row-application-${application.id}`}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                                  {application.tutorName?.charAt(0).toUpperCase() || application.tutorEmail.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium text-white">{application.tutorName || "No name"}</p>
                                  <p className="text-sm text-slate-400">{application.tutorEmail}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={
                                application.tutorApproved 
                                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" 
                                  : "bg-amber-500/20 text-amber-400 border-amber-500/30"
                              }>
                                {application.tutorApproved ? "Verified" : "Pending Verification"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-slate-400">
                              {new Date(application.appliedAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </TableCell>
                            <TableCell className="text-center">
                              <Button
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => handleAssignTutorFromApplication(showApplicationsDialog, application.tutorId)}
                                disabled={assigningTutor === application.tutorId}
                                data-testid={`button-assign-${application.id}`}
                              >
                                {assigningTutor === application.tutorId ? (
                                  <>
                                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                    Assigning...
                                  </>
                                ) : (
                                  <>
                                    <Check className="w-3 h-3 mr-1" />
                                    Assign
                                  </>
                                )}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                  <div className="flex justify-end pt-4 border-t border-slate-700">
                    <Button 
                      variant="outline" 
                      className="border-slate-600 text-slate-300"
                      onClick={() => { setShowApplicationsDialog(null); setProjectApplications([]); }}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* Submission Review Dialog */}
          {showSubmissionReviewDialog && (
            <Dialog open={true} onOpenChange={() => { setShowSubmissionReviewDialog(null); setCurrentSubmission(null); setRejectionReason(""); setAdminNotes(""); }}>
              <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-yellow-400" />
                    Review Submission
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {loadingSubmission ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-yellow-400" />
                      <span className="ml-2 text-slate-400">Loading submission...</span>
                    </div>
                  ) : !currentSubmission ? (
                    <div className="text-center py-8 text-slate-400">
                      No submission found for this project yet.
                    </div>
                  ) : (
                    <>
                      <div className="p-4 bg-slate-700/50 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Submission Version:</span>
                          <Badge className="bg-blue-500/20 text-blue-400">v{currentSubmission.version}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Status:</span>
                          <Badge className={
                            currentSubmission.status === "pending_review" ? "bg-yellow-500/20 text-yellow-400" :
                            currentSubmission.status === "accepted" ? "bg-emerald-500/20 text-emerald-400" :
                            "bg-red-500/20 text-red-400"
                          }>
                            {currentSubmission.status === "pending_review" ? "Pending Review" : 
                             currentSubmission.status === "accepted" ? "Accepted" : "Rejected"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Submitted:</span>
                          <span className="text-white">
                            {new Date(currentSubmission.submittedAt).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>

                      {currentSubmission.files && currentSubmission.files.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm text-slate-400 font-medium">Submitted Files:</p>
                          <div className="grid gap-2">
                            {currentSubmission.files.map((file: any) => (
                              <a
                                key={file.id}
                                href={file.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-3 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-blue-400" />
                                  <span className="text-white">{file.fileName}</span>
                                </div>
                                <Badge variant="outline" className="text-slate-400 border-slate-500">
                                  Download
                                </Badge>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentSubmission.status === "pending_review" && (
                        <>
                          <div className="space-y-2">
                            <label className="text-sm text-slate-400">Rejection Reason (required if rejecting):</label>
                            <textarea
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                              placeholder="Enter the reason for rejection..."
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder:text-slate-500 resize-none h-20"
                              data-testid="textarea-rejection-reason"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm text-slate-400">Admin Notes (optional):</label>
                            <textarea
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                              placeholder="Add any additional notes..."
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder:text-slate-500 resize-none h-20"
                              data-testid="textarea-admin-notes"
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-4 border-t border-slate-700">
                            <Button 
                              variant="outline" 
                              className="border-slate-600 text-slate-300"
                              onClick={() => { setShowSubmissionReviewDialog(null); setCurrentSubmission(null); setRejectionReason(""); setAdminNotes(""); }}
                            >
                              Cancel
                            </Button>
                            <Button 
                              className="bg-red-600 hover:bg-red-700 text-white"
                              onClick={handleRejectSubmission}
                              disabled={reviewingSubmission || !rejectionReason.trim()}
                              data-testid="button-reject-submission"
                            >
                              {reviewingSubmission ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  <X className="w-4 h-4 mr-2" />
                                  Reject & Request Revision
                                </>
                              )}
                            </Button>
                            <Button 
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={handleAcceptSubmission}
                              disabled={reviewingSubmission}
                              data-testid="button-accept-submission"
                            >
                              {reviewingSubmission ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  <Check className="w-4 h-4 mr-2" />
                                  Accept Submission
                                </>
                              )}
                            </Button>
                          </div>
                        </>
                      )}

                      {currentSubmission.status !== "pending_review" && (
                        <div className="flex justify-end pt-4 border-t border-slate-700">
                          <Button 
                            variant="outline" 
                            className="border-slate-600 text-slate-300"
                            onClick={() => { setShowSubmissionReviewDialog(null); setCurrentSubmission(null); }}
                          >
                            Close
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          )}

          {activeTab === "admins" && isSuperAdmin && (
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="border-b border-slate-700">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-amber-400" />
                    Admin Users ({adminUsers.length})
                  </CardTitle>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                    <Input
                      placeholder="Search admins..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 w-64"
                      data-testid="input-search-admins"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700 hover:bg-slate-700/50">
                      <TableHead className="text-slate-300">Admin</TableHead>
                      <TableHead className="text-slate-300">Phone</TableHead>
                      <TableHead className="text-slate-300">Role</TableHead>
                      <TableHead className="text-slate-300">Joined</TableHead>
                      <TableHead className="text-slate-300 text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {adminUsers.map((u) => (
                      <TableRow key={u.id} className="border-slate-700 hover:bg-slate-700/50" data-testid={`row-admin-${u.id}`}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${u.role === "superadmin" ? "bg-amber-500" : "bg-blue-500"}`}>
                              {u.name?.charAt(0).toUpperCase() || u.email.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-white">{u.name || "No name"}</p>
                              <p className="text-sm text-slate-400">{u.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-300">{u.phone || "-"}</TableCell>
                        <TableCell>{getRoleBadge(u.role)}</TableCell>
                        <TableCell className="text-slate-400">{formatDate(u.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-2">
                            {u.role === "admin" && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-white"
                                onClick={() => setDemoteUserId(u.id)}
                                data-testid={`button-demote-${u.id}`}
                              >
                                <UserMinus className="w-4 h-4 mr-1" /> Demote
                              </Button>
                            )}
                            {u.role === "superadmin" && (
                              <span className="text-slate-500 text-sm italic">Protected</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {adminUsers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                          No admins found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {activeTab === "student-plans" && isSuperAdmin && (
            <div className="space-y-6">
              <div className="flex justify-end gap-2">
                <Button 
                  onClick={() => setShowDiscountForm(true)}
                  className="bg-purple-600 hover:bg-purple-700"
                  data-testid="button-new-discount"
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Discount
                </Button>
                <Button 
                  onClick={() => setShowStudentPlanForm(true)}
                  className="bg-emerald-600 hover:bg-emerald-700"
                  data-testid="button-new-student-plan"
                >
                  <Plus className="w-4 h-4 mr-2" /> Create New Plan
                </Button>
              </div>

              {(showStudentPlanForm || editingStudentPlan) && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      {editingStudentPlan ? "Edit Student Plan" : "Create New Student Plan"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <StudentPlanForm
                      plan={editingStudentPlan}
                      onSave={handleSaveStudentPlan}
                      onCancel={() => { setEditingStudentPlan(null); setShowStudentPlanForm(false); }}
                    />
                  </CardContent>
                </Card>
              )}

              {(showDiscountForm || editingDiscount) && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      {editingDiscount ? "Edit Discount" : "Create New Discount"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DiscountForm
                      discount={editingDiscount}
                      plans={studentPlans}
                      onSave={handleSaveDiscount}
                      onCancel={() => { setEditingDiscount(null); setShowDiscountForm(false); }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Global Pricing Thresholds */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Settings className="w-5 h-5 text-amber-400" />
                    Global Pricing Thresholds
                  </CardTitle>
                  <p className="text-sm text-slate-400">
                    Configure minimum payment thresholds that apply to all plans
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                      <Label className="text-slate-300 text-sm">Min Word Threshold</Label>
                      <Input
                        type="number"
                        value={pricingConfig.min_word_threshold || 700}
                        onChange={(e) => handleUpdatePricingConfig('min_word_threshold', parseInt(e.target.value) || 0)}
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="input-min-word-threshold"
                      />
                      <p className="text-xs text-slate-400 mt-1">Projects at or below this word count use minimum payment</p>
                    </div>
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                      <Label className="text-slate-300 text-sm">Min Page Threshold</Label>
                      <Input
                        type="number"
                        value={pricingConfig.min_page_threshold || 2}
                        onChange={(e) => handleUpdatePricingConfig('min_page_threshold', parseInt(e.target.value) || 0)}
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="input-min-page-threshold"
                      />
                      <p className="text-xs text-slate-400 mt-1">Projects at or below this page count use minimum payment</p>
                    </div>
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                      <Label className="text-slate-300 text-sm">Minimum Payment (AED)</Label>
                      <Input
                        type="number"
                        value={pricingConfig.min_payment || 100}
                        onChange={(e) => handleUpdatePricingConfig('min_payment', parseInt(e.target.value) || 0)}
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="input-min-payment-global"
                      />
                      <p className="text-xs text-slate-400 mt-1">Flat payment for small projects</p>
                    </div>
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                      <Label className="text-slate-300 text-sm">Min PPT Payment (AED)</Label>
                      <Input
                        type="number"
                        value={pricingConfig.min_ppt_payment || 100}
                        onChange={(e) => handleUpdatePricingConfig('min_ppt_payment', parseInt(e.target.value) || 0)}
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="input-min-ppt-payment"
                      />
                      <p className="text-xs text-slate-400 mt-1">Minimum payment for any PPT project</p>
                    </div>
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                      <Label className="text-slate-300 text-sm">Word Base Threshold</Label>
                      <Input
                        type="number"
                        value={pricingConfig.word_base_threshold || 1000}
                        onChange={(e) => handleUpdatePricingConfig('word_base_threshold', parseInt(e.target.value) || 0)}
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="input-word-base-threshold"
                      />
                      <p className="text-xs text-slate-400 mt-1">Word count where additional rate starts applying</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-6">
                {studentPlans.map((plan) => (
                  <Card key={plan.id} className="bg-slate-800 border-slate-700" data-testid={`card-student-plan-${plan.id}`}>
                    <CardHeader className="border-b border-slate-700">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                            {!plan.isActive && (
                              <Badge variant="secondary">Inactive</Badge>
                            )}
                          </div>
                          {plan.description && (
                            <p className="text-sm text-slate-400">{plan.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-2xl font-bold text-emerald-400">{plan.basePrice} {plan.currency}</p>
                            <p className="text-sm text-slate-400">{plan.validityDays} days validity</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white"
                              onClick={() => setEditingStudentPlan(plan)}
                              data-testid={`button-edit-student-plan-${plan.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                              onClick={() => handleDeleteStudentPlan(plan.id)}
                              data-testid={`button-delete-student-plan-${plan.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-medium text-slate-300">Pricing Rates</h4>
                            <PricingRateEditor 
                              planId={plan.id} 
                              rates={plan.rates || []}
                              onSave={(rateData) => handleSavePricingRate(plan.id, rateData)}
                              onDelete={handleDeletePricingRate}
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {plan.rates?.map((rate) => (
                              <div 
                                key={rate.id} 
                                className="bg-slate-700/50 rounded-lg p-3 border border-slate-600"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-300 capitalize">{rate.documentType}</span>
                                  {rate.requiresAdminApproval && (
                                    <Badge variant="outline" className="text-amber-400 border-amber-400">
                                      Manual
                                    </Badge>
                                  )}
                                </div>
                                {rate.documentType === 'word' ? (
                                  <div className="mt-1">
                                    <p className="text-sm text-white">
                                      Base: <span className="font-bold text-emerald-400">{rate.basePrice || 0} AED</span> (≤1000 words)
                                    </p>
                                    <p className="text-sm text-white">
                                      +<span className="font-bold text-emerald-400">{rate.additionalRate || 0} AED</span>/100 words
                                    </p>
                                  </div>
                                ) : rate.documentType === 'ppt' ? (
                                  <div className="mt-1">
                                    <p className="text-sm text-white">
                                      <span className="font-bold text-emerald-400">{rate.ratePerUnit || 0} AED</span>/slide
                                    </p>
                                    <p className="text-sm text-white">
                                      Min: <span className="font-bold text-amber-400">{rate.minPayment || 0} AED</span>
                                    </p>
                                  </div>
                                ) : (
                                  <p className="text-lg font-bold text-white mt-1">
                                    {rate.ratePerUnit !== null ? (
                                      <>{rate.ratePerUnit} AED/{rate.unit}</>
                                    ) : (
                                      <span className="text-amber-400">Admin Quote</span>
                                    )}
                                  </p>
                                )}
                              </div>
                            ))}
                            {(!plan.rates || plan.rates.length === 0) && (
                              <p className="text-slate-500 text-sm col-span-4">No pricing rates configured</p>
                            )}
                          </div>
                        </div>

                        {plan.discounts && plan.discounts.length > 0 && (
                          <div>
                            <h4 className="text-sm font-medium text-slate-300 mb-2">Applied Discounts</h4>
                            <div className="flex flex-wrap gap-2">
                              {plan.discounts.map((discount) => (
                                <Badge 
                                  key={discount.id} 
                                  className={discount.isActive ? "bg-purple-600" : "bg-slate-600"}
                                >
                                  {discount.name}: {discount.discountType === "percentage" ? `${discount.discountValue}%` : `${discount.discountValue} AED`}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {studentPlans.length === 0 && (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="p-12 text-center text-slate-400">
                      No student plans created yet. Click "Create New Plan" to get started.
                    </CardContent>
                  </Card>
                )}
              </div>

              {planDiscounts.length > 0 && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-purple-400" />
                      All Discounts
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700 hover:bg-slate-700/50">
                          <TableHead className="text-slate-300">Name</TableHead>
                          <TableHead className="text-slate-300">Type</TableHead>
                          <TableHead className="text-slate-300">Value</TableHead>
                          <TableHead className="text-slate-300">Applies To</TableHead>
                          <TableHead className="text-slate-300">Status</TableHead>
                          <TableHead className="text-slate-300 text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {planDiscounts.map((discount) => {
                          const plan = studentPlans.find(p => p.id === discount.planId);
                          return (
                            <TableRow key={discount.id} className="border-slate-700 hover:bg-slate-700/50">
                              <TableCell className="text-white font-medium">{discount.name}</TableCell>
                              <TableCell className="text-slate-300 capitalize">{discount.discountType}</TableCell>
                              <TableCell className="text-emerald-400">
                                {discount.discountType === "percentage" ? `${discount.discountValue}%` : `${discount.discountValue} AED`}
                              </TableCell>
                              <TableCell className="text-slate-300">
                                {plan ? plan.name : discount.appliesTo === "all" ? "All Plans" : discount.appliesTo}
                              </TableCell>
                              <TableCell>
                                {discount.isActive ? (
                                  <Badge className="bg-emerald-500">Active</Badge>
                                ) : (
                                  <Badge variant="secondary">Inactive</Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white"
                                    onClick={() => setEditingDiscount(discount)}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                                    onClick={() => handleDeleteDiscount(discount.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "plans" && isSuperAdmin && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <Button 
                  onClick={() => setShowNewPlanForm(true)}
                  className="bg-emerald-600 hover:bg-emerald-700"
                  data-testid="button-new-plan"
                >
                  <Plus className="w-4 h-4 mr-2" /> Create New Plan
                </Button>
              </div>

              {(showNewPlanForm || editingPlan) && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      {editingPlan ? "Edit Plan" : "Create New Plan"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PlanForm
                      plan={editingPlan}
                      onSave={handleSavePlan}
                      onCancel={() => { setEditingPlan(null); setShowNewPlanForm(false); }}
                    />
                  </CardContent>
                </Card>
              )}

              <div className="grid gap-4">
                {plans.map((plan) => (
                  <Card key={plan.id} className="bg-slate-800 border-slate-700" data-testid={`card-plan-${plan.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                            {plan.isDefault && (
                              <Badge className="bg-emerald-500">Default</Badge>
                            )}
                            {!plan.isActive && (
                              <Badge variant="secondary">Inactive</Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                            <span className="flex items-center gap-1">
                              <span className="text-white font-medium">{plan.price === 0 ? "Free" : `${plan.price} AED`}</span>
                            </span>
                            <span>{plan.downloadLimit} downloads</span>
                            <span>{plan.validityDays === 0 ? "Lifetime" : `${plan.validityDays} days`}</span>
                            <span>{plan.hasWatermark ? `Watermark: "${plan.watermarkText}"` : "No watermark"}</span>
                            <span>{plan.allowWordExport ? "Word export" : "PDF only"}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white"
                            onClick={() => setEditingPlan(plan)}
                            data-testid={`button-edit-plan-${plan.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                            onClick={() => handleDeletePlan(plan.id)}
                            data-testid={`button-delete-plan-${plan.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {plans.length === 0 && (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="p-12 text-center text-slate-400">
                      No subscription plans created yet
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {activeTab === "subscriptions" && (
            <div className="space-y-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader className="border-b border-slate-700">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-emerald-400" />
                      Active Subscriptions ({filteredSubscriptions.filter(s => s.isActive).length})
                    </CardTitle>
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                      <Input
                        placeholder="Search subscriptions..."
                        value={subSearchQuery}
                        onChange={(e) => setSubSearchQuery(e.target.value)}
                        className="pl-9 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 w-64"
                        data-testid="input-search-subscriptions"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-slate-700 hover:bg-slate-700/50">
                        <TableHead className="text-slate-300">User</TableHead>
                        <TableHead className="text-slate-300">Plan</TableHead>
                        <TableHead className="text-slate-300">Downloads</TableHead>
                        <TableHead className="text-slate-300">Expires</TableHead>
                        <TableHead className="text-slate-300">Status</TableHead>
                        {isSuperAdmin && <TableHead className="text-slate-300 text-center">Actions</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSubscriptions.map((sub) => (
                        <TableRow key={sub.id} className="border-slate-700 hover:bg-slate-700/50" data-testid={`row-sub-${sub.id}`}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-white">{sub.userName || "No name"}</p>
                              <p className="text-sm text-slate-400">{sub.userEmail}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-white">{sub.planName}</p>
                              <p className="text-sm text-slate-400">{sub.planPrice === 0 ? "Free" : `${sub.planPrice} AED`}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-slate-300">
                            {sub.downloadsUsed} / {sub.downloadsUsed + sub.downloadsRemaining} used
                          </TableCell>
                          <TableCell className="text-slate-400">
                            {sub.endDate ? formatDate(sub.endDate) : "Never"}
                          </TableCell>
                          <TableCell>
                            {sub.isActive ? (
                              <Badge className="bg-emerald-500">Active</Badge>
                            ) : (
                              <Badge variant="secondary">Inactive</Badge>
                            )}
                          </TableCell>
                          {isSuperAdmin && (
                            <TableCell>
                              <div className="flex items-center justify-center gap-2">
                                {sub.isActive && (
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                                    onClick={() => handleDeactivateSubscription(sub.id)}
                                    data-testid={`button-deactivate-${sub.id}`}
                                  >
                                    Deactivate
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                      {filteredSubscriptions.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={isSuperAdmin ? 6 : 5} className="text-center py-8 text-slate-400">
                            No subscriptions found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {isSuperAdmin && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Plus className="w-5 h-5 text-emerald-400" />
                      Manually Activate Subscription
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <Label className="text-slate-300 mb-2 block">User</Label>
                        <Select 
                          value={activateUserId || ""} 
                          onValueChange={(v) => setActivateUserId(v)}
                        >
                          <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-user">
                            <SelectValue placeholder="Select user" />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-700 border-slate-600">
                            {users.map((u) => (
                              <SelectItem key={u.id} value={u.id} className="text-white">
                                {u.email}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-slate-300 mb-2 block">Plan</Label>
                        <Select 
                          value={activatePlanId} 
                          onValueChange={(v) => setActivatePlanId(v)}
                        >
                          <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-plan">
                            <SelectValue placeholder="Select plan" />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-700 border-slate-600">
                            {plans.filter(p => p.isActive).map((p) => (
                              <SelectItem key={p.id} value={p.id} className="text-white">
                                {p.name} ({p.price === 0 ? "Free" : `${p.price} AED`})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-slate-300 mb-2 block">Payment Reference (optional)</Label>
                        <Input
                          value={paymentRef}
                          onChange={(e) => setPaymentRef(e.target.value)}
                          placeholder="e.g., Transaction ID"
                          className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                          data-testid="input-payment-ref"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button 
                          onClick={handleActivateSubscription}
                          className="bg-emerald-600 hover:bg-emerald-700 w-full"
                          data-testid="button-activate"
                        >
                          <Check className="w-4 h-4 mr-2" /> Activate
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">System Settings</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-400">
                <div className="space-y-6">
                  <div className="p-4 bg-slate-700/50 rounded-lg">
                    <h3 className="font-medium text-white mb-2">Email Configuration</h3>
                    <p className="text-sm">SMTP is configured for OTP delivery.</p>
                  </div>
                  <div className="p-4 bg-slate-700/50 rounded-lg">
                    <h3 className="font-medium text-white mb-2">Templates</h3>
                    <p className="text-sm">400 templates available (20 layouts × 20 colors)</p>
                  </div>
                  <div className="p-4 bg-slate-700/50 rounded-lg">
                    <h3 className="font-medium text-white mb-2">Database</h3>
                    <p className="text-sm">PostgreSQL (Neon) connected</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteUserId} onOpenChange={() => setDeleteUserId(null)}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete User?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This action cannot be undone. This will permanently delete the user and all their resumes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteUserId && handleDeleteUser(deleteUserId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Promote Confirmation Dialog */}
      <AlertDialog open={!!promoteUserId} onOpenChange={() => setPromoteUserId(null)}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Promote to Admin?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This user will gain admin access and can view all users and statistics.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => promoteUserId && handlePromoteUser(promoteUserId)}
            >
              Promote
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Demote Confirmation Dialog */}
      <AlertDialog open={!!demoteUserId} onOpenChange={() => setDemoteUserId(null)}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Demote Admin?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This admin will lose their privileges and become a regular user.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-amber-600 hover:bg-amber-700"
              onClick={() => demoteUserId && handleDemoteUser(demoteUserId)}
            >
              Demote
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Project Edit Dialog */}
      <Dialog open={editingProject && !!selectedProject} onOpenChange={(open) => { if (!open) { setEditingProject(false); setSelectedProject(null); } }}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-amber-400" />
              Manage Project: {selectedProject?.assignmentId}
            </DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <ProjectEditForm 
              project={selectedProject} 
              adminUsers={users.filter(u => u.role === "admin" || u.role === "superadmin")}
              onSave={(updates) => handleUpdateProject(selectedProject.id, updates)}
              onCancel={() => { setEditingProject(false); setSelectedProject(null); }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProjectEditForm({ 
  project, 
  adminUsers,
  onSave, 
  onCancel 
}: { 
  project: Project; 
  adminUsers: AdminUser[];
  onSave: (updates: Partial<Project>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    status: project.status,
    assignmentStatus: project.assignmentStatus,
    assignedTo: project.assignedTo || "",
    assignedCoAdmin: project.assignedCoAdmin || "",
    tutorPayment: project.tutorPayment || "",
    sPayment: project.sPayment || "",
    feedbackReview: project.feedbackReview || "",
    additionalNotes: project.additionalNotes || "",
  });

  const handleSubmit = () => {
    onSave({
      status: formData.status,
      assignmentStatus: formData.assignmentStatus,
      assignedTo: formData.assignedTo || null,
      assignedCoAdmin: formData.assignedCoAdmin || null,
      tutorPayment: formData.tutorPayment || null,
      sPayment: formData.sPayment || null,
      feedbackReview: formData.feedbackReview || null,
      additionalNotes: formData.additionalNotes || null,
    });
  };

  return (
    <div className="space-y-6">
      {/* Project Details (Read-only) */}
      <div className="bg-slate-700/50 rounded-lg p-4 space-y-3">
        <h4 className="font-semibold text-white">Project Details</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-400">Title</p>
            <p className="text-white font-medium">{project.title}</p>
          </div>
          <div>
            <p className="text-slate-400">Subject</p>
            <p className="text-white">{project.subject}</p>
          </div>
          <div>
            <p className="text-slate-400">Document Type</p>
            <p className="text-white">{(() => { try { return JSON.parse(project.documentType).join(", "); } catch { return project.documentType; } })()}</p>
          </div>
          <div>
            <p className="text-slate-400">Pages</p>
            <p className="text-white">{project.numberOfPages}</p>
          </div>
          <div>
            <p className="text-slate-400">English Level</p>
            <p className="text-white">{project.englishLevel}</p>
          </div>
          <div>
            <p className="text-slate-400">Referencing Style</p>
            <p className="text-white">{project.referencingStyle}</p>
          </div>
          <div>
            <p className="text-slate-400">Deadline</p>
            <p className="text-white">{new Date(project.deadline).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-slate-400">Posted By</p>
            <p className="text-white">{project.userName || "Unknown"} ({project.userEmail})</p>
          </div>
        </div>
        {project.description && (
          <div>
            <p className="text-slate-400">Description</p>
            <p className="text-white text-sm">{project.description}</p>
          </div>
        )}
        {project.files && project.files.length > 0 && (
          <div>
            <p className="text-slate-400 mb-2">Uploaded Files</p>
            <div className="flex flex-wrap gap-2">
              {project.files.map((file) => (
                <a 
                  key={file.id} 
                  href={file.fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs bg-slate-600 text-white px-2 py-1 rounded hover:bg-slate-500"
                >
                  {file.fileName}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Admin Fields */}
      <div className="space-y-4">
        <h4 className="font-semibold text-white">Admin Management</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300 mb-2 block">Payment Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Un-Paid">Un-Paid</SelectItem>
                <SelectItem value="Paid">Paid</SelectItem>
                <SelectItem value="In-Progress">In-Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label className="text-slate-300 mb-2 block">Assignment Status</Label>
            <Select
              value={formData.assignmentStatus}
              onValueChange={(value) => setFormData({ ...formData, assignmentStatus: value })}
            >
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In-Progress">In-Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-slate-300 mb-2 block">Assign to Tutor</Label>
            <Input
              value={formData.assignedTo}
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
              placeholder="Tutor name/ID"
              className="bg-slate-700 border-slate-600 text-white"
            />
          </div>

          <div>
            <Label className="text-slate-300 mb-2 block">Assign Co-Admin</Label>
            <Select
              value={formData.assignedCoAdmin}
              onValueChange={(value) => setFormData({ ...formData, assignedCoAdmin: value })}
            >
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                <SelectValue placeholder="Select admin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {adminUsers.map((admin) => (
                  <SelectItem key={admin.id} value={admin.id}>
                    {admin.name || admin.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-slate-300 mb-2 block">Tutor Payment</Label>
            <Input
              value={formData.tutorPayment}
              onChange={(e) => setFormData({ ...formData, tutorPayment: e.target.value })}
              placeholder="Payment amount/reference"
              className="bg-slate-700 border-slate-600 text-white"
            />
          </div>

          <div>
            <Label className="text-slate-300 mb-2 block">S Payment</Label>
            <Input
              value={formData.sPayment}
              onChange={(e) => setFormData({ ...formData, sPayment: e.target.value })}
              placeholder="S payment reference"
              className="bg-slate-700 border-slate-600 text-white"
            />
          </div>
        </div>

        <div>
          <Label className="text-slate-300 mb-2 block">Feedback Review</Label>
          <Input
            value={formData.feedbackReview}
            onChange={(e) => setFormData({ ...formData, feedbackReview: e.target.value })}
            placeholder="Add feedback review"
            className="bg-slate-700 border-slate-600 text-white"
          />
        </div>

        <div>
          <Label className="text-slate-300 mb-2 block">Additional Notes</Label>
          <Input
            value={formData.additionalNotes}
            onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
            placeholder="Any additional notes"
            className="bg-slate-700 border-slate-600 text-white"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-4 border-t border-slate-700">
        <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700">
          <Check className="w-4 h-4 mr-2" /> Save Changes
        </Button>
        <Button variant="outline" onClick={onCancel} className="border-slate-600 text-slate-300">
          Cancel
        </Button>
      </div>
    </div>
  );
}

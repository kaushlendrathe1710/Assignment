import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - stores authenticated users
// User types: student (default), tutor (needs approval), admin, superadmin
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name"),
  phone: text("phone"),
  role: text("role").default("student").notNull(), // student, tutor, admin, superadmin
  tutorApproved: boolean("tutor_approved").default(false), // Tutors need admin approval (legacy, kept for compatibility)
  tutorStatus: text("tutor_status").default("pending"), // pending, approved, rejected, blocked, deleted
  tutorSkills: text("tutor_skills"), // Comma-separated subjects/skills for tutors
  tutorBio: text("tutor_bio"), // Short bio for tutors
  tutorStatusReason: text("tutor_status_reason"), // Reason for rejection/blocking
  tutorStatusUpdatedAt: timestamp("tutor_status_updated_at"), // When status was last changed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  role: z.enum(["student", "tutor", "admin", "superadmin"]).optional(),
  tutorApproved: z.boolean().optional(),
  tutorStatus: z.enum(["pending", "approved", "rejected", "blocked", "deleted"]).optional(),
  tutorSkills: z.string().optional(),
  tutorBio: z.string().optional(),
  tutorStatusReason: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// OTP codes table - stores one-time passwords for email verification
export const otpCodes = pgTable("otp_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  code: text("code").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  used: integer("used").default(0).notNull(), // 0 = unused, 1 = used
});

export const insertOtpCodeSchema = createInsertSchema(otpCodes).omit({
  id: true,
  createdAt: true,
});

export type InsertOtpCode = z.infer<typeof insertOtpCodeSchema>;
export type OtpCode = typeof otpCodes.$inferSelect;

// Resumes table - stores user resumes
export const resumes = pgTable("resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  templateId: text("template_id").notNull(),
  data: text("data").notNull(), // JSON stringified ResumeData
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertResumeSchema = createInsertSchema(resumes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;

// Subscription Plans table - admin configurable plans
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // Basic, Premium, etc.
  price: integer("price").default(0).notNull(), // Price in AED (0 for free)
  downloadLimit: integer("download_limit").default(1).notNull(), // Number of downloads allowed
  validityDays: integer("validity_days").default(0).notNull(), // 0 = forever, else days
  hasWatermark: boolean("has_watermark").default(true).notNull(), // Watermark on PDF
  watermarkText: text("watermark_text").default("Mymegaminds"), // Watermark text
  allowWordExport: boolean("allow_word_export").default(false).notNull(), // Word export allowed
  isActive: boolean("is_active").default(true).notNull(), // Plan is available
  isDefault: boolean("is_default").default(false).notNull(), // Default plan for new users
  sortOrder: integer("sort_order").default(0).notNull(), // Display order
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
});

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;

// User Subscriptions table - tracks user's active subscription
export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  planId: varchar("plan_id").references(() => subscriptionPlans.id).notNull(),
  downloadsUsed: integer("downloads_used").default(0).notNull(), // Downloads used in current period
  downloadsRemaining: integer("downloads_remaining").notNull(), // Downloads remaining
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"), // null for forever plans
  isActive: boolean("is_active").default(true).notNull(),
  paymentReference: text("payment_reference"), // For manual payment tracking
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({
  id: true,
  createdAt: true,
});

export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;
export type UserSubscription = typeof userSubscriptions.$inferSelect;

// Download History table - tracks all downloads
export const downloadHistory = pgTable("download_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  resumeId: varchar("resume_id").references(() => resumes.id).notNull(),
  subscriptionId: varchar("subscription_id").references(() => userSubscriptions.id),
  format: text("format").notNull(), // pdf, docx
  hadWatermark: boolean("had_watermark").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDownloadHistorySchema = createInsertSchema(downloadHistory).omit({
  id: true,
  createdAt: true,
});

export type InsertDownloadHistory = z.infer<typeof insertDownloadHistorySchema>;
export type DownloadHistory = typeof downloadHistory.$inferSelect;

// Projects table - stores user posted projects/assignments
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assignmentId: text("assignment_id").notNull(), // Auto-generated ID like Gen_UserName_Date_Number
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  subject: text("subject").notNull(), // General academic writing, Case study, etc.
  documentType: text("document_type").notNull(), // JSON array: ["Word", "PPT", "Excel", "Miscellaneous"]
  numberOfPages: integer("number_of_pages").default(0).notNull(),
  numberOfWords: integer("number_of_words").default(0).notNull(), // Word count for pricing
  numberOfSlides: integer("number_of_slides").default(0), // For PPT documents
  englishLevel: text("english_level").default("Basic").notNull(), // Basic, Intermediate, Advanced
  referencingStyle: text("referencing_style").default("APA").notNull(), // APA, MLA, Harvard, Chicago
  deadline: timestamp("deadline").notNull(),
  description: text("description"),
  additionalNotes: text("additional_notes"),
  status: text("status").default("Un-Paid").notNull(), // Un-Paid, Paid, In-Progress, Completed
  assignmentStatus: text("assignment_status").default("Pending").notNull(), // Pending, In-Progress, Completed, Accepted, Change Order
  tutorPayment: integer("tutor_payment").default(0),
  sPayment: integer("s_payment").default(0),
  quotedAmount: integer("quoted_amount"), // Auto-calculated price from plan
  quoteStatus: text("quote_status").default("auto"), // auto, manual, pending_admin
  studentPlanId: varchar("student_plan_id"), // Plan used for pricing (no FK to avoid circular reference)
  discountApplied: integer("discount_applied").default(0), // Discount amount applied
  feedbackReview: text("feedback_review"),
  assignedTo: varchar("assigned_to").references(() => users.id),
  assignedCoAdmin: varchar("assigned_co_admin").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

// Project Files table - stores uploaded guideline files for projects
export const projectFiles = pgTable("project_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  fileType: text("file_type").notNull(), // guideline, submission
  uploadedBy: varchar("uploaded_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProjectFileSchema = createInsertSchema(projectFiles).omit({
  id: true,
  createdAt: true,
});

export type InsertProjectFile = z.infer<typeof insertProjectFileSchema>;
export type ProjectFile = typeof projectFiles.$inferSelect;

// Project Applications table - stores tutor applications for broadcasted projects
export const projectApplications = pgTable("project_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  tutorId: varchar("tutor_id").references(() => users.id).notNull(),
  status: text("status").default("pending").notNull(), // pending, assigned, rejected, withdrawn
  appliedAt: timestamp("applied_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertProjectApplicationSchema = createInsertSchema(projectApplications).omit({
  id: true,
  appliedAt: true,
  updatedAt: true,
});

export type InsertProjectApplication = z.infer<typeof insertProjectApplicationSchema>;
export type ProjectApplication = typeof projectApplications.$inferSelect;

// Solution Submissions table - tracks tutor submission attempts for assigned projects
export const solutionSubmissions = pgTable("solution_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  tutorId: varchar("tutor_id").references(() => users.id).notNull(),
  version: integer("version").default(1).notNull(), // Submission version (1, 2, 3, etc.)
  status: text("status").default("pending_review").notNull(), // pending_review, accepted, rejected
  rejectionReason: text("rejection_reason"), // Reason for rejection (if rejected)
  adminNotes: text("admin_notes"), // Additional notes from admin
  reviewedBy: varchar("reviewed_by").references(() => users.id), // Admin who reviewed
  reviewedAt: timestamp("reviewed_at"), // When it was reviewed
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSolutionSubmissionSchema = createInsertSchema(solutionSubmissions).omit({
  id: true,
  submittedAt: true,
  updatedAt: true,
});

export type InsertSolutionSubmission = z.infer<typeof insertSolutionSubmissionSchema>;
export type SolutionSubmission = typeof solutionSubmissions.$inferSelect;

// Solution Files table - files attached to each submission
export const solutionFiles = pgTable("solution_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  submissionId: varchar("submission_id").references(() => solutionSubmissions.id).notNull(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"), // File size in bytes
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const insertSolutionFileSchema = createInsertSchema(solutionFiles).omit({
  id: true,
  uploadedAt: true,
});

export type InsertSolutionFile = z.infer<typeof insertSolutionFileSchema>;
export type SolutionFile = typeof solutionFiles.$inferSelect;

// Student Plans table - subscription plans for students with project pricing
export const studentPlans = pgTable("student_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // Basic, Standard, Premium
  description: text("description"),
  basePrice: integer("base_price").notNull(), // Plan price in AED (500, 1000, 2000)
  currency: text("currency").default("AED").notNull(),
  validityDays: integer("validity_days").default(30).notNull(), // Plan validity in days
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertStudentPlanSchema = createInsertSchema(studentPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertStudentPlan = z.infer<typeof insertStudentPlanSchema>;
export type StudentPlan = typeof studentPlans.$inferSelect;

// Plan Pricing Rates table - pricing per document type for each plan
// Word-based pricing: basePrice for ≤1000 words, additionalRate per 100 words over 1000
export const planPricingRates = pgTable("plan_pricing_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => studentPlans.id).notNull(),
  documentType: text("document_type").notNull(), // word, ppt, excel, miscellaneous
  unit: text("unit").notNull(), // word, slide, item
  ratePerUnit: integer("rate_per_unit"), // Legacy: Rate in AED per unit (null = discuss with admin)
  basePrice: integer("base_price"), // Price for ≤1000 words (e.g., 150 for Basic, 120 for Standard/Premium)
  additionalRate: integer("additional_rate"), // Rate per 100 words over 1000 (e.g., 15 for Basic, 12 for Standard, 10 for Premium)
  minPayment: integer("min_payment"), // Minimum payment for this doc type (e.g., 100 for PPT)
  requiresAdminApproval: boolean("requires_admin_approval").default(false).notNull(), // If true, admin must set price
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPlanPricingRateSchema = createInsertSchema(planPricingRates).omit({
  id: true,
  createdAt: true,
});

export type InsertPlanPricingRate = z.infer<typeof insertPlanPricingRateSchema>;
export type PlanPricingRate = typeof planPricingRates.$inferSelect;

// Global Pricing Config table - system-wide pricing thresholds and minimums
export const pricingConfig = pgTable("pricing_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  configKey: text("config_key").notNull().unique(), // Unique key for the config
  configValue: integer("config_value").notNull(), // Value
  description: text("description"), // Human-readable description
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPricingConfigSchema = createInsertSchema(pricingConfig).omit({
  id: true,
  updatedAt: true,
});

export type InsertPricingConfig = z.infer<typeof insertPricingConfigSchema>;
export type PricingConfig = typeof pricingConfig.$inferSelect;

// Plan Discounts table - discounts that can be applied to plans or projects
export const planDiscounts = pgTable("plan_discounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => studentPlans.id), // null = applies to all plans
  name: text("name").notNull(), // Discount name/description
  discountType: text("discount_type").notNull(), // percentage, fixed
  discountValue: integer("discount_value").notNull(), // Percentage (0-100) or fixed amount in AED
  appliesTo: text("applies_to").default("all").notNull(), // all, report, ppt, excel, miscellaneous
  isActive: boolean("is_active").default(true).notNull(),
  validFrom: timestamp("valid_from"),
  validUntil: timestamp("valid_until"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPlanDiscountSchema = createInsertSchema(planDiscounts).omit({
  id: true,
  createdAt: true,
});

export type InsertPlanDiscount = z.infer<typeof insertPlanDiscountSchema>;
export type PlanDiscount = typeof planDiscounts.$inferSelect;

// Student Plan Subscriptions table - tracks which plan a student is on
export const studentPlanSubscriptions = pgTable("student_plan_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  planId: varchar("plan_id").references(() => studentPlans.id).notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  paymentReference: text("payment_reference"), // Payment tracking
  paymentStatus: text("payment_status").default("pending").notNull(), // pending, paid, failed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStudentPlanSubscriptionSchema = createInsertSchema(studentPlanSubscriptions).omit({
  id: true,
  createdAt: true,
});

export type InsertStudentPlanSubscription = z.infer<typeof insertStudentPlanSubscriptionSchema>;
export type StudentPlanSubscription = typeof studentPlanSubscriptions.$inferSelect;

// Project Price Overrides table - manual pricing overrides for specific projects
export const projectPriceOverrides = pgTable("project_price_overrides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  documentType: text("document_type"), // null = applies to whole project
  overrideAmount: integer("override_amount").notNull(), // Override price in AED
  reason: text("reason"), // Reason for override
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProjectPriceOverrideSchema = createInsertSchema(projectPriceOverrides).omit({
  id: true,
  createdAt: true,
});

export type InsertProjectPriceOverride = z.infer<typeof insertProjectPriceOverrideSchema>;
export type ProjectPriceOverride = typeof projectPriceOverrides.$inferSelect;

// Wallets table - tracks student wallet balance
export const wallets = pgTable("wallets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  balance: integer("balance").default(0).notNull(), // Balance in AED (can be negative if overdraft allowed)
  totalDeposited: integer("total_deposited").default(0).notNull(), // Total money added
  totalSpent: integer("total_spent").default(0).notNull(), // Total money spent on projects
  currency: text("currency").default("AED").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertWalletSchema = createInsertSchema(wallets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Wallet = typeof wallets.$inferSelect;

// Wallet Transactions table - immutable ledger of all wallet transactions
export const walletTransactions = pgTable("wallet_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletId: varchar("wallet_id").references(() => wallets.id).notNull(),
  type: text("type").notNull(), // deposit, charge, refund, admin_adjust
  amount: integer("amount").notNull(), // Positive for deposits/refunds, negative for charges
  balanceAfter: integer("balance_after").notNull(), // Balance after this transaction
  projectId: varchar("project_id").references(() => projects.id), // Linked project if applicable
  reference: text("reference"), // External reference (payment ID, etc.)
  description: text("description"), // Human-readable description
  createdBy: varchar("created_by").references(() => users.id), // Who initiated (for admin adjustments)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWalletTransactionSchema = createInsertSchema(walletTransactions).omit({
  id: true,
  createdAt: true,
});

export type InsertWalletTransaction = z.infer<typeof insertWalletTransactionSchema>;
export type WalletTransaction = typeof walletTransactions.$inferSelect;

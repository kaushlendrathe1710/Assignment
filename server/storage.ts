import { 
  users, otpCodes, resumes, subscriptionPlans, userSubscriptions, downloadHistory, projects, projectFiles, projectApplications,
  solutionSubmissions, solutionFiles, studentPlans, planPricingRates, planDiscounts, studentPlanSubscriptions, projectPriceOverrides,
  pricingConfig, wallets, walletTransactions,
  type User, type InsertUser, type OtpCode, type InsertOtpCode, type Resume, type InsertResume,
  type SubscriptionPlan, type InsertSubscriptionPlan, type UserSubscription, type InsertUserSubscription,
  type DownloadHistory, type InsertDownloadHistory, type Project, type InsertProject, type ProjectFile, type InsertProjectFile,
  type ProjectApplication, type InsertProjectApplication,
  type SolutionSubmission, type InsertSolutionSubmission, type SolutionFile, type InsertSolutionFile,
  type StudentPlan, type InsertStudentPlan, type PlanPricingRate, type InsertPlanPricingRate,
  type PlanDiscount, type InsertPlanDiscount, type StudentPlanSubscription, type InsertStudentPlanSubscription,
  type ProjectPriceOverride, type InsertProjectPriceOverride, type PricingConfig, type InsertPricingConfig,
  type Wallet, type InsertWallet, type WalletTransaction, type InsertWalletTransaction
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gt, sql, desc, isNull } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: { name?: string; phone?: string; role?: string; tutorApproved?: boolean; tutorSkills?: string; tutorBio?: string }): Promise<User>;
  
  // Tutor-specific methods
  getTutorsByStatus(status: string): Promise<User[]>;
  getApprovedTutors(): Promise<User[]>;
  getPendingTutors(): Promise<User[]>;
  getRejectedTutors(): Promise<User[]>;
  getBlockedTutors(): Promise<User[]>;
  getDeletedTutors(): Promise<User[]>;
  updateTutorStatus(id: string, status: string, reason?: string): Promise<User>;
  approveTutor(id: string): Promise<User>;
  rejectTutor(id: string, reason?: string): Promise<User>;
  blockTutor(id: string, reason?: string): Promise<User>;
  unblockTutor(id: string): Promise<User>;
  deleteTutor(id: string): Promise<User>;
  restoreTutor(id: string, previousStatus?: string): Promise<User>;
  
  // Tutor project methods
  getBroadcastedProjects(): Promise<Project[]>;
  getProjectsAssignedToTutor(tutorId: string): Promise<Project[]>;
  claimProject(projectId: string, tutorId: string): Promise<Project | null>;

  // Project Application methods
  applyToProject(projectId: string, tutorId: string): Promise<ProjectApplication>;
  getProjectApplications(projectId: string): Promise<(ProjectApplication & { tutorName: string | null; tutorEmail: string; tutorApproved: boolean | null })[]>;
  getTutorApplications(tutorId: string): Promise<(ProjectApplication & { project?: Project })[]>;
  hasAppliedToProject(projectId: string, tutorId: string): Promise<boolean>;
  assignTutorFromApplication(projectId: string, tutorId: string): Promise<Project | null>;
  withdrawApplication(projectId: string, tutorId: string): Promise<void>;
  getApplicationCount(projectId: string): Promise<number>;

  // OTP methods
  createOtpCode(otpCode: InsertOtpCode): Promise<OtpCode>;
  getValidOtpCode(email: string, code: string): Promise<OtpCode | undefined>;
  markOtpAsUsed(id: string): Promise<void>;
  cleanupExpiredOtps(): Promise<void>;

  // Resume methods
  createResume(resume: InsertResume): Promise<Resume>;
  getResumesByUserId(userId: string): Promise<Resume[]>;
  getResume(id: string): Promise<Resume | undefined>;
  updateResume(id: string, data: Partial<InsertResume>): Promise<Resume>;
  deleteResume(id: string): Promise<void>;

  // Admin methods
  getAllUsers(): Promise<User[]>;
  getUserCount(): Promise<number>;
  getResumeCount(): Promise<number>;
  getDownloadCount(): Promise<number>;
  getTodayUsersCount(): Promise<number>;
  deleteUser(id: string): Promise<void>;
  setUserRole(id: string, role: string): Promise<User>;
  getAllResumes(): Promise<Resume[]>;

  // Subscription Plan methods
  getAllPlans(): Promise<SubscriptionPlan[]>;
  getActivePlans(): Promise<SubscriptionPlan[]>;
  getPlan(id: string): Promise<SubscriptionPlan | undefined>;
  getDefaultPlan(): Promise<SubscriptionPlan | undefined>;
  createPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;
  updatePlan(id: string, data: Partial<InsertSubscriptionPlan>): Promise<SubscriptionPlan>;
  deletePlan(id: string): Promise<void>;

  // User Subscription methods
  getUserSubscription(userId: string): Promise<UserSubscription | undefined>;
  getUserSubscriptionWithPlan(userId: string): Promise<{ subscription: UserSubscription; plan: SubscriptionPlan } | undefined>;
  createUserSubscription(subscription: InsertUserSubscription): Promise<UserSubscription>;
  updateUserSubscription(id: string, data: Partial<InsertUserSubscription>): Promise<UserSubscription>;
  getAllUserSubscriptions(): Promise<UserSubscription[]>;
  deactivateUserSubscription(id: string): Promise<void>;

  // Download tracking methods
  recordDownload(download: InsertDownloadHistory): Promise<DownloadHistory>;
  getUserDownloads(userId: string): Promise<DownloadHistory[]>;
  decrementDownloadsRemaining(subscriptionId: string): Promise<void>;
  getDownloadHistoryCount(): Promise<number>;
  getUserActiveSubscription(userId: string): Promise<{ subscription: UserSubscription; plan: SubscriptionPlan } | undefined>;

  // Project methods
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: string): Promise<Project | undefined>;
  getProjectByAssignmentId(assignmentId: string): Promise<Project | undefined>;
  getProjectsByUserId(userId: string): Promise<Project[]>;
  getAllProjects(): Promise<Project[]>;
  updateProject(id: string, data: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  getProjectCount(): Promise<number>;
  getNextAssignmentNumber(userId: string): Promise<number>;

  // Project File methods
  addProjectFile(file: InsertProjectFile): Promise<ProjectFile>;
  getProjectFiles(projectId: string): Promise<ProjectFile[]>;
  deleteProjectFile(id: string): Promise<void>;

  // Solution Submission methods
  createSolutionSubmission(projectId: string, tutorId: string): Promise<SolutionSubmission>;
  getSolutionSubmission(id: string): Promise<SolutionSubmission | undefined>;
  getLatestSubmission(projectId: string): Promise<SolutionSubmission | undefined>;
  getSubmissionsByProject(projectId: string): Promise<SolutionSubmission[]>;
  getSubmissionsByTutor(tutorId: string): Promise<SolutionSubmission[]>;
  acceptSubmission(submissionId: string, adminId: string, notes?: string): Promise<SolutionSubmission>;
  rejectSubmission(submissionId: string, adminId: string, reason: string, notes?: string): Promise<SolutionSubmission>;
  getNextSubmissionVersion(projectId: string): Promise<number>;
  
  // Solution File methods
  addSolutionFile(file: InsertSolutionFile): Promise<SolutionFile>;
  getSolutionFiles(submissionId: string): Promise<SolutionFile[]>;
  deleteSolutionFile(id: string): Promise<void>;
  
  // Get projects by status for tutors (Change Order projects)
  getChangeOrderProjectsForTutor(tutorId: string): Promise<Project[]>;

  // Student Plan methods
  getAllStudentPlans(): Promise<StudentPlan[]>;
  getActiveStudentPlans(): Promise<StudentPlan[]>;
  getStudentPlan(id: string): Promise<StudentPlan | undefined>;
  createStudentPlan(plan: InsertStudentPlan): Promise<StudentPlan>;
  updateStudentPlan(id: string, data: Partial<InsertStudentPlan>): Promise<StudentPlan>;
  deleteStudentPlan(id: string): Promise<void>;

  // Plan Pricing Rate methods
  getPlanPricingRates(planId: string): Promise<PlanPricingRate[]>;
  createPlanPricingRate(rate: InsertPlanPricingRate): Promise<PlanPricingRate>;
  updatePlanPricingRate(id: string, data: Partial<InsertPlanPricingRate>): Promise<PlanPricingRate>;
  deletePlanPricingRate(id: string): Promise<void>;
  deletePlanPricingRates(planId: string): Promise<void>;

  // Plan Discount methods
  getAllPlanDiscounts(): Promise<PlanDiscount[]>;
  getActivePlanDiscounts(): Promise<PlanDiscount[]>;
  getPlanDiscounts(planId: string): Promise<PlanDiscount[]>;
  createPlanDiscount(discount: InsertPlanDiscount): Promise<PlanDiscount>;
  updatePlanDiscount(id: string, data: Partial<InsertPlanDiscount>): Promise<PlanDiscount>;
  deletePlanDiscount(id: string): Promise<void>;

  // Student Plan Subscription methods
  getStudentPlanSubscription(userId: string): Promise<StudentPlanSubscription | undefined>;
  getActiveStudentPlanSubscription(userId: string): Promise<(StudentPlanSubscription & { plan: StudentPlan }) | undefined>;
  createStudentPlanSubscription(subscription: InsertStudentPlanSubscription): Promise<StudentPlanSubscription>;
  updateStudentPlanSubscription(id: string, data: Partial<InsertStudentPlanSubscription>): Promise<StudentPlanSubscription>;
  getAllStudentPlanSubscriptions(): Promise<StudentPlanSubscription[]>;

  // Project Price Override methods
  getProjectPriceOverrides(projectId: string): Promise<ProjectPriceOverride[]>;
  createProjectPriceOverride(override: InsertProjectPriceOverride): Promise<ProjectPriceOverride>;
  deleteProjectPriceOverride(id: string): Promise<void>;

  // Pricing Config methods
  getPricingConfig(): Promise<Record<string, number>>;
  updatePricingConfig(key: string, value: number): Promise<PricingConfig>;
  getAllPricingConfigs(): Promise<PricingConfig[]>;

  // Pricing calculation (word-based)
  previewProjectPrice(planId: string, documentTypes: string | string[], numberOfWords: number, numberOfPages: number, numberOfSlides?: number): Promise<{ total: number; breakdown: { documentType: string; quantity: number; rate: number | null; subtotal: number | null; requiresApproval: boolean; minApplied?: boolean }[]; requiresAdminApproval: boolean }>;
  calculateProjectPrice(projectId: string, planId: string): Promise<{ total: number; breakdown: { documentType: string; quantity: number; rate: number | null; subtotal: number | null; requiresApproval: boolean; minApplied?: boolean }[]; requiresAdminApproval: boolean }>;

  // Wallet methods
  getWallet(userId: string): Promise<Wallet | undefined>;
  getWalletById(walletId: string): Promise<Wallet | undefined>;
  createWallet(wallet: InsertWallet): Promise<Wallet>;
  updateWallet(walletId: string, data: Partial<InsertWallet>): Promise<Wallet>;
  getAllWallets(): Promise<(Wallet & { user: User })[]>;
  
  // Wallet transaction methods
  getWalletTransactions(walletId: string, limit?: number, offset?: number): Promise<WalletTransaction[]>;
  createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction>;
  
  // Wallet operations (atomic)
  addFunds(userId: string, amount: number, description: string, createdBy?: string, reference?: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }>;
  chargeWallet(userId: string, amount: number, projectId: string, description: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }>;
  refundWallet(userId: string, amount: number, projectId: string, description: string, createdBy?: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }>;
  adjustBalance(userId: string, amount: number, description: string, createdBy: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }>;
  
  // Wallet analytics
  getWalletStats(): Promise<{ totalDeposits: number; totalCharges: number; totalRefunds: number; totalBalance: number; walletCount: number }>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, data: { name?: string; phone?: string; role?: string; tutorApproved?: boolean; tutorSkills?: string; tutorBio?: string }): Promise<User> {
    const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Tutor-specific methods
  async getTutorsByStatus(status: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "tutor"), eq(users.tutorStatus, status)))
      .orderBy(desc(users.createdAt));
  }

  async getApprovedTutors(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "tutor"), eq(users.tutorStatus, "approved")))
      .orderBy(users.name);
  }

  async getPendingTutors(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "tutor"), eq(users.tutorStatus, "pending")))
      .orderBy(users.createdAt);
  }

  async getRejectedTutors(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "tutor"), eq(users.tutorStatus, "rejected")))
      .orderBy(desc(users.createdAt));
  }

  async getBlockedTutors(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "tutor"), eq(users.tutorStatus, "blocked")))
      .orderBy(desc(users.createdAt));
  }

  async getDeletedTutors(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "tutor"), eq(users.tutorStatus, "deleted")))
      .orderBy(desc(users.createdAt));
  }

  async updateTutorStatus(id: string, status: string, reason?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        tutorStatus: status,
        tutorApproved: status === "approved",
        tutorStatusReason: reason || null,
        tutorStatusUpdatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async approveTutor(id: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        tutorApproved: true, 
        tutorStatus: "approved",
        tutorStatusReason: null,
        tutorStatusUpdatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async rejectTutor(id: string, reason?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        tutorApproved: false,
        tutorStatus: "rejected",
        tutorStatusReason: reason || null,
        tutorStatusUpdatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async blockTutor(id: string, reason?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        tutorApproved: false,
        tutorStatus: "blocked",
        tutorStatusReason: reason || null,
        tutorStatusUpdatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async unblockTutor(id: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        tutorApproved: true,
        tutorStatus: "approved",
        tutorStatusReason: null,
        tutorStatusUpdatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async deleteTutor(id: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        tutorApproved: false,
        tutorStatus: "deleted",
        tutorStatusUpdatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async restoreTutor(id: string, previousStatus: string = "pending"): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        tutorApproved: previousStatus === "approved",
        tutorStatus: previousStatus,
        tutorStatusReason: null,
        tutorStatusUpdatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Tutor project methods
  async getBroadcastedProjects(): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(and(
        eq(projects.assignmentStatus, "Broadcasted"),
        sql`${projects.assignedTo} IS NULL`
      ))
      .orderBy(desc(projects.createdAt));
  }

  async getProjectsAssignedToTutor(tutorId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.assignedTo, tutorId))
      .orderBy(desc(projects.createdAt));
  }

  async claimProject(projectId: string, tutorId: string): Promise<Project | null> {
    // Atomic update - only claim if still unclaimed (assignedTo IS NULL)
    const [updated] = await db
      .update(projects)
      .set({ 
        assignedTo: tutorId, 
        assignmentStatus: "In-Progress",
        updatedAt: new Date()
      })
      .where(and(
        eq(projects.id, projectId),
        eq(projects.assignmentStatus, "Broadcasted"),
        sql`${projects.assignedTo} IS NULL`
      ))
      .returning();
    return updated || null;
  }

  // Project Application methods
  async applyToProject(projectId: string, tutorId: string): Promise<ProjectApplication> {
    const [application] = await db
      .insert(projectApplications)
      .values({ projectId, tutorId, status: "pending" })
      .returning();
    return application;
  }

  async getProjectApplications(projectId: string): Promise<(ProjectApplication & { tutorName: string | null; tutorEmail: string; tutorApproved: boolean | null })[]> {
    const applications = await db
      .select({
        id: projectApplications.id,
        projectId: projectApplications.projectId,
        tutorId: projectApplications.tutorId,
        status: projectApplications.status,
        appliedAt: projectApplications.appliedAt,
        updatedAt: projectApplications.updatedAt,
        tutorName: users.name,
        tutorEmail: users.email,
        tutorApproved: users.tutorApproved
      })
      .from(projectApplications)
      .innerJoin(users, eq(projectApplications.tutorId, users.id))
      .where(eq(projectApplications.projectId, projectId))
      .orderBy(desc(projectApplications.appliedAt));
    return applications;
  }

  async getTutorApplications(tutorId: string): Promise<(ProjectApplication & { project?: Project })[]> {
    const applications = await db
      .select({
        id: projectApplications.id,
        projectId: projectApplications.projectId,
        tutorId: projectApplications.tutorId,
        status: projectApplications.status,
        appliedAt: projectApplications.appliedAt,
        updatedAt: projectApplications.updatedAt,
      })
      .from(projectApplications)
      .where(eq(projectApplications.tutorId, tutorId))
      .orderBy(desc(projectApplications.appliedAt));
    
    // Fetch project details for each application
    const applicationsWithProjects = await Promise.all(
      applications.map(async (app) => {
        const [project] = await db
          .select()
          .from(projects)
          .where(eq(projects.id, app.projectId))
          .limit(1);
        return { ...app, project };
      })
    );
    
    return applicationsWithProjects;
  }

  async hasAppliedToProject(projectId: string, tutorId: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(projectApplications)
      .where(and(
        eq(projectApplications.projectId, projectId),
        eq(projectApplications.tutorId, tutorId),
        eq(projectApplications.status, "pending")
      ))
      .limit(1);
    return !!existing;
  }

  async assignTutorFromApplication(projectId: string, tutorId: string): Promise<Project | null> {
    // First verify there's a pending application from this tutor for this project
    const [pendingApplication] = await db
      .select()
      .from(projectApplications)
      .where(and(
        eq(projectApplications.projectId, projectId),
        eq(projectApplications.tutorId, tutorId),
        eq(projectApplications.status, "pending")
      ))
      .limit(1);

    if (!pendingApplication) {
      return null; // No pending application found
    }

    // Update the project to assign the tutor
    const [updatedProject] = await db
      .update(projects)
      .set({ 
        assignedTo: tutorId, 
        assignmentStatus: "In-Progress",
        updatedAt: new Date()
      })
      .where(eq(projects.id, projectId))
      .returning();

    // Update the assigned tutor's application status to "assigned"
    await db
      .update(projectApplications)
      .set({ status: "assigned", updatedAt: new Date() })
      .where(and(
        eq(projectApplications.projectId, projectId),
        eq(projectApplications.tutorId, tutorId)
      ));

    // Reject all other pending applications for this project
    await db
      .update(projectApplications)
      .set({ status: "rejected", updatedAt: new Date() })
      .where(and(
        eq(projectApplications.projectId, projectId),
        eq(projectApplications.status, "pending")
      ));

    return updatedProject;
  }

  async withdrawApplication(projectId: string, tutorId: string): Promise<void> {
    await db
      .update(projectApplications)
      .set({ status: "withdrawn", updatedAt: new Date() })
      .where(and(
        eq(projectApplications.projectId, projectId),
        eq(projectApplications.tutorId, tutorId)
      ));
  }

  async getApplicationCount(projectId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(projectApplications)
      .where(and(
        eq(projectApplications.projectId, projectId),
        eq(projectApplications.status, "pending")
      ));
    return Number(result[0]?.count || 0);
  }

  // OTP methods
  async createOtpCode(otpCode: InsertOtpCode): Promise<OtpCode> {
    const [code] = await db
      .insert(otpCodes)
      .values(otpCode)
      .returning();
    return code;
  }

  async getValidOtpCode(email: string, code: string): Promise<OtpCode | undefined> {
    const [otpCode] = await db
      .select()
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.email, email),
          eq(otpCodes.code, code),
          eq(otpCodes.used, 0),
          gt(otpCodes.expiresAt, sql`NOW()`)
        )
      )
      .limit(1);
    return otpCode || undefined;
  }

  async markOtpAsUsed(id: string): Promise<void> {
    await db
      .update(otpCodes)
      .set({ used: 1 })
      .where(eq(otpCodes.id, id));
  }

  async cleanupExpiredOtps(): Promise<void> {
    await db
      .delete(otpCodes)
      .where(sql`${otpCodes.expiresAt} < NOW()`);
  }

  // Resume methods
  async createResume(resume: InsertResume): Promise<Resume> {
    const [newResume] = await db
      .insert(resumes)
      .values(resume)
      .returning();
    return newResume;
  }

  async getResumesByUserId(userId: string): Promise<Resume[]> {
    return await db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(resumes.updatedAt);
  }

  async getResume(id: string): Promise<Resume | undefined> {
    const [resume] = await db
      .select()
      .from(resumes)
      .where(eq(resumes.id, id));
    return resume || undefined;
  }

  async updateResume(id: string, data: Partial<InsertResume>): Promise<Resume> {
    const [updated] = await db
      .update(resumes)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(resumes.id, id))
      .returning();
    return updated;
  }

  async deleteResume(id: string): Promise<void> {
    await db
      .delete(resumes)
      .where(eq(resumes.id, id));
  }

  // Admin methods
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }

  async getUserCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(users);
    return Number(result[0]?.count || 0);
  }

  async getResumeCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(resumes);
    return Number(result[0]?.count || 0);
  }

  async getDownloadCount(): Promise<number> {
    return await this.getResumeCount();
  }

  async getTodayUsersCount(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(gt(users.createdAt, today));
    return Number(result[0]?.count || 0);
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(resumes).where(eq(resumes.userId, id));
    await db.delete(users).where(eq(users.id, id));
  }

  async setUserRole(id: string, role: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getAllResumes(): Promise<Resume[]> {
    return await db.select().from(resumes).orderBy(resumes.createdAt);
  }

  // Subscription Plan methods
  async getAllPlans(): Promise<SubscriptionPlan[]> {
    return await db.select().from(subscriptionPlans).orderBy(subscriptionPlans.sortOrder);
  }

  async getActivePlans(): Promise<SubscriptionPlan[]> {
    return await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.isActive, true))
      .orderBy(subscriptionPlans.sortOrder);
  }

  async getPlan(id: string): Promise<SubscriptionPlan | undefined> {
    const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id));
    return plan || undefined;
  }

  async getDefaultPlan(): Promise<SubscriptionPlan | undefined> {
    const [plan] = await db
      .select()
      .from(subscriptionPlans)
      .where(and(eq(subscriptionPlans.isDefault, true), eq(subscriptionPlans.isActive, true)));
    return plan || undefined;
  }

  async createPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const [newPlan] = await db.insert(subscriptionPlans).values(plan).returning();
    return newPlan;
  }

  async updatePlan(id: string, data: Partial<InsertSubscriptionPlan>): Promise<SubscriptionPlan> {
    const [updated] = await db
      .update(subscriptionPlans)
      .set(data)
      .where(eq(subscriptionPlans.id, id))
      .returning();
    return updated;
  }

  async deletePlan(id: string): Promise<void> {
    await db.delete(subscriptionPlans).where(eq(subscriptionPlans.id, id));
  }

  // User Subscription methods
  async getUserSubscription(userId: string): Promise<UserSubscription | undefined> {
    const [subscription] = await db
      .select()
      .from(userSubscriptions)
      .where(and(eq(userSubscriptions.userId, userId), eq(userSubscriptions.isActive, true)))
      .orderBy(desc(userSubscriptions.createdAt))
      .limit(1);
    return subscription || undefined;
  }

  async getUserSubscriptionWithPlan(userId: string): Promise<{ subscription: UserSubscription; plan: SubscriptionPlan } | undefined> {
    const subscription = await this.getUserSubscription(userId);
    if (!subscription) return undefined;
    
    const plan = await this.getPlan(subscription.planId);
    if (!plan) return undefined;
    
    return { subscription, plan };
  }

  async createUserSubscription(subscription: InsertUserSubscription): Promise<UserSubscription> {
    // Deactivate any existing active subscriptions for this user
    await db
      .update(userSubscriptions)
      .set({ isActive: false })
      .where(and(eq(userSubscriptions.userId, subscription.userId), eq(userSubscriptions.isActive, true)));
    
    const [newSubscription] = await db.insert(userSubscriptions).values(subscription).returning();
    return newSubscription;
  }

  async updateUserSubscription(id: string, data: Partial<InsertUserSubscription>): Promise<UserSubscription> {
    const [updated] = await db
      .update(userSubscriptions)
      .set(data)
      .where(eq(userSubscriptions.id, id))
      .returning();
    return updated;
  }

  async getAllUserSubscriptions(): Promise<UserSubscription[]> {
    return await db.select().from(userSubscriptions).orderBy(desc(userSubscriptions.createdAt));
  }

  async deactivateUserSubscription(id: string): Promise<void> {
    await db.update(userSubscriptions).set({ isActive: false }).where(eq(userSubscriptions.id, id));
  }

  // Download tracking methods
  async recordDownload(download: InsertDownloadHistory): Promise<DownloadHistory> {
    const [record] = await db.insert(downloadHistory).values(download).returning();
    return record;
  }

  async getUserDownloads(userId: string): Promise<DownloadHistory[]> {
    return await db
      .select()
      .from(downloadHistory)
      .where(eq(downloadHistory.userId, userId))
      .orderBy(desc(downloadHistory.createdAt));
  }

  async decrementDownloadsRemaining(subscriptionId: string): Promise<void> {
    await db
      .update(userSubscriptions)
      .set({ 
        downloadsRemaining: sql`downloads_remaining - 1`,
        downloadsUsed: sql`downloads_used + 1`
      })
      .where(eq(userSubscriptions.id, subscriptionId));
  }

  async getDownloadHistoryCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(downloadHistory);
    return Number(result[0]?.count || 0);
  }

  async getUserActiveSubscription(userId: string): Promise<{ subscription: UserSubscription; plan: SubscriptionPlan } | undefined> {
    return this.getUserSubscriptionWithPlan(userId);
  }

  // Project methods
  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async getProjectByAssignmentId(assignmentId: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.assignmentId, assignmentId));
    return project || undefined;
  }

  async getProjectsByUserId(userId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.createdAt));
  }

  async getAllProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async updateProject(id: string, data: Partial<InsertProject>): Promise<Project> {
    const [updated] = await db
      .update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(projectFiles).where(eq(projectFiles.projectId, id));
    await db.delete(projects).where(eq(projects.id, id));
  }

  async getProjectCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(projects);
    return Number(result[0]?.count || 0);
  }

  async getNextAssignmentNumber(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(projects)
      .where(eq(projects.userId, userId));
    return Number(result[0]?.count || 0) + 1;
  }

  // Project File methods
  async addProjectFile(file: InsertProjectFile): Promise<ProjectFile> {
    const [newFile] = await db.insert(projectFiles).values(file).returning();
    return newFile;
  }

  async getProjectFiles(projectId: string): Promise<ProjectFile[]> {
    return await db
      .select()
      .from(projectFiles)
      .where(eq(projectFiles.projectId, projectId))
      .orderBy(desc(projectFiles.createdAt));
  }

  async deleteProjectFile(id: string): Promise<void> {
    await db.delete(projectFiles).where(eq(projectFiles.id, id));
  }

  // Solution Submission methods
  async createSolutionSubmission(projectId: string, tutorId: string): Promise<SolutionSubmission> {
    const version = await this.getNextSubmissionVersion(projectId);
    const [submission] = await db
      .insert(solutionSubmissions)
      .values({ projectId, tutorId, version, status: "pending_review" })
      .returning();
    return submission;
  }

  async getSolutionSubmission(id: string): Promise<SolutionSubmission | undefined> {
    const [submission] = await db
      .select()
      .from(solutionSubmissions)
      .where(eq(solutionSubmissions.id, id));
    return submission || undefined;
  }

  async getLatestSubmission(projectId: string): Promise<SolutionSubmission | undefined> {
    const [submission] = await db
      .select()
      .from(solutionSubmissions)
      .where(eq(solutionSubmissions.projectId, projectId))
      .orderBy(desc(solutionSubmissions.version))
      .limit(1);
    return submission || undefined;
  }

  async getSubmissionsByProject(projectId: string): Promise<SolutionSubmission[]> {
    return await db
      .select()
      .from(solutionSubmissions)
      .where(eq(solutionSubmissions.projectId, projectId))
      .orderBy(desc(solutionSubmissions.version));
  }

  async getSubmissionsByTutor(tutorId: string): Promise<SolutionSubmission[]> {
    return await db
      .select()
      .from(solutionSubmissions)
      .where(eq(solutionSubmissions.tutorId, tutorId))
      .orderBy(desc(solutionSubmissions.submittedAt));
  }

  async acceptSubmission(submissionId: string, adminId: string, notes?: string): Promise<SolutionSubmission> {
    const [submission] = await db
      .update(solutionSubmissions)
      .set({ 
        status: "accepted",
        reviewedBy: adminId,
        reviewedAt: new Date(),
        adminNotes: notes,
        updatedAt: new Date()
      })
      .where(eq(solutionSubmissions.id, submissionId))
      .returning();
    return submission;
  }

  async rejectSubmission(submissionId: string, adminId: string, reason: string, notes?: string): Promise<SolutionSubmission> {
    const [submission] = await db
      .update(solutionSubmissions)
      .set({ 
        status: "rejected",
        rejectionReason: reason,
        reviewedBy: adminId,
        reviewedAt: new Date(),
        adminNotes: notes,
        updatedAt: new Date()
      })
      .where(eq(solutionSubmissions.id, submissionId))
      .returning();
    return submission;
  }

  async getNextSubmissionVersion(projectId: string): Promise<number> {
    const result = await db
      .select({ maxVersion: sql<number>`COALESCE(MAX(version), 0)` })
      .from(solutionSubmissions)
      .where(eq(solutionSubmissions.projectId, projectId));
    return Number(result[0]?.maxVersion || 0) + 1;
  }

  // Solution File methods
  async addSolutionFile(file: InsertSolutionFile): Promise<SolutionFile> {
    const [newFile] = await db.insert(solutionFiles).values(file).returning();
    return newFile;
  }

  async getSolutionFiles(submissionId: string): Promise<SolutionFile[]> {
    return await db
      .select()
      .from(solutionFiles)
      .where(eq(solutionFiles.submissionId, submissionId))
      .orderBy(desc(solutionFiles.uploadedAt));
  }

  async deleteSolutionFile(id: string): Promise<void> {
    await db.delete(solutionFiles).where(eq(solutionFiles.id, id));
  }

  // Get Change Order projects for tutor (projects that were rejected and need resubmission)
  async getChangeOrderProjectsForTutor(tutorId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(and(
        eq(projects.assignedTo, tutorId),
        eq(projects.assignmentStatus, "Change Order")
      ))
      .orderBy(desc(projects.updatedAt));
  }

  // Student Plan methods
  async getAllStudentPlans(): Promise<StudentPlan[]> {
    return await db.select().from(studentPlans).orderBy(studentPlans.sortOrder);
  }

  async getActiveStudentPlans(): Promise<StudentPlan[]> {
    return await db
      .select()
      .from(studentPlans)
      .where(eq(studentPlans.isActive, true))
      .orderBy(studentPlans.sortOrder);
  }

  async getStudentPlan(id: string): Promise<StudentPlan | undefined> {
    const [plan] = await db.select().from(studentPlans).where(eq(studentPlans.id, id));
    return plan || undefined;
  }

  async createStudentPlan(plan: InsertStudentPlan): Promise<StudentPlan> {
    const [newPlan] = await db.insert(studentPlans).values(plan).returning();
    return newPlan;
  }

  async updateStudentPlan(id: string, data: Partial<InsertStudentPlan>): Promise<StudentPlan> {
    const [updated] = await db
      .update(studentPlans)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(studentPlans.id, id))
      .returning();
    return updated;
  }

  async deleteStudentPlan(id: string): Promise<void> {
    // Delete related pricing rates and discounts first
    await db.delete(planPricingRates).where(eq(planPricingRates.planId, id));
    await db.delete(planDiscounts).where(eq(planDiscounts.planId, id));
    await db.delete(studentPlans).where(eq(studentPlans.id, id));
  }

  // Plan Pricing Rate methods
  async getPlanPricingRates(planId: string): Promise<PlanPricingRate[]> {
    return await db
      .select()
      .from(planPricingRates)
      .where(eq(planPricingRates.planId, planId));
  }

  async createPlanPricingRate(rate: InsertPlanPricingRate): Promise<PlanPricingRate> {
    const [newRate] = await db.insert(planPricingRates).values(rate).returning();
    return newRate;
  }

  async updatePlanPricingRate(id: string, data: Partial<InsertPlanPricingRate>): Promise<PlanPricingRate> {
    const [updated] = await db
      .update(planPricingRates)
      .set(data)
      .where(eq(planPricingRates.id, id))
      .returning();
    return updated;
  }

  async deletePlanPricingRate(id: string): Promise<void> {
    await db.delete(planPricingRates).where(eq(planPricingRates.id, id));
  }

  async deletePlanPricingRates(planId: string): Promise<void> {
    await db.delete(planPricingRates).where(eq(planPricingRates.planId, planId));
  }

  // Plan Discount methods
  async getAllPlanDiscounts(): Promise<PlanDiscount[]> {
    return await db.select().from(planDiscounts).orderBy(desc(planDiscounts.createdAt));
  }

  async getActivePlanDiscounts(): Promise<PlanDiscount[]> {
    const now = new Date();
    return await db
      .select()
      .from(planDiscounts)
      .where(and(
        eq(planDiscounts.isActive, true),
        sql`(${planDiscounts.validFrom} IS NULL OR ${planDiscounts.validFrom} <= ${now})`,
        sql`(${planDiscounts.validUntil} IS NULL OR ${planDiscounts.validUntil} >= ${now})`
      ));
  }

  async getPlanDiscounts(planId: string): Promise<PlanDiscount[]> {
    return await db
      .select()
      .from(planDiscounts)
      .where(eq(planDiscounts.planId, planId));
  }

  async createPlanDiscount(discount: InsertPlanDiscount): Promise<PlanDiscount> {
    const [newDiscount] = await db.insert(planDiscounts).values(discount).returning();
    return newDiscount;
  }

  async updatePlanDiscount(id: string, data: Partial<InsertPlanDiscount>): Promise<PlanDiscount> {
    const [updated] = await db
      .update(planDiscounts)
      .set(data)
      .where(eq(planDiscounts.id, id))
      .returning();
    return updated;
  }

  async deletePlanDiscount(id: string): Promise<void> {
    await db.delete(planDiscounts).where(eq(planDiscounts.id, id));
  }

  // Student Plan Subscription methods
  async getStudentPlanSubscription(userId: string): Promise<StudentPlanSubscription | undefined> {
    const [subscription] = await db
      .select()
      .from(studentPlanSubscriptions)
      .where(and(
        eq(studentPlanSubscriptions.userId, userId),
        eq(studentPlanSubscriptions.isActive, true)
      ));
    return subscription || undefined;
  }

  async getActiveStudentPlanSubscription(userId: string): Promise<(StudentPlanSubscription & { plan: StudentPlan }) | undefined> {
    const now = new Date();
    const [result] = await db
      .select({
        id: studentPlanSubscriptions.id,
        userId: studentPlanSubscriptions.userId,
        planId: studentPlanSubscriptions.planId,
        startDate: studentPlanSubscriptions.startDate,
        endDate: studentPlanSubscriptions.endDate,
        isActive: studentPlanSubscriptions.isActive,
        paymentReference: studentPlanSubscriptions.paymentReference,
        paymentStatus: studentPlanSubscriptions.paymentStatus,
        createdAt: studentPlanSubscriptions.createdAt,
        plan: studentPlans
      })
      .from(studentPlanSubscriptions)
      .innerJoin(studentPlans, eq(studentPlanSubscriptions.planId, studentPlans.id))
      .where(and(
        eq(studentPlanSubscriptions.userId, userId),
        eq(studentPlanSubscriptions.isActive, true),
        gt(studentPlanSubscriptions.endDate, now)
      ))
      .limit(1);
    
    if (!result) return undefined;
    
    return {
      id: result.id,
      userId: result.userId,
      planId: result.planId,
      startDate: result.startDate,
      endDate: result.endDate,
      isActive: result.isActive,
      paymentReference: result.paymentReference,
      paymentStatus: result.paymentStatus,
      createdAt: result.createdAt,
      plan: result.plan
    };
  }

  async createStudentPlanSubscription(subscription: InsertStudentPlanSubscription): Promise<StudentPlanSubscription> {
    // Deactivate any existing active subscriptions for this user
    await db
      .update(studentPlanSubscriptions)
      .set({ isActive: false })
      .where(and(
        eq(studentPlanSubscriptions.userId, subscription.userId),
        eq(studentPlanSubscriptions.isActive, true)
      ));
    
    const [newSubscription] = await db.insert(studentPlanSubscriptions).values(subscription).returning();
    return newSubscription;
  }

  async updateStudentPlanSubscription(id: string, data: Partial<InsertStudentPlanSubscription>): Promise<StudentPlanSubscription> {
    const [updated] = await db
      .update(studentPlanSubscriptions)
      .set(data)
      .where(eq(studentPlanSubscriptions.id, id))
      .returning();
    return updated;
  }

  async getAllStudentPlanSubscriptions(): Promise<StudentPlanSubscription[]> {
    return await db.select().from(studentPlanSubscriptions).orderBy(desc(studentPlanSubscriptions.createdAt));
  }

  // Project Price Override methods
  async getProjectPriceOverrides(projectId: string): Promise<ProjectPriceOverride[]> {
    return await db
      .select()
      .from(projectPriceOverrides)
      .where(eq(projectPriceOverrides.projectId, projectId));
  }

  async createProjectPriceOverride(override: InsertProjectPriceOverride): Promise<ProjectPriceOverride> {
    const [newOverride] = await db.insert(projectPriceOverrides).values(override).returning();
    return newOverride;
  }

  async deleteProjectPriceOverride(id: string): Promise<void> {
    await db.delete(projectPriceOverrides).where(eq(projectPriceOverrides.id, id));
  }

  // Pricing Config methods
  async getPricingConfig(): Promise<Record<string, number>> {
    const configs = await db.select().from(pricingConfig);
    const result: Record<string, number> = {};
    for (const c of configs) {
      result[c.configKey] = c.configValue;
    }
    return result;
  }

  async updatePricingConfig(key: string, value: number): Promise<PricingConfig> {
    const [updated] = await db
      .update(pricingConfig)
      .set({ configValue: value, updatedAt: new Date() })
      .where(eq(pricingConfig.configKey, key))
      .returning();
    
    if (!updated) {
      const [created] = await db.insert(pricingConfig).values({ configKey: key, configValue: value }).returning();
      return created;
    }
    return updated;
  }

  async getAllPricingConfigs(): Promise<PricingConfig[]> {
    return await db.select().from(pricingConfig);
  }

  // Word-based pricing calculation
  // Rules:
  // 1. If words ≤ min_word_threshold (700) OR pages ≤ min_page_threshold (2) → flat min_payment (100 AED)
  // 2. For Word docs above threshold: basePrice for ≤1000 words, then additionalRate per 100 words over 1000
  // 3. For PPT: minimum min_ppt_payment (100 AED), then slide-based pricing
  // 4. Excel/Misc: requires admin approval
  private calculateWordBasedPrice(
    documentType: string,
    numberOfWords: number,
    numberOfPages: number,
    numberOfSlides: number,
    rates: PlanPricingRate[],
    config: Record<string, number>,
    overrides: ProjectPriceOverride[] = []
  ): { documentType: string; quantity: number; rate: number | null; subtotal: number | null; requiresApproval: boolean; minApplied?: boolean } {
    const normalizedType = documentType.toLowerCase().replace(/[^a-z]/g, '');
    
    const rate = rates.find(r => {
      const rateType = r.documentType.toLowerCase().replace(/[^a-z]/g, '');
      return rateType === normalizedType || 
             (normalizedType === 'word' && rateType === 'word') ||
             (normalizedType === 'powerpoint' && rateType === 'ppt');
    });

    const override = overrides.find(o => {
      const oType = (o.documentType || '').toLowerCase().replace(/[^a-z]/g, '');
      return oType === normalizedType;
    });

    // Get config values with defaults
    const minWordThreshold = config['min_word_threshold'] || 700;
    const minPageThreshold = config['min_page_threshold'] || 2;
    const minPayment = config['min_payment'] || 100;
    const minPptPayment = config['min_ppt_payment'] || 100;
    const wordBaseThreshold = config['word_base_threshold'] || 1000;

    let quantity = 0;
    let rateValue: number | null = null;
    let subtotal: number | null = null;
    let needsApproval = false;
    let minApplied = false;

    // Handle override first
    if (override) {
      if (normalizedType === 'word') {
        quantity = numberOfWords;
      } else if (normalizedType === 'ppt' || normalizedType === 'powerpoint') {
        quantity = numberOfSlides;
      } else {
        quantity = 1;
      }
      rateValue = override.overrideAmount;
      subtotal = override.overrideAmount;
      return { documentType, quantity, rate: rateValue, subtotal, requiresApproval: false };
    }

    if (normalizedType === 'word') {
      quantity = numberOfWords;
      
      // Check if below minimum threshold
      // Apply minimum if: words <= threshold OR (pages provided AND pages <= threshold)
      const belowWordThreshold = numberOfWords <= minWordThreshold;
      const belowPageThreshold = numberOfPages > 0 && numberOfPages <= minPageThreshold;
      
      if (belowWordThreshold || belowPageThreshold) {
        subtotal = minPayment;
        rateValue = minPayment;
        minApplied = true;
      } else if (rate) {
        if (rate.requiresAdminApproval) {
          needsApproval = true;
        } else {
          const basePrice = rate.basePrice || 0;
          const additionalRate = rate.additionalRate || 0;
          
          if (numberOfWords <= wordBaseThreshold) {
            subtotal = basePrice;
            rateValue = basePrice;
          } else {
            // Calculate additional 100-word blocks over 1000
            const extraWords = numberOfWords - wordBaseThreshold;
            const extra100Blocks = Math.ceil(extraWords / 100);
            subtotal = basePrice + (extra100Blocks * additionalRate);
            rateValue = additionalRate; // Rate per 100 words
          }
        }
      } else {
        needsApproval = true;
      }
    } else if (normalizedType === 'ppt' || normalizedType === 'powerpoint') {
      quantity = numberOfSlides;
      
      if (rate) {
        if (rate.requiresAdminApproval) {
          needsApproval = true;
        } else {
          // PPT pricing: use slide-based pricing with minimum
          const slideRate = rate.ratePerUnit || 0;
          const calculatedPrice = numberOfSlides * slideRate;
          subtotal = Math.max(calculatedPrice, minPptPayment);
          rateValue = slideRate;
          minApplied = subtotal === minPptPayment && calculatedPrice < minPptPayment;
        }
      } else {
        // No rate defined, apply minimum
        subtotal = minPptPayment;
        rateValue = null;
        minApplied = true;
      }
    } else {
      // Excel, Miscellaneous - always require admin approval
      quantity = 1;
      needsApproval = true;
    }

    return {
      documentType,
      quantity,
      rate: rateValue,
      subtotal,
      requiresApproval: needsApproval,
      minApplied
    };
  }

  // Preview pricing for document types without creating a project
  async previewProjectPrice(planId: string, documentTypes: string | string[], numberOfWords: number, numberOfPages: number, numberOfSlides?: number): Promise<{
    total: number;
    breakdown: { documentType: string; quantity: number; rate: number | null; subtotal: number | null; requiresApproval: boolean; minApplied?: boolean }[];
    requiresAdminApproval: boolean;
  }> {
    const rates = await this.getPlanPricingRates(planId);
    const config = await this.getPricingConfig();
    
    // Parse document types (can be a JSON string array or a single string)
    let docTypes: string[] = [];
    if (typeof documentTypes === 'string') {
      try {
        docTypes = JSON.parse(documentTypes);
      } catch {
        docTypes = [documentTypes];
      }
    } else {
      docTypes = documentTypes;
    }
    
    let total = 0;
    let requiresAdminApproval = false;
    const breakdown: { documentType: string; quantity: number; rate: number | null; subtotal: number | null; requiresApproval: boolean; minApplied?: boolean }[] = [];

    for (const docType of docTypes) {
      const result = this.calculateWordBasedPrice(
        docType, 
        numberOfWords, 
        numberOfPages, 
        numberOfSlides || 0, 
        rates, 
        config
      );
      
      if (result.subtotal) {
        total += result.subtotal;
      }
      if (result.requiresApproval) {
        requiresAdminApproval = true;
      }
      
      breakdown.push(result);
    }
    
    return { total, breakdown, requiresAdminApproval };
  }

  // Pricing calculation for existing project
  async calculateProjectPrice(projectId: string, planId: string): Promise<{
    total: number;
    breakdown: { documentType: string; quantity: number; rate: number | null; subtotal: number | null; requiresApproval: boolean; minApplied?: boolean }[];
    requiresAdminApproval: boolean;
  }> {
    const project = await this.getProject(projectId);
    if (!project) {
      return { total: 0, breakdown: [], requiresAdminApproval: false };
    }

    const rates = await this.getPlanPricingRates(planId);
    const config = await this.getPricingConfig();
    const overrides = await this.getProjectPriceOverrides(projectId);
    
    let total = 0;
    let requiresAdminApproval = false;
    const breakdown: { documentType: string; quantity: number; rate: number | null; subtotal: number | null; requiresApproval: boolean; minApplied?: boolean }[] = [];

    // Parse document types from project
    let documentTypes: string[] = [];
    try {
      documentTypes = JSON.parse(project.documentType);
    } catch {
      documentTypes = [project.documentType];
    }

    for (const docType of documentTypes) {
      const result = this.calculateWordBasedPrice(
        docType, 
        project.numberOfWords || 0,
        project.numberOfPages || 0,
        project.numberOfSlides || 0,
        rates, 
        config,
        overrides
      );
      
      if (result.subtotal) {
        total += result.subtotal;
      }
      if (result.requiresApproval) {
        requiresAdminApproval = true;
      }
      
      breakdown.push(result);
    }

    return { total, breakdown, requiresAdminApproval };
  }

  // Wallet methods
  async getWallet(userId: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, userId));
    return wallet || undefined;
  }

  async getWalletById(walletId: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.id, walletId));
    return wallet || undefined;
  }

  async createWallet(wallet: InsertWallet): Promise<Wallet> {
    const [newWallet] = await db.insert(wallets).values(wallet).returning();
    return newWallet;
  }

  async updateWallet(walletId: string, data: Partial<InsertWallet>): Promise<Wallet> {
    const [wallet] = await db
      .update(wallets)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(wallets.id, walletId))
      .returning();
    return wallet;
  }

  async getAllWallets(): Promise<(Wallet & { user: User })[]> {
    const results = await db
      .select()
      .from(wallets)
      .innerJoin(users, eq(wallets.userId, users.id))
      .orderBy(desc(wallets.createdAt));
    
    return results.map(r => ({
      ...r.wallets,
      user: r.users
    }));
  }

  // Wallet transaction methods
  async getWalletTransactions(walletId: string, limit = 50, offset = 0): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.walletId, walletId))
      .orderBy(desc(walletTransactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction> {
    const [newTransaction] = await db.insert(walletTransactions).values(transaction).returning();
    return newTransaction;
  }

  // Helper to get or create wallet for a user
  private async getOrCreateWallet(userId: string): Promise<Wallet> {
    let wallet = await this.getWallet(userId);
    if (!wallet) {
      wallet = await this.createWallet({ userId, balance: 0, totalDeposited: 0, totalSpent: 0 });
    }
    return wallet;
  }

  // Wallet operations (atomic)
  async addFunds(userId: string, amount: number, description: string, createdBy?: string, reference?: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }> {
    const wallet = await this.getOrCreateWallet(userId);
    const newBalance = wallet.balance + amount;
    const newTotalDeposited = wallet.totalDeposited + amount;

    const updatedWallet = await this.updateWallet(wallet.id, {
      balance: newBalance,
      totalDeposited: newTotalDeposited
    });

    const transaction = await this.createWalletTransaction({
      walletId: wallet.id,
      type: 'deposit',
      amount: amount,
      balanceAfter: newBalance,
      description,
      createdBy,
      reference
    });

    return { wallet: updatedWallet, transaction };
  }

  async chargeWallet(userId: string, amount: number, projectId: string, description: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }> {
    const wallet = await this.getOrCreateWallet(userId);
    const newBalance = wallet.balance - amount;
    const newTotalSpent = wallet.totalSpent + amount;

    const updatedWallet = await this.updateWallet(wallet.id, {
      balance: newBalance,
      totalSpent: newTotalSpent
    });

    const transaction = await this.createWalletTransaction({
      walletId: wallet.id,
      type: 'charge',
      amount: -amount,
      balanceAfter: newBalance,
      projectId,
      description
    });

    return { wallet: updatedWallet, transaction };
  }

  async refundWallet(userId: string, amount: number, projectId: string, description: string, createdBy?: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }> {
    const wallet = await this.getOrCreateWallet(userId);
    const newBalance = wallet.balance + amount;
    const newTotalSpent = Math.max(0, wallet.totalSpent - amount);

    const updatedWallet = await this.updateWallet(wallet.id, {
      balance: newBalance,
      totalSpent: newTotalSpent
    });

    const transaction = await this.createWalletTransaction({
      walletId: wallet.id,
      type: 'refund',
      amount: amount,
      balanceAfter: newBalance,
      projectId,
      description,
      createdBy
    });

    return { wallet: updatedWallet, transaction };
  }

  async adjustBalance(userId: string, amount: number, description: string, createdBy: string): Promise<{ wallet: Wallet; transaction: WalletTransaction }> {
    const wallet = await this.getOrCreateWallet(userId);
    const newBalance = wallet.balance + amount;

    const updatedWallet = await this.updateWallet(wallet.id, {
      balance: newBalance,
      totalDeposited: amount > 0 ? wallet.totalDeposited + amount : wallet.totalDeposited,
      totalSpent: amount < 0 ? wallet.totalSpent + Math.abs(amount) : wallet.totalSpent
    });

    const transaction = await this.createWalletTransaction({
      walletId: wallet.id,
      type: 'admin_adjust',
      amount: amount,
      balanceAfter: newBalance,
      description,
      createdBy
    });

    return { wallet: updatedWallet, transaction };
  }

  // Wallet analytics
  async getWalletStats(): Promise<{ totalDeposits: number; totalCharges: number; totalRefunds: number; totalBalance: number; walletCount: number }> {
    const allWallets = await db.select().from(wallets);
    
    let totalDeposits = 0;
    let totalBalance = 0;
    let totalSpent = 0;
    
    for (const wallet of allWallets) {
      totalDeposits += wallet.totalDeposited;
      totalBalance += wallet.balance;
      totalSpent += wallet.totalSpent;
    }

    // Calculate refunds from transactions
    const refundTx = await db
      .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
      .from(walletTransactions)
      .where(eq(walletTransactions.type, 'refund'));
    
    const totalRefunds = Number(refundTx[0]?.total) || 0;

    return {
      totalDeposits,
      totalCharges: totalSpent,
      totalRefunds,
      totalBalance,
      walletCount: allWallets.length
    };
  }
}

export const storage = new DatabaseStorage();

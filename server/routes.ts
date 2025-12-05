import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { initializeEmailTransporter, sendOtpEmail, generateOtp } from "./email";
import { z } from "zod";
import { insertUserSchema, insertOtpCodeSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure uploads directory
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage: multerStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [".pdf", ".doc", ".docx", ".txt", ".ppt", ".pptx", ".xls", ".xlsx", ".png", ".jpg", ".jpeg"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

// Initialize email on startup
initializeEmailTransporter();

// Super admin email
const SUPER_ADMIN_EMAIL = "kaushlendra.k12@fms.edu";

// Middleware to check if user is admin
async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  const user = await storage.getUser(req.session.userId);
  if (!user || (user.role !== "admin" && user.role !== "superadmin")) {
    return res.status(403).json({ error: "Access denied. Admin privileges required." });
  }
  
  next();
}

// Middleware to check if user is super admin
async function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  const user = await storage.getUser(req.session.userId);
  if (!user || user.role !== "superadmin") {
    return res.status(403).json({ error: "Access denied. Super admin privileges required." });
  }
  
  next();
}

// Middleware to check if user is an approved tutor
async function requireApprovedTutor(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  const user = await storage.getUser(req.session.userId);
  if (!user || user.role !== "tutor") {
    return res.status(403).json({ error: "Access denied. Tutor privileges required." });
  }
  
  // Check tutorStatus for the 5-tier status system
  // Only "approved" tutors can access tutor features
  if (user.tutorStatus !== "approved") {
    if (user.tutorStatus === "pending") {
      return res.status(403).json({ error: "Your tutor account is pending approval. Please wait for admin verification." });
    } else if (user.tutorStatus === "rejected") {
      return res.status(403).json({ error: "Your tutor application has been rejected." });
    } else if (user.tutorStatus === "blocked") {
      return res.status(403).json({ error: "Your tutor account has been blocked." });
    } else if (user.tutorStatus === "deleted") {
      return res.status(403).json({ error: "Your tutor account has been deleted." });
    }
    return res.status(403).json({ error: "Access denied. Approved tutor privileges required." });
  }
  
  next();
}

// Middleware to check if user is a student
async function requireStudent(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  const user = await storage.getUser(req.session.userId);
  if (!user || user.role !== "student") {
    return res.status(403).json({ error: "Access denied. Student privileges required." });
  }
  
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Authentication routes
  
  // Send OTP to email
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);

      // Generate 6-digit OTP
      const otp = generateOtp();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Store OTP in database
      await storage.createOtpCode({
        email,
        code: otp,
        expiresAt,
        used: 0,
      });

      // Send email
      const emailSent = await sendOtpEmail(email, otp);

      if (!emailSent) {
        return res.status(500).json({ error: "Failed to send email. Please check your email configuration." });
      }

      res.json({ success: true, message: "OTP sent to your email" });
    } catch (error) {
      console.error("Error in send-otp:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid email address" });
      }
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to send OTP" });
    }
  });

  // Verify OTP and login
  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { email, code } = z.object({ 
        email: z.string().email(),
        code: z.string().length(6)
      }).parse(req.body);

      // Check if OTP is valid
      const otpRecord = await storage.getValidOtpCode(email, code);

      if (!otpRecord) {
        return res.status(400).json({ error: "Invalid or expired OTP code" });
      }

      // Mark OTP as used
      await storage.markOtpAsUsed(otpRecord.id);

      // Get or create user
      let user = await storage.getUserByEmail(email);
      let isNewUser = false;
      
      if (!user) {
        // Check if this is the super admin email
        const role = email === SUPER_ADMIN_EMAIL ? "superadmin" : "student";
        user = await storage.createUser({ email, role });
        isNewUser = true;
      } else if (email === SUPER_ADMIN_EMAIL && user.role !== "superadmin") {
        // Ensure super admin always has superadmin role
        user = await storage.setUserRole(user.id, "superadmin");
      }

      // Check if user needs to complete registration (no name or phone)
      // For tutors, also check if they have filled out tutor details
      const needsRegistration = !user.name || !user.phone;
      const needsRoleSelection = isNewUser; // New users need to choose student or tutor
      const isAdmin = user.role === "admin" || user.role === "superadmin";
      const isTutor = user.role === "tutor";
      const tutorApproved = user.tutorApproved || false;

      // Set session
      req.session.userId = user.id;

      res.json({ 
        success: true, 
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          phone: user.phone, 
          role: user.role,
          tutorApproved: user.tutorApproved,
          tutorSkills: user.tutorSkills,
          tutorBio: user.tutorBio
        },
        needsRegistration,
        needsRoleSelection,
        isAdmin,
        isTutor,
        tutorApproved
      });
    } catch (error) {
      console.error("Error in verify-otp:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data" });
      }
      res.status(500).json({ error: "Failed to verify OTP" });
    }
  });

  // Complete registration (add name, phone, and optionally role selection)
  app.post("/api/auth/complete-registration", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { name, phone, role, tutorSkills, tutorBio } = z.object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        phone: z.string().min(10, "Please enter a valid phone number with country code"),
        role: z.enum(["student", "tutor"]).optional(),
        tutorSkills: z.string().optional(),
        tutorBio: z.string().optional(),
      }).parse(req.body);

      // Get existing user to check their current role
      const existingUser = await storage.getUser(req.session.userId);
      if (!existingUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Only allow role change if user is currently a student (new users)
      // Admins and superadmins cannot change their role through this endpoint
      const updateData: any = { name, phone };
      
      if (role && (existingUser.role === "student" || existingUser.role === "user")) {
        updateData.role = role;
        
        // If becoming a tutor, set tutorApproved to false (needs admin approval)
        if (role === "tutor") {
          updateData.tutorApproved = false;
          if (tutorSkills) updateData.tutorSkills = tutorSkills;
          if (tutorBio) updateData.tutorBio = tutorBio;
        }
      }

      const user = await storage.updateUser(req.session.userId, updateData);

      const isAdmin = user.role === "admin" || user.role === "superadmin";
      const isTutor = user.role === "tutor";

      res.json({ 
        success: true, 
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          phone: user.phone,
          role: user.role,
          tutorApproved: user.tutorApproved,
          tutorSkills: user.tutorSkills,
          tutorBio: user.tutorBio
        },
        isAdmin,
        isTutor,
        tutorApproved: user.tutorApproved
      });
    } catch (error) {
      console.error("Error in complete-registration:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      // Show detailed error message for debugging
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      res.status(500).json({ error: `Registration failed: ${errorMessage}` });
    }
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const needsRegistration = !user.name || !user.phone;
    const isAdmin = user.role === "admin" || user.role === "superadmin";
    const isTutor = user.role === "tutor";
    const tutorApproved = user.tutorApproved || false;

    res.json({ 
      user: { 
        id: user.id, 
        email: user.email, 
        name: user.name, 
        phone: user.phone, 
        role: user.role,
        tutorApproved: user.tutorApproved,
        tutorSkills: user.tutorSkills,
        tutorBio: user.tutorBio
      },
      needsRegistration,
      isAdmin,
      isTutor,
      tutorApproved
    });
  });

  // Update user profile
  app.patch("/api/user/profile", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const profileSchema = z.object({
        name: z.string().min(1).max(100).optional(),
        phone: z.string().max(20).optional(),
        tutorSkills: z.string().max(500).optional(),
        tutorBio: z.string().max(1000).optional()
      });

      const validatedData = profileSchema.parse(req.body);
      
      const updatedUser = await storage.updateUser(req.session.userId, {
        name: validatedData.name,
        phone: validatedData.phone,
        tutorSkills: validatedData.tutorSkills,
        tutorBio: validatedData.tutorBio
      });

      res.json({ 
        user: { 
          id: updatedUser.id, 
          email: updatedUser.email, 
          name: updatedUser.name, 
          phone: updatedUser.phone, 
          role: updatedUser.role,
          tutorApproved: updatedUser.tutorApproved,
          tutorSkills: updatedUser.tutorSkills,
          tutorBio: updatedUser.tutorBio
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      console.error("Error updating profile:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Logout
  app.post("/api/auth/logout", async (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  // Resume routes (protected)
  
  // Create resume
  app.post("/api/resumes", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const { title, templateId, data } = z.object({
        title: z.string(),
        templateId: z.string(),
        data: z.string(), // JSON stringified
      }).parse(req.body);

      const resume = await storage.createResume({
        userId: req.session.userId,
        title,
        templateId,
        data,
      });

      res.json({ resume });
    } catch (error) {
      console.error("Error creating resume:", error);
      res.status(500).json({ error: "Failed to create resume" });
    }
  });

  // Get all resumes for current user
  app.get("/api/resumes", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const resumes = await storage.getResumesByUserId(req.session.userId);
      res.json({ resumes });
    } catch (error) {
      console.error("Error fetching resumes:", error);
      res.status(500).json({ error: "Failed to fetch resumes" });
    }
  });

  // Get single resume
  app.get("/api/resumes/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const resume = await storage.getResume(req.params.id);
      
      if (!resume) {
        return res.status(404).json({ error: "Resume not found" });
      }

      if (resume.userId !== req.session.userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json({ resume });
    } catch (error) {
      console.error("Error fetching resume:", error);
      res.status(500).json({ error: "Failed to fetch resume" });
    }
  });

  // Update resume
  app.patch("/api/resumes/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const existing = await storage.getResume(req.params.id);
      
      if (!existing) {
        return res.status(404).json({ error: "Resume not found" });
      }

      if (existing.userId !== req.session.userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const { title, templateId, data } = z.object({
        title: z.string().optional(),
        templateId: z.string().optional(),
        data: z.string().optional(),
      }).parse(req.body);

      const updated = await storage.updateResume(req.params.id, {
        ...(title && { title }),
        ...(templateId && { templateId }),
        ...(data && { data }),
      });

      res.json({ resume: updated });
    } catch (error) {
      console.error("Error updating resume:", error);
      res.status(500).json({ error: "Failed to update resume" });
    }
  });

  // Delete resume
  app.delete("/api/resumes/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const existing = await storage.getResume(req.params.id);
      
      if (!existing) {
        return res.status(404).json({ error: "Resume not found" });
      }

      if (existing.userId !== req.session.userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteResume(req.params.id);

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting resume:", error);
      res.status(500).json({ error: "Failed to delete resume" });
    }
  });

  // ============= ADMIN ROUTES =============

  // Get admin dashboard stats
  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    try {
      const [userCount, resumeCount, downloadCount, todayUsers] = await Promise.all([
        storage.getUserCount(),
        storage.getResumeCount(),
        storage.getDownloadCount(),
        storage.getTodayUsersCount(),
      ]);

      res.json({
        totalUsers: userCount,
        totalResumes: resumeCount,
        totalDownloads: downloadCount,
        newUsersToday: todayUsers,
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Get all users (admin)
  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json({ users: users.map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        phone: u.phone,
        role: u.role,
        createdAt: u.createdAt,
      }))});
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Delete user (super admin only)
  app.delete("/api/admin/users/:id", requireSuperAdmin, async (req, res) => {
    try {
      const userToDelete = await storage.getUser(req.params.id);
      
      if (!userToDelete) {
        return res.status(404).json({ error: "User not found" });
      }

      // Cannot delete super admin
      if (userToDelete.role === "superadmin") {
        return res.status(403).json({ error: "Cannot delete super admin" });
      }

      await storage.deleteUser(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // Promote user to admin (super admin only)
  app.post("/api/admin/users/:id/promote", requireSuperAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (user.role === "superadmin") {
        return res.status(400).json({ error: "Cannot modify super admin role" });
      }

      const updatedUser = await storage.setUserRole(req.params.id, "admin");
      res.json({ 
        success: true, 
        user: { id: updatedUser.id, email: updatedUser.email, role: updatedUser.role }
      });
    } catch (error) {
      console.error("Error promoting user:", error);
      res.status(500).json({ error: "Failed to promote user" });
    }
  });

  // Demote admin to user (super admin only)
  app.post("/api/admin/users/:id/demote", requireSuperAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (user.role === "superadmin") {
        return res.status(400).json({ error: "Cannot modify super admin role" });
      }

      const updatedUser = await storage.setUserRole(req.params.id, "user");
      res.json({ 
        success: true, 
        user: { id: updatedUser.id, email: updatedUser.email, role: updatedUser.role }
      });
    } catch (error) {
      console.error("Error demoting user:", error);
      res.status(500).json({ error: "Failed to demote user" });
    }
  });

  // Get all resumes (admin)
  app.get("/api/admin/resumes", requireAdmin, async (req, res) => {
    try {
      const resumes = await storage.getAllResumes();
      const users = await storage.getAllUsers();
      const userMap = new Map(users.map(u => [u.id, u]));
      
      res.json({ 
        resumes: resumes.map(r => ({
          ...r,
          userEmail: userMap.get(r.userId)?.email,
          userName: userMap.get(r.userId)?.name,
        }))
      });
    } catch (error) {
      console.error("Error fetching resumes:", error);
      res.status(500).json({ error: "Failed to fetch resumes" });
    }
  });

  // ============= SUBSCRIPTION PLAN ROUTES (Admin) =============

  // Get all subscription plans (admin)
  app.get("/api/admin/plans", requireAdmin, async (req, res) => {
    try {
      const plans = await storage.getAllPlans();
      res.json({ plans });
    } catch (error) {
      console.error("Error fetching plans:", error);
      res.status(500).json({ error: "Failed to fetch plans" });
    }
  });

  // Create subscription plan (super admin)
  app.post("/api/admin/plans", requireSuperAdmin, async (req, res) => {
    try {
      const planData = z.object({
        name: z.string().min(1),
        price: z.number().min(0),
        downloadLimit: z.number().min(1),
        validityDays: z.number().min(0),
        hasWatermark: z.boolean(),
        watermarkText: z.string().optional(),
        allowWordExport: z.boolean(),
        isActive: z.boolean().optional(),
        isDefault: z.boolean().optional(),
        sortOrder: z.number().optional(),
      }).parse(req.body);

      // If this plan is set as default, unset other defaults
      if (planData.isDefault) {
        const allPlans = await storage.getAllPlans();
        for (const p of allPlans) {
          if (p.isDefault) {
            await storage.updatePlan(p.id, { isDefault: false });
          }
        }
      }

      const plan = await storage.createPlan(planData);
      res.json({ plan });
    } catch (error) {
      console.error("Error creating plan:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create plan" });
    }
  });

  // Update subscription plan (super admin)
  app.patch("/api/admin/plans/:id", requireSuperAdmin, async (req, res) => {
    try {
      const planData = z.object({
        name: z.string().min(1).optional(),
        price: z.number().min(0).optional(),
        downloadLimit: z.number().min(1).optional(),
        validityDays: z.number().min(0).optional(),
        hasWatermark: z.boolean().optional(),
        watermarkText: z.string().optional(),
        allowWordExport: z.boolean().optional(),
        isActive: z.boolean().optional(),
        isDefault: z.boolean().optional(),
        sortOrder: z.number().optional(),
      }).parse(req.body);

      // If setting as default, unset other defaults
      if (planData.isDefault) {
        const allPlans = await storage.getAllPlans();
        for (const p of allPlans) {
          if (p.isDefault && p.id !== req.params.id) {
            await storage.updatePlan(p.id, { isDefault: false });
          }
        }
      }

      const plan = await storage.updatePlan(req.params.id, planData);
      res.json({ plan });
    } catch (error) {
      console.error("Error updating plan:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update plan" });
    }
  });

  // Delete subscription plan (super admin)
  app.delete("/api/admin/plans/:id", requireSuperAdmin, async (req, res) => {
    try {
      await storage.deletePlan(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting plan:", error);
      res.status(500).json({ error: "Failed to delete plan" });
    }
  });

  // Get all user subscriptions (admin)
  app.get("/api/admin/subscriptions", requireAdmin, async (req, res) => {
    try {
      const subscriptions = await storage.getAllUserSubscriptions();
      const users = await storage.getAllUsers();
      const plans = await storage.getAllPlans();
      
      const userMap = new Map(users.map(u => [u.id, u]));
      const planMap = new Map(plans.map(p => [p.id, p]));
      
      res.json({ 
        subscriptions: subscriptions.map(s => ({
          ...s,
          userEmail: userMap.get(s.userId)?.email,
          userName: userMap.get(s.userId)?.name,
          planName: planMap.get(s.planId)?.name,
          planPrice: planMap.get(s.planId)?.price,
        }))
      });
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      res.status(500).json({ error: "Failed to fetch subscriptions" });
    }
  });

  // Manually activate subscription for user (super admin)
  app.post("/api/admin/subscriptions/activate", requireSuperAdmin, async (req, res) => {
    try {
      const { userId, planId, paymentReference } = z.object({
        userId: z.string(),
        planId: z.string(),
        paymentReference: z.string().optional(),
      }).parse(req.body);

      const plan = await storage.getPlan(planId);
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }

      const endDate = plan.validityDays > 0 
        ? new Date(Date.now() + plan.validityDays * 24 * 60 * 60 * 1000)
        : null;

      const subscription = await storage.createUserSubscription({
        userId,
        planId,
        downloadsRemaining: plan.downloadLimit,
        startDate: new Date(),
        endDate,
        isActive: true,
        paymentReference,
      });

      res.json({ subscription });
    } catch (error) {
      console.error("Error activating subscription:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to activate subscription" });
    }
  });

  // Deactivate user subscription (super admin)
  app.post("/api/admin/subscriptions/:id/deactivate", requireSuperAdmin, async (req, res) => {
    try {
      await storage.deactivateUserSubscription(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deactivating subscription:", error);
      res.status(500).json({ error: "Failed to deactivate subscription" });
    }
  });

  // ============= USER SUBSCRIPTION ROUTES =============

  // Get available plans (public for display)
  app.get("/api/plans", async (req, res) => {
    try {
      const plans = await storage.getActivePlans();
      res.json({ plans: plans.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        downloadLimit: p.downloadLimit,
        validityDays: p.validityDays,
        hasWatermark: p.hasWatermark,
        allowWordExport: p.allowWordExport,
        sortOrder: p.sortOrder,
      }))});
    } catch (error) {
      console.error("Error fetching plans:", error);
      res.status(500).json({ error: "Failed to fetch plans" });
    }
  });

  // Get available student plans (public for display)
  app.get("/api/student-plans", async (req, res) => {
    try {
      const plans = await storage.getActiveStudentPlans();
      res.json({ plans: plans.map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        basePrice: p.basePrice,
        currency: p.currency,
        validityDays: p.validityDays,
        isActive: p.isActive,
      }))});
    } catch (error) {
      console.error("Error fetching student plans:", error);
      res.status(500).json({ error: "Failed to fetch student plans" });
    }
  });

  // Get student plans with pricing rates (public for homepage display)
  app.get("/api/student-plans/with-rates", async (req, res) => {
    try {
      const plans = await storage.getActiveStudentPlans();
      const plansWithRates = await Promise.all(
        plans.map(async (plan) => {
          const rates = await storage.getPlanPricingRates(plan.id);
          return {
            id: plan.id,
            name: plan.name,
            description: plan.description,
            basePrice: plan.basePrice,
            currency: plan.currency,
            validityDays: plan.validityDays,
            sortOrder: plan.sortOrder,
            rates: rates.map(r => ({
              documentType: r.documentType,
              ratePerUnit: r.ratePerUnit,
              basePrice: r.basePrice,
              additionalRate: r.additionalRate,
              minPayment: r.minPayment,
              requiresAdminApproval: r.requiresAdminApproval,
            })),
          };
        })
      );
      res.json({ plans: plansWithRates });
    } catch (error) {
      console.error("Error fetching student plans with rates:", error);
      res.status(500).json({ error: "Failed to fetch student plans" });
    }
  });

  // Get current user's subscription status
  app.get("/api/subscription", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const subWithPlan = await storage.getUserSubscriptionWithPlan(req.session.userId);
      
      if (!subWithPlan) {
        // Return default plan info for new users
        const defaultPlan = await storage.getDefaultPlan();
        return res.json({ 
          hasSubscription: false,
          defaultPlan: defaultPlan ? {
            id: defaultPlan.id,
            name: defaultPlan.name,
            downloadLimit: defaultPlan.downloadLimit,
            hasWatermark: defaultPlan.hasWatermark,
            allowWordExport: defaultPlan.allowWordExport,
          } : null
        });
      }

      const { subscription, plan } = subWithPlan;
      
      // Check if subscription has expired
      if (subscription.endDate && new Date(subscription.endDate) < new Date()) {
        await storage.deactivateUserSubscription(subscription.id);
        const defaultPlan = await storage.getDefaultPlan();
        return res.json({ 
          hasSubscription: false,
          expired: true,
          defaultPlan: defaultPlan ? {
            id: defaultPlan.id,
            name: defaultPlan.name,
            downloadLimit: defaultPlan.downloadLimit,
            hasWatermark: defaultPlan.hasWatermark,
            allowWordExport: defaultPlan.allowWordExport,
          } : null
        });
      }

      res.json({
        hasSubscription: true,
        subscription: {
          id: subscription.id,
          planName: plan.name,
          planPrice: plan.price,
          downloadsRemaining: subscription.downloadsRemaining,
          downloadsUsed: subscription.downloadsUsed,
          downloadLimit: plan.downloadLimit,
          hasWatermark: plan.hasWatermark,
          allowWordExport: plan.allowWordExport,
          startDate: subscription.startDate,
          endDate: subscription.endDate,
        }
      });
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ error: "Failed to fetch subscription" });
    }
  });

  // Check if user can download (and get watermark info)
  app.get("/api/subscription/can-download", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const format = (req.query.format as string) || "pdf";
      let subWithPlan = await storage.getUserSubscriptionWithPlan(req.session.userId);
      
      // If no subscription, auto-assign default plan
      if (!subWithPlan) {
        const defaultPlan = await storage.getDefaultPlan();
        if (defaultPlan) {
          const endDate = defaultPlan.validityDays > 0 
            ? new Date(Date.now() + defaultPlan.validityDays * 24 * 60 * 60 * 1000)
            : null;
          
          await storage.createUserSubscription({
            userId: req.session.userId,
            planId: defaultPlan.id,
            downloadsRemaining: defaultPlan.downloadLimit,
            startDate: new Date(),
            endDate,
            isActive: true,
          });
          
          subWithPlan = await storage.getUserSubscriptionWithPlan(req.session.userId);
        }
      }

      if (!subWithPlan) {
        return res.json({ canDownload: false, reason: "No subscription available" });
      }

      const { subscription, plan } = subWithPlan;

      // Check if subscription expired
      if (subscription.endDate && new Date(subscription.endDate) < new Date()) {
        return res.json({ canDownload: false, reason: "Subscription expired", expired: true });
      }

      // Check download limit
      if (subscription.downloadsRemaining <= 0) {
        return res.json({ canDownload: false, reason: "No downloads remaining", noCredits: true });
      }

      // Check Word export permission
      if (format === "docx" && !plan.allowWordExport) {
        return res.json({ canDownload: false, reason: "Word export not available in your plan", upgradeNeeded: true });
      }

      res.json({
        canDownload: true,
        hasWatermark: plan.hasWatermark,
        watermarkText: plan.watermarkText,
        downloadsRemaining: subscription.downloadsRemaining,
        subscriptionId: subscription.id,
      });
    } catch (error) {
      console.error("Error checking download permission:", error);
      res.status(500).json({ error: "Failed to check download permission" });
    }
  });

  // Record a download (detailed)
  app.post("/api/subscription/record-download", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const { resumeId, format, subscriptionId, hadWatermark } = z.object({
        resumeId: z.string(),
        format: z.string(),
        subscriptionId: z.string(),
        hadWatermark: z.boolean(),
      }).parse(req.body);

      // Record the download
      await storage.recordDownload({
        userId: req.session.userId,
        resumeId,
        subscriptionId,
        format,
        hadWatermark,
      });

      // Decrement downloads remaining
      await storage.decrementDownloadsRemaining(subscriptionId);

      res.json({ success: true });
    } catch (error) {
      console.error("Error recording download:", error);
      res.status(500).json({ error: "Failed to record download" });
    }
  });

  // Simple download tracking (auto-detects subscription)
  app.post("/api/subscription/download", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const { format } = z.object({
        format: z.enum(["pdf", "docx"]),
      }).parse(req.body);

      const userId = req.session.userId;

      // Check for active subscription
      let subWithPlan = await storage.getUserActiveSubscription(userId);

      // Auto-assign default plan if no subscription
      if (!subWithPlan) {
        const defaultPlan = await storage.getDefaultPlan();
        if (!defaultPlan) {
          return res.status(400).json({ error: "No default plan available" });
        }

        // Check again in case of concurrent requests (double-check locking)
        subWithPlan = await storage.getUserActiveSubscription(userId);
        if (!subWithPlan) {
          // Create subscription with default plan
          const newSub = await storage.createUserSubscription({
            userId,
            planId: defaultPlan.id,
            startDate: new Date(),
            endDate: null,
            downloadsRemaining: defaultPlan.downloadLimit,
            downloadsUsed: 0,
            isActive: true,
          });
          subWithPlan = { subscription: newSub, plan: defaultPlan };
        }
      }

      const { subscription, plan } = subWithPlan;

      // Validate download permission
      if (subscription.endDate && new Date(subscription.endDate) < new Date()) {
        return res.status(403).json({ error: "Subscription expired" });
      }

      if (subscription.downloadsRemaining <= 0) {
        return res.status(403).json({ error: "No downloads remaining" });
      }

      if (format === "docx" && !plan.allowWordExport) {
        return res.status(403).json({ error: "Word export not available in your plan" });
      }

      // Record download and decrement
      await storage.recordDownload({
        userId,
        resumeId: "direct-export",
        subscriptionId: subscription.id,
        format,
        hadWatermark: plan.hasWatermark,
      });

      await storage.decrementDownloadsRemaining(subscription.id);

      // Fetch updated subscription to return accurate remaining count
      const updatedSub = await storage.getUserActiveSubscription(userId);
      const newRemaining = updatedSub?.subscription.downloadsRemaining ?? 0;

      res.json({ 
        success: true, 
        downloadsRemaining: newRemaining,
        hasWatermark: plan.hasWatermark
      });
    } catch (error) {
      console.error("Error recording download:", error);
      res.status(500).json({ error: "Failed to record download" });
    }
  });

  // ============= PROJECT ROUTES =============

  // Create a new project (authenticated users)
  app.post("/api/projects", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const projectData = z.object({
        title: z.string().min(1, "Title is required").max(200, "Title too long"),
        subject: z.string().min(1, "Subject is required"),
        documentType: z.string().min(1, "Document type is required"),
        numberOfPages: z.number().int().min(0, "Pages cannot be negative").default(0),
        numberOfWords: z.number().int().min(0, "Words cannot be negative").default(0),
        numberOfSlides: z.number().int().min(0, "Slides cannot be negative").optional(),
        englishLevel: z.enum(["Basic", "Intermediate", "Advanced", "Native"]).default("Basic"),
        referencingStyle: z.enum(["APA", "MLA", "Harvard", "Chicago", "IEEE", "Vancouver", "Oxford", "Other"]).default("APA"),
        deadline: z.string().refine((date) => new Date(date) >= new Date(new Date().toDateString()), {
          message: "Deadline cannot be in the past",
        }),
        description: z.string().max(5000, "Description too long").optional(),
      }).parse(req.body);

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Generate assignment ID: prefix_username_date_number
      const userName = user.name?.split(' ')[0] || user.email.split('@')[0];
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const projectNumber = await storage.getNextAssignmentNumber(req.session.userId);
      const assignmentId = `Gen_${userName}_${dateStr}_${String(projectNumber).padStart(6, '0')}`;

      let project = await storage.createProject({
        assignmentId,
        userId: req.session.userId,
        title: projectData.title,
        subject: projectData.subject,
        documentType: projectData.documentType,
        numberOfPages: projectData.numberOfPages,
        numberOfWords: projectData.numberOfWords,
        numberOfSlides: projectData.numberOfSlides || 0,
        englishLevel: projectData.englishLevel,
        referencingStyle: projectData.referencingStyle,
        deadline: new Date(projectData.deadline),
        description: projectData.description || null,
      });

      // Calculate pricing based on student's active plan subscription
      const studentPlanSub = await storage.getActiveStudentPlanSubscription(req.session.userId);
      let walletCharged = false;
      let insufficientFunds = false;
      
      if (studentPlanSub) {
        const pricing = await storage.calculateProjectPrice(project.id, studentPlanSub.planId);
        
        // Apply any active discounts for this plan
        let discountAmount = 0;
        if (pricing.total > 0) {
          const activeDiscounts = await storage.getActivePlanDiscounts();
          const planDiscount = activeDiscounts.find(d => d.planId === studentPlanSub.planId);
          if (planDiscount) {
            if (planDiscount.discountType === 'percentage') {
              discountAmount = Math.round(pricing.total * (planDiscount.discountValue / 100));
            } else {
              discountAmount = planDiscount.discountValue;
            }
          }
        }

        const finalAmount = Math.max(0, pricing.total - discountAmount);
        const quoteStatus = pricing.requiresAdminApproval ? 'pending_admin' : 'auto';

        // Update project with pricing info
        project = await storage.updateProject(project.id, {
          quotedAmount: finalAmount,
          quoteStatus,
          studentPlanId: studentPlanSub.planId,
          discountApplied: discountAmount,
        });

        // Auto-charge wallet for auto-priced projects
        if (quoteStatus === 'auto' && finalAmount > 0) {
          const wallet = await storage.getWallet(req.session.userId);
          
          if (wallet && wallet.balance >= finalAmount) {
            // Charge the wallet
            await storage.chargeWallet(
              req.session.userId,
              finalAmount,
              project.id,
              `Project: ${project.title}`
            );
            walletCharged = true;
            
            // Update project: payment is paid AND auto-approve to broadcasted status
            // When student has sufficient funds, project skips admin approval
            project = await storage.updateProject(project.id, {
              status: 'broadcasted' // Auto-approve: skip admin approval, make available for tutors (also marks as paid)
            });
          } else {
            insufficientFunds = true;
            // Project stays as Un-Paid - requires wallet funds or admin review
          }
        }
      }

      res.json({ 
        project,
        walletCharged,
        insufficientFunds,
        autoApproved: walletCharged, // Project is auto-approved when wallet is charged
        message: insufficientFunds 
          ? "Project created but wallet has insufficient funds. Please add funds to proceed."
          : walletCharged 
            ? "Project posted and approved! Payment deducted from wallet. Tutors can now apply."
            : "Project created successfully."
      });
    } catch (error) {
      console.error("Error creating project:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  // Preview project pricing based on student's current plan (before submitting)
  app.post("/api/projects/preview-pricing", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const previewData = z.object({
        documentType: z.string().min(1, "Document type is required"), // Can be JSON array or single type
        numberOfWords: z.number().int().min(0).default(0),
        numberOfPages: z.number().int().min(0).default(0),
        numberOfSlides: z.number().int().min(0).optional(),
      }).parse(req.body);

      // Check if user has an active plan subscription
      const studentPlanSub = await storage.getActiveStudentPlanSubscription(req.session.userId);
      if (!studentPlanSub) {
        return res.json({
          hasPlan: false,
          message: "No active plan subscription. Subscribe to a plan to see pricing.",
          pricing: null,
        });
      }

      // Use the shared pricing calculation method (word-based, supports multi-doc)
      const pricing = await storage.previewProjectPrice(
        studentPlanSub.planId,
        previewData.documentType,
        previewData.numberOfWords,
        previewData.numberOfPages,
        previewData.numberOfSlides
      );

      if (pricing.requiresAdminApproval) {
        return res.json({
          hasPlan: true,
          planName: studentPlanSub.plan.name,
          pricing: {
            requiresAdminApproval: true,
            message: "One or more document types require admin approval for pricing.",
            ratePerUnit: null,
            total: null,
            breakdown: pricing.breakdown,
          },
        });
      }

      // Apply discounts using the same logic as project creation
      let discountAmount = 0;
      if (pricing.total > 0) {
        const activeDiscounts = await storage.getActivePlanDiscounts();
        const planDiscount = activeDiscounts.find(d => d.planId === studentPlanSub.planId);
        if (planDiscount) {
          if (planDiscount.discountType === 'percentage') {
            discountAmount = Math.round(pricing.total * (planDiscount.discountValue / 100));
          } else {
            discountAmount = planDiscount.discountValue;
          }
        }
      }

      const finalAmount = Math.max(0, pricing.total - discountAmount);

      res.json({
        hasPlan: true,
        planName: studentPlanSub.plan.name,
        pricing: {
          requiresAdminApproval: false,
          breakdown: pricing.breakdown,
          subtotal: pricing.total,
          discountAmount,
          discountDescription: discountAmount > 0 ? `AED ${discountAmount} discount applied` : null,
          total: finalAmount,
        },
      });
    } catch (error) {
      console.error("Error previewing pricing:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to preview pricing" });
    }
  });

  // Get all projects for current user
  app.get("/api/projects", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const projects = await storage.getProjectsByUserId(req.session.userId);
      res.json({ projects });
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  // Get single project
  app.get("/api/projects/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const project = await storage.getProject(req.params.id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Allow access if user owns the project or is admin
      const user = await storage.getUser(req.session.userId);
      if (project.userId !== req.session.userId && user?.role !== "admin" && user?.role !== "superadmin") {
        return res.status(403).json({ error: "Access denied" });
      }

      // Get project files
      const files = await storage.getProjectFiles(project.id);

      res.json({ project, files });
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  // Update project (user can update their own, admins can update any)
  app.patch("/api/projects/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const project = await storage.getProject(req.params.id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const user = await storage.getUser(req.session.userId);
      const isAdmin = user?.role === "admin" || user?.role === "superadmin";

      // Check access
      if (project.userId !== req.session.userId && !isAdmin) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Users can only update basic fields, admins can update all fields
      const userUpdateSchema = z.object({
        title: z.string().optional(),
        subject: z.string().optional(),
        documentType: z.string().optional(),
        numberOfPages: z.number().optional(),
        englishLevel: z.string().optional(),
        referencingStyle: z.string().optional(),
        deadline: z.string().optional(),
        description: z.string().nullable().optional(),
      });

      const adminUpdateSchema = userUpdateSchema.extend({
        status: z.string().optional(),
        assignmentStatus: z.string().optional(),
        tutorPayment: z.number().optional(),
        sPayment: z.number().optional(),
        feedbackReview: z.string().nullable().optional(),
        additionalNotes: z.string().nullable().optional(),
        assignedTo: z.string().nullable().optional(),
        assignedCoAdmin: z.string().nullable().optional(),
      });

      const updateData = isAdmin 
        ? adminUpdateSchema.parse(req.body)
        : userUpdateSchema.parse(req.body);

      // Convert deadline string to Date if provided
      const updatePayload: any = { ...updateData };
      if (updateData.deadline) {
        updatePayload.deadline = new Date(updateData.deadline);
      }

      const updated = await storage.updateProject(req.params.id, updatePayload);

      res.json({ project: updated });
    } catch (error) {
      console.error("Error updating project:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  // Delete project (user can delete their own, admins can delete any)
  app.delete("/api/projects/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const project = await storage.getProject(req.params.id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const user = await storage.getUser(req.session.userId);
      const isAdmin = user?.role === "admin" || user?.role === "superadmin";

      if (project.userId !== req.session.userId && !isAdmin) {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteProject(req.params.id);

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  // Add file to project (with file upload)
  app.post("/api/projects/:id/files", upload.single("file"), async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const project = await storage.getProject(req.params.id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const user = await storage.getUser(req.session.userId);
      const isAdmin = user?.role === "admin" || user?.role === "superadmin";

      if (project.userId !== req.session.userId && !isAdmin) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Create file URL
      const fileUrl = `/uploads/${req.file.filename}`;

      const file = await storage.addProjectFile({
        projectId: project.id,
        fileName: req.file.originalname,
        fileUrl: fileUrl,
        fileType: "guideline",
        uploadedBy: req.session.userId,
      });

      res.json({ file });
    } catch (error) {
      console.error("Error adding file:", error);
      res.status(500).json({ error: "Failed to add file" });
    }
  });

  // Delete file from project
  app.delete("/api/projects/:projectId/files/:fileId", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const project = await storage.getProject(req.params.projectId);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const user = await storage.getUser(req.session.userId);
      const isAdmin = user?.role === "admin" || user?.role === "superadmin";

      if (project.userId !== req.session.userId && !isAdmin) {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteProjectFile(req.params.fileId);

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  // ============= ADMIN PROJECT ROUTES =============

  // Get all projects (admin)
  app.get("/api/admin/projects", requireAdmin, async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      const users = await storage.getAllUsers();
      const userMap = new Map(users.map(u => [u.id, u]));

      const projectsWithUsers = await Promise.all(projects.map(async (project) => {
        const files = await storage.getProjectFiles(project.id);
        return {
          ...project,
          userEmail: userMap.get(project.userId)?.email,
          userName: userMap.get(project.userId)?.name,
          assignedToName: project.assignedTo ? userMap.get(project.assignedTo)?.name : null,
          assignedCoAdminName: project.assignedCoAdmin ? userMap.get(project.assignedCoAdmin)?.name : null,
          files,
        };
      }));

      res.json({ projects: projectsWithUsers });
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  // Get project stats (admin)
  app.get("/api/admin/projects/stats", requireAdmin, async (req, res) => {
    try {
      const projectCount = await storage.getProjectCount();
      res.json({ totalProjects: projectCount });
    } catch (error) {
      console.error("Error fetching project stats:", error);
      res.status(500).json({ error: "Failed to fetch project stats" });
    }
  });

  // Update project (admin only) - for admin-specific fields
  app.patch("/api/admin/projects/:id", requireAdmin, async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const updateData = z.object({
        status: z.enum(["Un-Paid", "Paid", "In-Progress", "Completed", "Accepted", "Rejected", "Cancelled"]).optional(),
        assignmentStatus: z.enum(["Pending", "Approved", "Urgent", "Broadcasted", "In-Progress", "Completed", "Accepted", "Rejected", "Cancelled"]).optional(),
        assignedTo: z.string().max(100).nullable().optional(),
        assignedCoAdmin: z.string().uuid().nullable().optional(),
        tutorPayment: z.number().nullable().optional(),
        sPayment: z.number().nullable().optional(),
        feedbackReview: z.string().max(1000).nullable().optional(),
        additionalNotes: z.string().max(2000).nullable().optional(),
        quotedAmount: z.number().int().min(0).nullable().optional(),
        quoteStatus: z.enum(["auto", "manual", "pending_admin"]).optional(),
        discountApplied: z.number().int().min(0).nullable().optional(),
      }).strict().parse(req.body);

      const updatedProject = await storage.updateProject(req.params.id, updateData);

      res.json({ project: updatedProject });
    } catch (error) {
      console.error("Error updating project:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  // Get tutors list for assignment (admin) - returns approved tutors
  app.get("/api/admin/tutors", requireAdmin, async (req, res) => {
    try {
      const approvedTutors = await storage.getApprovedTutors();
      res.json({ tutors: approvedTutors.map(t => ({ 
        id: t.id, 
        name: t.name, 
        email: t.email,
        phone: t.phone,
        tutorSkills: t.tutorSkills,
        tutorBio: t.tutorBio,
        tutorStatus: t.tutorStatus,
        tutorStatusReason: t.tutorStatusReason,
        tutorStatusUpdatedAt: t.tutorStatusUpdatedAt,
        createdAt: t.createdAt
      }))});
    } catch (error) {
      console.error("Error fetching tutors:", error);
      res.status(500).json({ error: "Failed to fetch tutors" });
    }
  });

  // Get pending tutors (admin) - tutors awaiting approval
  app.get("/api/admin/tutors/pending", requireAdmin, async (req, res) => {
    try {
      const pendingTutors = await storage.getPendingTutors();
      res.json({ tutors: pendingTutors.map(t => ({ 
        id: t.id, 
        name: t.name, 
        email: t.email,
        phone: t.phone,
        tutorSkills: t.tutorSkills,
        tutorBio: t.tutorBio,
        tutorStatus: t.tutorStatus,
        createdAt: t.createdAt
      }))});
    } catch (error) {
      console.error("Error fetching pending tutors:", error);
      res.status(500).json({ error: "Failed to fetch pending tutors" });
    }
  });

  // Get rejected tutors (admin)
  app.get("/api/admin/tutors/rejected", requireAdmin, async (req, res) => {
    try {
      const rejectedTutors = await storage.getRejectedTutors();
      res.json({ tutors: rejectedTutors.map(t => ({ 
        id: t.id, 
        name: t.name, 
        email: t.email,
        phone: t.phone,
        tutorSkills: t.tutorSkills,
        tutorBio: t.tutorBio,
        tutorStatus: t.tutorStatus,
        tutorStatusReason: t.tutorStatusReason,
        tutorStatusUpdatedAt: t.tutorStatusUpdatedAt,
        createdAt: t.createdAt
      }))});
    } catch (error) {
      console.error("Error fetching rejected tutors:", error);
      res.status(500).json({ error: "Failed to fetch rejected tutors" });
    }
  });

  // Get blocked tutors (admin)
  app.get("/api/admin/tutors/blocked", requireAdmin, async (req, res) => {
    try {
      const blockedTutors = await storage.getBlockedTutors();
      res.json({ tutors: blockedTutors.map(t => ({ 
        id: t.id, 
        name: t.name, 
        email: t.email,
        phone: t.phone,
        tutorSkills: t.tutorSkills,
        tutorBio: t.tutorBio,
        tutorStatus: t.tutorStatus,
        tutorStatusReason: t.tutorStatusReason,
        tutorStatusUpdatedAt: t.tutorStatusUpdatedAt,
        createdAt: t.createdAt
      }))});
    } catch (error) {
      console.error("Error fetching blocked tutors:", error);
      res.status(500).json({ error: "Failed to fetch blocked tutors" });
    }
  });

  // Get deleted tutors (admin)
  app.get("/api/admin/tutors/deleted", requireAdmin, async (req, res) => {
    try {
      const deletedTutors = await storage.getDeletedTutors();
      res.json({ tutors: deletedTutors.map(t => ({ 
        id: t.id, 
        name: t.name, 
        email: t.email,
        phone: t.phone,
        tutorSkills: t.tutorSkills,
        tutorBio: t.tutorBio,
        tutorStatus: t.tutorStatus,
        tutorStatusReason: t.tutorStatusReason,
        tutorStatusUpdatedAt: t.tutorStatusUpdatedAt,
        createdAt: t.createdAt
      }))});
    } catch (error) {
      console.error("Error fetching deleted tutors:", error);
      res.status(500).json({ error: "Failed to fetch deleted tutors" });
    }
  });

  // Approve tutor (admin)
  app.post("/api/admin/tutors/:id/approve", requireAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.role !== "tutor") {
        return res.status(400).json({ error: "User is not a tutor" });
      }
      
      const approvedTutor = await storage.approveTutor(req.params.id);
      res.json({ 
        success: true, 
        tutor: { 
          id: approvedTutor.id, 
          name: approvedTutor.name, 
          email: approvedTutor.email,
          tutorApproved: approvedTutor.tutorApproved,
          tutorStatus: approvedTutor.tutorStatus
        }
      });
    } catch (error) {
      console.error("Error approving tutor:", error);
      res.status(500).json({ error: "Failed to approve tutor" });
    }
  });

  // Reject tutor (admin)
  app.post("/api/admin/tutors/:id/reject", requireAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.role !== "tutor") {
        return res.status(400).json({ error: "User is not a tutor" });
      }
      
      const { reason } = z.object({
        reason: z.string().optional()
      }).parse(req.body);
      
      const rejectedUser = await storage.rejectTutor(req.params.id, reason);
      res.json({ 
        success: true, 
        tutor: { 
          id: rejectedUser.id, 
          tutorStatus: rejectedUser.tutorStatus,
          tutorStatusReason: rejectedUser.tutorStatusReason
        }
      });
    } catch (error) {
      console.error("Error rejecting tutor:", error);
      res.status(500).json({ error: "Failed to reject tutor" });
    }
  });

  // Block tutor (admin)
  app.post("/api/admin/tutors/:id/block", requireAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.role !== "tutor") {
        return res.status(400).json({ error: "User is not a tutor" });
      }
      
      const { reason } = z.object({
        reason: z.string().optional()
      }).parse(req.body);
      
      const blockedTutor = await storage.blockTutor(req.params.id, reason);
      res.json({ 
        success: true, 
        tutor: { 
          id: blockedTutor.id, 
          tutorStatus: blockedTutor.tutorStatus,
          tutorStatusReason: blockedTutor.tutorStatusReason
        }
      });
    } catch (error) {
      console.error("Error blocking tutor:", error);
      res.status(500).json({ error: "Failed to block tutor" });
    }
  });

  // Unblock tutor (admin)
  app.post("/api/admin/tutors/:id/unblock", requireAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.role !== "tutor") {
        return res.status(400).json({ error: "User is not a tutor" });
      }
      
      const unblockedTutor = await storage.unblockTutor(req.params.id);
      res.json({ 
        success: true, 
        tutor: { 
          id: unblockedTutor.id, 
          tutorStatus: unblockedTutor.tutorStatus
        }
      });
    } catch (error) {
      console.error("Error unblocking tutor:", error);
      res.status(500).json({ error: "Failed to unblock tutor" });
    }
  });

  // Delete tutor (admin) - soft delete
  app.post("/api/admin/tutors/:id/delete", requireAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.role !== "tutor") {
        return res.status(400).json({ error: "User is not a tutor" });
      }
      
      const deletedTutor = await storage.deleteTutor(req.params.id);
      res.json({ 
        success: true, 
        tutor: { 
          id: deletedTutor.id, 
          tutorStatus: deletedTutor.tutorStatus
        }
      });
    } catch (error) {
      console.error("Error deleting tutor:", error);
      res.status(500).json({ error: "Failed to delete tutor" });
    }
  });

  // Restore tutor (admin) - restore from deleted
  app.post("/api/admin/tutors/:id/restore", requireAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.role !== "tutor") {
        return res.status(400).json({ error: "User is not a tutor" });
      }
      
      const { previousStatus } = z.object({
        previousStatus: z.enum(["pending", "approved", "rejected", "blocked"]).optional()
      }).parse(req.body);
      
      const restoredTutor = await storage.restoreTutor(req.params.id, previousStatus || "pending");
      res.json({ 
        success: true, 
        tutor: { 
          id: restoredTutor.id, 
          tutorStatus: restoredTutor.tutorStatus
        }
      });
    } catch (error) {
      console.error("Error restoring tutor:", error);
      res.status(500).json({ error: "Failed to restore tutor" });
    }
  });

  // Assign tutor to project (admin)
  app.post("/api/admin/projects/:id/assign", requireAdmin, async (req, res) => {
    try {
      const { tutorId } = z.object({
        tutorId: z.string()
      }).parse(req.body);

      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Verify tutor exists and is approved
      const tutor = await storage.getUser(tutorId);
      if (!tutor || tutor.role !== "tutor" || !tutor.tutorApproved) {
        return res.status(400).json({ error: "Invalid or unapproved tutor" });
      }

      const updatedProject = await storage.updateProject(req.params.id, {
        assignedTo: tutorId,
        assignmentStatus: "In-Progress"
      });

      res.json({ project: updatedProject });
    } catch (error) {
      console.error("Error assigning tutor:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to assign tutor" });
    }
  });

  // ============= TUTOR ROUTES =============

  // Get broadcasted projects available for tutors to claim
  app.get("/api/tutor/projects/available", requireApprovedTutor, async (req, res) => {
    try {
      const projects = await storage.getBroadcastedProjects();
      const users = await storage.getAllUsers();
      const userMap = new Map(users.map(u => [u.id, u]));

      const projectsWithDetails = projects.map(project => ({
        id: project.id,
        assignmentId: project.assignmentId,
        title: project.title,
        subject: project.subject,
        documentType: project.documentType,
        numberOfPages: project.numberOfPages,
        englishLevel: project.englishLevel,
        referencingStyle: project.referencingStyle,
        deadline: project.deadline,
        description: project.description,
        tutorPayment: project.tutorPayment,
        createdAt: project.createdAt,
        studentName: userMap.get(project.userId)?.name || "Anonymous"
      }));

      res.json({ projects: projectsWithDetails });
    } catch (error) {
      console.error("Error fetching available projects:", error);
      res.status(500).json({ error: "Failed to fetch available projects" });
    }
  });

  // Claim/Accept a broadcasted project (tutor)
  app.post("/api/tutor/projects/:id/claim", requireApprovedTutor, async (req, res) => {
    try {
      const project = await storage.claimProject(req.params.id, req.session.userId!);
      
      if (!project) {
        return res.status(400).json({ error: "Project is no longer available or has already been claimed" });
      }

      res.json({ success: true, project });
    } catch (error) {
      console.error("Error claiming project:", error);
      res.status(500).json({ error: "Failed to claim project" });
    }
  });

  // Get projects assigned to current tutor
  app.get("/api/tutor/projects/assigned", requireApprovedTutor, async (req, res) => {
    try {
      const projects = await storage.getProjectsAssignedToTutor(req.session.userId!);
      const users = await storage.getAllUsers();
      const userMap = new Map(users.map(u => [u.id, u]));

      const projectsWithDetails = await Promise.all(projects.map(async (project) => {
        const files = await storage.getProjectFiles(project.id);
        return {
          ...project,
          studentName: userMap.get(project.userId)?.name || "Anonymous",
          studentEmail: userMap.get(project.userId)?.email,
          files
        };
      }));

      res.json({ projects: projectsWithDetails });
    } catch (error) {
      console.error("Error fetching assigned projects:", error);
      res.status(500).json({ error: "Failed to fetch assigned projects" });
    }
  });

  // Update project status (tutor - mark as completed)
  app.patch("/api/tutor/projects/:id/complete", requireApprovedTutor, async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Verify tutor is assigned to this project
      if (project.assignedTo !== req.session.userId) {
        return res.status(403).json({ error: "You are not assigned to this project" });
      }

      const updatedProject = await storage.updateProject(req.params.id, {
        assignmentStatus: "Completed"
      });

      res.json({ success: true, project: updatedProject });
    } catch (error) {
      console.error("Error completing project:", error);
      res.status(500).json({ error: "Failed to complete project" });
    }
  });

  // ============= PROJECT APPLICATION ROUTES =============

  // Tutor applies to a broadcasted project
  app.post("/api/tutor/projects/:id/apply", requireApprovedTutor, async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Check if project is broadcasted and not yet assigned
      if (project.assignmentStatus !== "Broadcasted" || project.assignedTo) {
        return res.status(400).json({ error: "This project is no longer accepting applications" });
      }

      // Check if already applied
      const alreadyApplied = await storage.hasAppliedToProject(req.params.id, req.session.userId!);
      if (alreadyApplied) {
        return res.status(400).json({ error: "You have already applied to this project" });
      }

      const application = await storage.applyToProject(req.params.id, req.session.userId!);
      res.json({ success: true, application });
    } catch (error) {
      console.error("Error applying to project:", error);
      res.status(500).json({ error: "Failed to apply to project" });
    }
  });

  // Tutor withdraws application
  app.post("/api/tutor/projects/:id/withdraw", requireApprovedTutor, async (req, res) => {
    try {
      await storage.withdrawApplication(req.params.id, req.session.userId!);
      res.json({ success: true });
    } catch (error) {
      console.error("Error withdrawing application:", error);
      res.status(500).json({ error: "Failed to withdraw application" });
    }
  });

  // Get tutor's own applications
  app.get("/api/tutor/applications", requireApprovedTutor, async (req, res) => {
    try {
      const applications = await storage.getTutorApplications(req.session.userId!);
      res.json({ applications });
    } catch (error) {
      console.error("Error fetching applications:", error);
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  // Check if tutor has applied to a specific project
  app.get("/api/tutor/projects/:id/application-status", requireApprovedTutor, async (req, res) => {
    try {
      const hasApplied = await storage.hasAppliedToProject(req.params.id, req.session.userId!);
      res.json({ hasApplied });
    } catch (error) {
      console.error("Error checking application status:", error);
      res.status(500).json({ error: "Failed to check application status" });
    }
  });

  // Admin: Get all applications for a project
  app.get("/api/admin/projects/:id/applications", requireAdmin, async (req, res) => {
    try {
      const applications = await storage.getProjectApplications(req.params.id);
      res.json({ applications });
    } catch (error) {
      console.error("Error fetching project applications:", error);
      res.status(500).json({ error: "Failed to fetch project applications" });
    }
  });

  // Admin: Get application count for a project
  app.get("/api/admin/projects/:id/application-count", requireAdmin, async (req, res) => {
    try {
      const count = await storage.getApplicationCount(req.params.id);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching application count:", error);
      res.status(500).json({ error: "Failed to fetch application count" });
    }
  });

  // Admin: Assign tutor from applications
  app.post("/api/admin/projects/:id/assign-from-application", requireAdmin, async (req, res) => {
    try {
      const { tutorId } = z.object({
        tutorId: z.string()
      }).parse(req.body);

      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      if (project.assignedTo) {
        return res.status(400).json({ error: "Project is already assigned" });
      }

      // assignTutorFromApplication verifies a pending application exists and returns null if not found
      const updatedProject = await storage.assignTutorFromApplication(req.params.id, tutorId);
      
      if (!updatedProject) {
        return res.status(400).json({ error: "No pending application found from this tutor for this project" });
      }
      
      res.json({ success: true, project: updatedProject });
    } catch (error) {
      console.error("Error assigning tutor from application:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to assign tutor" });
    }
  });

  // =============== SOLUTION SUBMISSION ROUTES ===============

  // Tutor: Submit solution files for a project
  app.post("/api/tutor/projects/:id/submit-solution", requireApprovedTutor, upload.array("files", 10), async (req, res) => {
    try {
      const projectId = req.params.id;
      const tutorId = req.session.userId!;

      // Verify the project exists and is assigned to this tutor
      const project = await storage.getProject(projectId);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      if (project.assignedTo !== tutorId) {
        return res.status(403).json({ error: "You are not assigned to this project" });
      }

      // Check if project is in a submittable state (In-Progress or Change Order)
      if (project.assignmentStatus !== "In-Progress" && project.assignmentStatus !== "Change Order") {
        return res.status(400).json({ error: "Project is not in a submittable state" });
      }

      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      // Create a new submission
      const submission = await storage.createSolutionSubmission(projectId, tutorId);

      // Add files to the submission
      const solutionFiles = [];
      for (const file of files) {
        const solutionFile = await storage.addSolutionFile({
          submissionId: submission.id,
          fileName: file.originalname,
          fileUrl: `/uploads/${file.filename}`,
          fileSize: file.size,
        });
        solutionFiles.push(solutionFile);
      }

      // Update project status to Completed (pending review)
      await storage.updateProject(projectId, { assignmentStatus: "Completed" });

      res.json({ 
        success: true, 
        submission,
        files: solutionFiles,
        message: "Solution submitted successfully. Awaiting admin review."
      });
    } catch (error) {
      console.error("Error submitting solution:", error);
      res.status(500).json({ error: "Failed to submit solution" });
    }
  });

  // Tutor: Get change order projects (rejected submissions needing revision)
  app.get("/api/tutor/projects/change-order", requireApprovedTutor, async (req, res) => {
    try {
      const changeOrderProjects = await storage.getChangeOrderProjectsForTutor(req.session.userId!);
      res.json({ projects: changeOrderProjects });
    } catch (error) {
      console.error("Error fetching change order projects:", error);
      res.status(500).json({ error: "Failed to fetch change order projects" });
    }
  });

  // Get submissions for a project (tutor or admin)
  app.get("/api/projects/:id/submissions", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      // Assigned tutor, admin, or project owner (for completed projects) can view submissions
      const isAdmin = user.role === "admin" || user.role === "superadmin";
      const isAssignedTutor = user.role === "tutor" && project.assignedTo === user.id;
      const isProjectOwner = project.userId === user.id;
      
      // Project owner can only view submissions if project is "Accepted" (completed by admin)
      const canOwnerView = isProjectOwner && project.assignmentStatus === "Accepted";
      
      if (!isAdmin && !isAssignedTutor && !canOwnerView) {
        return res.status(403).json({ error: "Access denied" });
      }

      const submissions = await storage.getSubmissionsByProject(req.params.id);
      
      // Get files for each submission
      const submissionsWithFiles = await Promise.all(
        submissions.map(async (sub) => {
          const files = await storage.getSolutionFiles(sub.id);
          return { ...sub, files };
        })
      );

      res.json({ submissions: submissionsWithFiles });
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  // Get files for a specific submission
  app.get("/api/submissions/:id/files", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const submission = await storage.getSolutionSubmission(req.params.id);
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }

      const project = await storage.getProject(submission.projectId);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      // Assigned tutor, admin, or project owner (for completed projects) can view submission files
      const isAdmin = user.role === "admin" || user.role === "superadmin";
      const isAssignedTutor = user.role === "tutor" && project.assignedTo === user.id;
      const isProjectOwner = project.userId === user.id;
      
      // Project owner can only view files if project is "Accepted" (completed by admin)
      const canOwnerView = isProjectOwner && project.assignmentStatus === "Accepted";
      
      if (!isAdmin && !isAssignedTutor && !canOwnerView) {
        return res.status(403).json({ error: "Access denied" });
      }

      const files = await storage.getSolutionFiles(req.params.id);
      res.json({ files });
    } catch (error) {
      console.error("Error fetching submission files:", error);
      res.status(500).json({ error: "Failed to fetch submission files" });
    }
  });

  // Admin: Accept a submission
  app.post("/api/admin/submissions/:id/accept", requireAdmin, async (req, res) => {
    try {
      const { notes } = z.object({
        notes: z.string().optional()
      }).parse(req.body);

      const submission = await storage.getSolutionSubmission(req.params.id);
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }

      if (submission.status !== "pending_review") {
        return res.status(400).json({ error: "Submission has already been reviewed" });
      }

      // Accept the submission
      const updatedSubmission = await storage.acceptSubmission(
        req.params.id, 
        req.session.userId!, 
        notes
      );

      // Update project status to Accepted
      await storage.updateProject(submission.projectId, { assignmentStatus: "Accepted" });

      res.json({ 
        success: true, 
        submission: updatedSubmission,
        message: "Submission accepted successfully"
      });
    } catch (error) {
      console.error("Error accepting submission:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to accept submission" });
    }
  });

  // Admin: Reject a submission
  app.post("/api/admin/submissions/:id/reject", requireAdmin, async (req, res) => {
    try {
      const { reason, notes } = z.object({
        reason: z.string().min(1, "Rejection reason is required"),
        notes: z.string().optional()
      }).parse(req.body);

      const submission = await storage.getSolutionSubmission(req.params.id);
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }

      if (submission.status !== "pending_review") {
        return res.status(400).json({ error: "Submission has already been reviewed" });
      }

      // Reject the submission
      const updatedSubmission = await storage.rejectSubmission(
        req.params.id, 
        req.session.userId!, 
        reason,
        notes
      );

      // Update project status to Change Order (needs resubmission)
      await storage.updateProject(submission.projectId, { assignmentStatus: "Change Order" });

      res.json({ 
        success: true, 
        submission: updatedSubmission,
        message: "Submission rejected. Tutor will need to resubmit."
      });
    } catch (error) {
      console.error("Error rejecting submission:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to reject submission" });
    }
  });

  // Admin: Get latest submission for a project
  app.get("/api/admin/projects/:id/latest-submission", requireAdmin, async (req, res) => {
    try {
      const submission = await storage.getLatestSubmission(req.params.id);
      if (!submission) {
        return res.json({ submission: null });
      }

      const files = await storage.getSolutionFiles(submission.id);
      res.json({ submission: { ...submission, files } });
    } catch (error) {
      console.error("Error fetching latest submission:", error);
      res.status(500).json({ error: "Failed to fetch latest submission" });
    }
  });

  // ============= STUDENT PLAN MANAGEMENT ROUTES =============

  // Get all student plans (admin)
  app.get("/api/admin/student-plans", requireAdmin, async (req, res) => {
    try {
      const plans = await storage.getAllStudentPlans();
      
      // Get pricing rates for each plan
      const plansWithRates = await Promise.all(
        plans.map(async (plan) => {
          const rates = await storage.getPlanPricingRates(plan.id);
          const discounts = await storage.getPlanDiscounts(plan.id);
          return { ...plan, rates, discounts };
        })
      );
      
      res.json({ plans: plansWithRates });
    } catch (error) {
      console.error("Error fetching student plans:", error);
      res.status(500).json({ error: "Failed to fetch student plans" });
    }
  });

  // Get active student plans (public for students)
  app.get("/api/student-plans", async (req, res) => {
    try {
      const plans = await storage.getActiveStudentPlans();
      
      // Get pricing rates for each plan
      const plansWithRates = await Promise.all(
        plans.map(async (plan) => {
          const rates = await storage.getPlanPricingRates(plan.id);
          return { ...plan, rates };
        })
      );
      
      res.json({ plans: plansWithRates });
    } catch (error) {
      console.error("Error fetching student plans:", error);
      res.status(500).json({ error: "Failed to fetch student plans" });
    }
  });

  // Get a specific student plan
  app.get("/api/admin/student-plans/:id", requireAdmin, async (req, res) => {
    try {
      const plan = await storage.getStudentPlan(req.params.id);
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }
      
      const rates = await storage.getPlanPricingRates(plan.id);
      const discounts = await storage.getPlanDiscounts(plan.id);
      
      res.json({ plan: { ...plan, rates, discounts } });
    } catch (error) {
      console.error("Error fetching student plan:", error);
      res.status(500).json({ error: "Failed to fetch student plan" });
    }
  });

  // Create a new student plan (super admin only)
  app.post("/api/admin/student-plans", requireSuperAdmin, async (req, res) => {
    try {
      const planSchema = z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        basePrice: z.number().min(0),
        currency: z.string().default("AED"),
        validityDays: z.number().min(1).default(30),
        isActive: z.boolean().default(true),
        sortOrder: z.number().default(0),
        rates: z.array(z.object({
          documentType: z.string(),
          unit: z.string(),
          ratePerUnit: z.number().nullable(),
          requiresAdminApproval: z.boolean().default(false)
        })).optional()
      });

      const data = planSchema.parse(req.body);
      const { rates, ...planData } = data;

      const plan = await storage.createStudentPlan(planData);

      // Create pricing rates if provided
      if (rates && rates.length > 0) {
        await Promise.all(
          rates.map(rate => 
            storage.createPlanPricingRate({ ...rate, planId: plan.id })
          )
        );
      }

      const planRates = await storage.getPlanPricingRates(plan.id);
      res.json({ plan: { ...plan, rates: planRates } });
    } catch (error) {
      console.error("Error creating student plan:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create student plan" });
    }
  });

  // Update a student plan (super admin only)
  app.patch("/api/admin/student-plans/:id", requireSuperAdmin, async (req, res) => {
    try {
      const planSchema = z.object({
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        basePrice: z.number().min(0).optional(),
        currency: z.string().optional(),
        validityDays: z.number().min(1).optional(),
        isActive: z.boolean().optional(),
        sortOrder: z.number().optional()
      });

      const data = planSchema.parse(req.body);
      const plan = await storage.updateStudentPlan(req.params.id, data);
      
      const rates = await storage.getPlanPricingRates(plan.id);
      const discounts = await storage.getPlanDiscounts(plan.id);
      
      res.json({ plan: { ...plan, rates, discounts } });
    } catch (error) {
      console.error("Error updating student plan:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update student plan" });
    }
  });

  // Delete a student plan (super admin only)
  app.delete("/api/admin/student-plans/:id", requireSuperAdmin, async (req, res) => {
    try {
      await storage.deleteStudentPlan(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting student plan:", error);
      res.status(500).json({ error: "Failed to delete student plan" });
    }
  });

  // ============= PRICING RATE ROUTES =============

  // Get pricing rates for a plan
  app.get("/api/admin/student-plans/:planId/rates", requireAdmin, async (req, res) => {
    try {
      const rates = await storage.getPlanPricingRates(req.params.planId);
      res.json({ rates });
    } catch (error) {
      console.error("Error fetching pricing rates:", error);
      res.status(500).json({ error: "Failed to fetch pricing rates" });
    }
  });

  // Create a pricing rate
  app.post("/api/admin/student-plans/:planId/rates", requireSuperAdmin, async (req, res) => {
    try {
      const rateSchema = z.object({
        documentType: z.string().min(1),
        unit: z.string().min(1),
        ratePerUnit: z.number().nullable(),
        requiresAdminApproval: z.boolean().default(false)
      });

      const data = rateSchema.parse(req.body);
      const rate = await storage.createPlanPricingRate({ ...data, planId: req.params.planId });
      res.json({ rate });
    } catch (error) {
      console.error("Error creating pricing rate:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create pricing rate" });
    }
  });

  // Update a pricing rate
  app.patch("/api/admin/pricing-rates/:id", requireSuperAdmin, async (req, res) => {
    try {
      const rateSchema = z.object({
        documentType: z.string().min(1).optional(),
        unit: z.string().min(1).optional(),
        ratePerUnit: z.number().nullable().optional(),
        basePrice: z.number().nullable().optional(),
        additionalRate: z.number().nullable().optional(),
        minPayment: z.number().nullable().optional(),
        requiresAdminApproval: z.boolean().optional()
      });

      const data = rateSchema.parse(req.body);
      const rate = await storage.updatePlanPricingRate(req.params.id, data);
      res.json({ rate });
    } catch (error) {
      console.error("Error updating pricing rate:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update pricing rate" });
    }
  });

  // Delete a pricing rate
  app.delete("/api/admin/pricing-rates/:id", requireSuperAdmin, async (req, res) => {
    try {
      await storage.deletePlanPricingRate(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting pricing rate:", error);
      res.status(500).json({ error: "Failed to delete pricing rate" });
    }
  });

  // ============= PRICING CONFIG ROUTES =============

  // Get all pricing config values
  app.get("/api/admin/pricing-config", requireAdmin, async (req, res) => {
    try {
      const config = await storage.getPricingConfig();
      const allConfigs = await storage.getAllPricingConfigs();
      res.json({ config, allConfigs });
    } catch (error) {
      console.error("Error fetching pricing config:", error);
      res.status(500).json({ error: "Failed to fetch pricing config" });
    }
  });

  // Update a pricing config value
  app.patch("/api/admin/pricing-config/:key", requireSuperAdmin, async (req, res) => {
    try {
      const configSchema = z.object({
        value: z.number().int().min(0, "Value must be a non-negative integer")
      });

      const { value } = configSchema.parse(req.body);
      const updated = await storage.updatePricingConfig(req.params.key, value);
      res.json({ config: updated });
    } catch (error) {
      console.error("Error updating pricing config:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update pricing config" });
    }
  });

  // ============= DISCOUNT ROUTES =============

  // Get all discounts
  app.get("/api/admin/discounts", requireAdmin, async (req, res) => {
    try {
      const discounts = await storage.getAllPlanDiscounts();
      res.json({ discounts });
    } catch (error) {
      console.error("Error fetching discounts:", error);
      res.status(500).json({ error: "Failed to fetch discounts" });
    }
  });

  // Create a discount
  app.post("/api/admin/discounts", requireSuperAdmin, async (req, res) => {
    try {
      const discountSchema = z.object({
        planId: z.string().nullable().optional(),
        name: z.string().min(1),
        discountType: z.enum(["percentage", "fixed"]),
        discountValue: z.number().min(0),
        appliesTo: z.string().default("all"),
        isActive: z.boolean().default(true),
        validFrom: z.string().nullable().optional(),
        validUntil: z.string().nullable().optional()
      });

      const data = discountSchema.parse(req.body);
      const discount = await storage.createPlanDiscount({
        ...data,
        validFrom: data.validFrom ? new Date(data.validFrom) : null,
        validUntil: data.validUntil ? new Date(data.validUntil) : null
      });
      res.json({ discount });
    } catch (error) {
      console.error("Error creating discount:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create discount" });
    }
  });

  // Update a discount
  app.patch("/api/admin/discounts/:id", requireSuperAdmin, async (req, res) => {
    try {
      const discountSchema = z.object({
        planId: z.string().nullable().optional(),
        name: z.string().min(1).optional(),
        discountType: z.enum(["percentage", "fixed"]).optional(),
        discountValue: z.number().min(0).optional(),
        appliesTo: z.string().optional(),
        isActive: z.boolean().optional(),
        validFrom: z.string().nullable().optional(),
        validUntil: z.string().nullable().optional()
      });

      const data = discountSchema.parse(req.body);
      const discount = await storage.updatePlanDiscount(req.params.id, {
        ...data,
        validFrom: data.validFrom !== undefined ? (data.validFrom ? new Date(data.validFrom) : null) : undefined,
        validUntil: data.validUntil !== undefined ? (data.validUntil ? new Date(data.validUntil) : null) : undefined
      });
      res.json({ discount });
    } catch (error) {
      console.error("Error updating discount:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update discount" });
    }
  });

  // Delete a discount
  app.delete("/api/admin/discounts/:id", requireSuperAdmin, async (req, res) => {
    try {
      await storage.deletePlanDiscount(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting discount:", error);
      res.status(500).json({ error: "Failed to delete discount" });
    }
  });

  // ============= STUDENT PLAN SUBSCRIPTION ROUTES =============

  // Get current user's plan subscription
  app.get("/api/my-plan-subscription", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const subWithPlan = await storage.getActiveStudentPlanSubscription(req.session.userId);
      if (!subWithPlan) {
        return res.json({ hasSubscription: false });
      }
      
      res.json({ 
        hasSubscription: true,
        subscription: {
          id: subWithPlan.id,
          planId: subWithPlan.planId,
          planName: subWithPlan.plan.name,
          startDate: subWithPlan.startDate,
          endDate: subWithPlan.endDate,
          isActive: subWithPlan.isActive,
        },
        plan: {
          id: subWithPlan.plan.id,
          name: subWithPlan.plan.name,
          description: subWithPlan.plan.description,
          basePrice: subWithPlan.plan.basePrice,
          currency: subWithPlan.plan.currency,
          validityDays: subWithPlan.plan.validityDays,
        }
      });
    } catch (error) {
      console.error("Error fetching plan subscription:", error);
      res.status(500).json({ error: "Failed to fetch plan subscription" });
    }
  });

  // Subscribe to a plan
  app.post("/api/subscribe-to-plan", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const subscriptionSchema = z.object({
        planId: z.string(),
        paymentReference: z.string().optional()
      });

      const { planId, paymentReference } = subscriptionSchema.parse(req.body);

      const plan = await storage.getStudentPlan(planId);
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }

      if (!plan.isActive) {
        return res.status(400).json({ error: "This plan is no longer available" });
      }

      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + plan.validityDays);

      const subscription = await storage.createStudentPlanSubscription({
        userId: req.session.userId,
        planId,
        startDate,
        endDate,
        isActive: true,
        paymentReference: paymentReference || null,
        paymentStatus: "pending"
      });

      res.json({ subscription, plan });
    } catch (error) {
      console.error("Error subscribing to plan:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to subscribe to plan" });
    }
  });

  // Admin: Get all plan subscriptions
  app.get("/api/admin/plan-subscriptions", requireAdmin, async (req, res) => {
    try {
      const subscriptions = await storage.getAllStudentPlanSubscriptions();
      res.json({ subscriptions });
    } catch (error) {
      console.error("Error fetching plan subscriptions:", error);
      res.status(500).json({ error: "Failed to fetch plan subscriptions" });
    }
  });

  // Admin: Update subscription payment status
  app.patch("/api/admin/plan-subscriptions/:id", requireAdmin, async (req, res) => {
    try {
      const updateSchema = z.object({
        paymentStatus: z.enum(["pending", "completed", "failed"]).optional(),
        isActive: z.boolean().optional()
      });

      const data = updateSchema.parse(req.body);
      const subscription = await storage.updateStudentPlanSubscription(req.params.id, data);
      res.json({ subscription });
    } catch (error) {
      console.error("Error updating plan subscription:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update plan subscription" });
    }
  });

  // ============= PROJECT PRICE OVERRIDE ROUTES =============

  // Admin: Get price overrides for a project
  app.get("/api/admin/projects/:id/price-overrides", requireAdmin, async (req, res) => {
    try {
      const overrides = await storage.getProjectPriceOverrides(req.params.id);
      res.json({ overrides });
    } catch (error) {
      console.error("Error fetching price overrides:", error);
      res.status(500).json({ error: "Failed to fetch price overrides" });
    }
  });

  // Admin: Create a price override
  app.post("/api/admin/projects/:id/price-overrides", requireAdmin, async (req, res) => {
    try {
      const overrideSchema = z.object({
        documentType: z.string().nullable().optional(),
        overrideAmount: z.number().min(0),
        reason: z.string().optional()
      });

      const data = overrideSchema.parse(req.body);
      const override = await storage.createProjectPriceOverride({
        projectId: req.params.id,
        documentType: data.documentType || null,
        overrideAmount: data.overrideAmount,
        reason: data.reason || null,
        createdBy: req.session.userId!
      });

      // Update project quote status
      await storage.updateProject(req.params.id, { 
        quoteStatus: "manual",
        quotedAmount: data.overrideAmount
      });

      res.json({ override });
    } catch (error) {
      console.error("Error creating price override:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create price override" });
    }
  });

  // Admin: Delete a price override
  app.delete("/api/admin/price-overrides/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteProjectPriceOverride(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting price override:", error);
      res.status(500).json({ error: "Failed to delete price override" });
    }
  });

  // Calculate project price
  app.get("/api/projects/:id/calculate-price", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Check if user has an active plan subscription
      const subscription = await storage.getActiveStudentPlanSubscription(project.userId);
      if (!subscription) {
        return res.status(400).json({ 
          error: "No active plan subscription",
          requiresPlanSelection: true 
        });
      }

      const pricing = await storage.calculateProjectPrice(req.params.id, subscription.planId);
      res.json({ 
        pricing,
        plan: subscription.plan
      });
    } catch (error) {
      console.error("Error calculating project price:", error);
      res.status(500).json({ error: "Failed to calculate project price" });
    }
  });

  // ========== WALLET ROUTES ==========

  // Student: Get my wallet with balance and transactions
  app.get("/api/wallet", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      let wallet = await storage.getWallet(req.session.userId);
      
      // Create wallet if it doesn't exist
      if (!wallet) {
        wallet = await storage.createWallet({
          userId: req.session.userId,
          balance: 0,
          totalDeposited: 0,
          totalSpent: 0
        });
      }

      const transactions = await storage.getWalletTransactions(wallet.id, 20);
      
      res.json({
        wallet: {
          id: wallet.id,
          balance: wallet.balance,
          totalDeposited: wallet.totalDeposited,
          totalSpent: wallet.totalSpent,
          createdAt: wallet.createdAt,
          updatedAt: wallet.updatedAt
        },
        transactions
      });
    } catch (error) {
      console.error("Error fetching wallet:", error);
      res.status(500).json({ error: "Failed to fetch wallet" });
    }
  });

  // Student: Get wallet transaction history with pagination
  app.get("/api/wallet/transactions", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const wallet = await storage.getWallet(req.session.userId);
      if (!wallet) {
        return res.json({ transactions: [], total: 0 });
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const transactions = await storage.getWalletTransactions(wallet.id, limit, offset);
      
      res.json({ 
        transactions,
        pagination: {
          limit,
          offset,
          hasMore: transactions.length === limit
        }
      });
    } catch (error) {
      console.error("Error fetching wallet transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Admin: Get all student wallets
  app.get("/api/admin/wallets", requireAdmin, async (req, res) => {
    try {
      const wallets = await storage.getAllWallets();
      res.json({ wallets });
    } catch (error) {
      console.error("Error fetching wallets:", error);
      res.status(500).json({ error: "Failed to fetch wallets" });
    }
  });

  // Admin: Get wallet stats/analytics
  app.get("/api/admin/wallets/stats", requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getWalletStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching wallet stats:", error);
      res.status(500).json({ error: "Failed to fetch wallet stats" });
    }
  });

  // Admin: Get specific user's wallet with transactions
  app.get("/api/admin/wallets/:userId", requireAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      let wallet = await storage.getWallet(req.params.userId);
      if (!wallet) {
        wallet = await storage.createWallet({
          userId: req.params.userId,
          balance: 0,
          totalDeposited: 0,
          totalSpent: 0
        });
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const transactions = await storage.getWalletTransactions(wallet.id, limit, offset);

      res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        wallet,
        transactions
      });
    } catch (error) {
      console.error("Error fetching user wallet:", error);
      res.status(500).json({ error: "Failed to fetch wallet" });
    }
  });

  // Admin: Add funds to a user's wallet
  app.post("/api/admin/wallets/:userId/add-funds", requireAdmin, async (req, res) => {
    try {
      const { amount, description, reference } = req.body;
      
      if (!amount || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ error: "Amount must be a positive number" });
      }

      if (!description) {
        return res.status(400).json({ error: "Description is required" });
      }

      const result = await storage.addFunds(
        req.params.userId,
        amount,
        description,
        req.session.userId,
        reference
      );

      res.json({
        success: true,
        wallet: result.wallet,
        transaction: result.transaction
      });
    } catch (error) {
      console.error("Error adding funds:", error);
      res.status(500).json({ error: "Failed to add funds" });
    }
  });

  // Admin: Adjust wallet balance (add or deduct)
  app.post("/api/admin/wallets/:userId/adjust", requireAdmin, async (req, res) => {
    try {
      const { amount, description } = req.body;
      
      if (typeof amount !== 'number' || amount === 0) {
        return res.status(400).json({ error: "Amount must be a non-zero number" });
      }

      if (!description) {
        return res.status(400).json({ error: "Description is required" });
      }

      const result = await storage.adjustBalance(
        req.params.userId,
        amount,
        description,
        req.session.userId!
      );

      res.json({
        success: true,
        wallet: result.wallet,
        transaction: result.transaction
      });
    } catch (error) {
      console.error("Error adjusting balance:", error);
      res.status(500).json({ error: "Failed to adjust balance" });
    }
  });

  // Admin: Refund a project charge
  app.post("/api/admin/wallets/:userId/refund", requireAdmin, async (req, res) => {
    try {
      const { amount, projectId, description } = req.body;
      
      if (!amount || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ error: "Amount must be a positive number" });
      }

      if (!projectId) {
        return res.status(400).json({ error: "Project ID is required" });
      }

      if (!description) {
        return res.status(400).json({ error: "Description is required" });
      }

      const result = await storage.refundWallet(
        req.params.userId,
        amount,
        projectId,
        description,
        req.session.userId
      );

      res.json({
        success: true,
        wallet: result.wallet,
        transaction: result.transaction
      });
    } catch (error) {
      console.error("Error processing refund:", error);
      res.status(500).json({ error: "Failed to process refund" });
    }
  });

  // Cleanup expired OTPs periodically (run every hour)
  setInterval(async () => {
    try {
      await storage.cleanupExpiredOtps();
    } catch (error) {
      console.error("Error cleaning up expired OTPs:", error);
    }
  }, 60 * 60 * 1000);

  return httpServer;
}

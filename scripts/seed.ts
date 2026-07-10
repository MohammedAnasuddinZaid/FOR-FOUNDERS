/* eslint-disable no-console */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding NexusHR database...");

  const org = await prisma.organization.upsert({
    where: { email: "info@nexushr.ai" },
    update: {},
    create: {
      name: "NexusHR AI",
      legalName: "NexusHR AI Inc.",
      email: "info@nexushr.ai",
      phone: "+1-800-NEXUSHR",
      website: "https://nexushr.ai",
      taxId: "XX-XXXXXXX",
      foundedYear: 2024,
      employeeCount: 120,
      description: "AI-Native HR Operating System for the modern enterprise",
      timezone: "UTC",
      dateFormat: "MM/DD/YYYY",
      currency: "USD",
      locale: "en-US",
      settings: {
        allowSelfService: true,
        requireManagerApproval: true,
        enableAiScreening: true,
        defaultLeavePolicy: "unlimited",
        timezone: "UTC",
        weekStartDay: 1,
      },
      branding: {
        primaryColor: "#6366f1",
        logoUrl: "/logo.svg",
        faviconUrl: "/favicon.ico",
      },
      featureFlags: {
        aiScreening: true,
        sentimentAnalysis: true,
        slackIntegration: true,
        predictiveChurn: false,
        okrModule: true,
        payrollIntegration: false,
      },
    },
  });
  console.log(`  ✓ Organization: ${org.name}`);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@nexushr.ai" },
    update: {},
    create: {
      email: "admin@nexushr.ai",
      firstName: "Admin",
      lastName: "User",
      role: "SUPER_ADMIN",
      status: "ACTIVE",
      isEmailVerified: true,
      isOnboarded: true,
      organizationId: org.id,
    },
  });
  console.log(`  ✓ Admin user: ${adminUser.email}`);

  const departments = await Promise.all([
    prisma.department.upsert({
      where: { code: "ENG" },
      update: {},
      create: {
        name: "Engineering",
        code: "ENG",
        description: "Software engineering and platform development",
        headCount: 45,
        organizationId: org.id,
      },
    }),
    prisma.department.upsert({
      where: { code: "HR" },
      update: {},
      create: {
        name: "Human Resources",
        code: "HR",
        description: "People operations and talent management",
        headCount: 12,
        organizationId: org.id,
      },
    }),
    prisma.department.upsert({
      where: { code: "MKT" },
      update: {},
      create: {
        name: "Marketing",
        code: "MKT",
        description: "Brand, growth, and demand generation",
        headCount: 15,
        organizationId: org.id,
      },
    }),
    prisma.department.upsert({
      where: { code: "SALES" },
      update: {},
      create: {
        name: "Sales",
        code: "SALES",
        description: "Revenue and account management",
        headCount: 20,
        organizationId: org.id,
      },
    }),
    prisma.department.upsert({
      where: { code: "FIN" },
      update: {},
      create: {
        name: "Finance",
        code: "FIN",
        description: "Financial planning and accounting",
        headCount: 8,
        organizationId: org.id,
      },
    }),
    prisma.department.upsert({
      where: { code: "PD" },
      update: {},
      create: {
        name: "Product",
        code: "PD",
        description: "Product management and design",
        headCount: 12,
        organizationId: org.id,
      },
    }),
  ]);
  console.log(`  ✓ ${departments.length} departments created`);

  const employees = [];
  const employeeData = [
    { firstName: "Alice", lastName: "Chen", email: "alice@nexushr.ai", department: "ENG", role: "HR_MANAGER" },
    { firstName: "Bob", lastName: "Martinez", email: "bob@nexushr.ai", department: "ENG", role: "EMPLOYEE" },
    { firstName: "Carol", lastName: "Williams", email: "carol@nexushr.ai", department: "HR", role: "HR_MANAGER" },
    { firstName: "David", lastName: "Kim", email: "david@nexushr.ai", department: "MKT", role: "MANAGER" },
    { firstName: "Eve", lastName: "Johnson", email: "eve@nexushr.ai", department: "SALES", role: "MANAGER" },
    { firstName: "Frank", lastName: "Garcia", email: "frank@nexushr.ai", department: "FIN", role: "FINANCE" },
    { firstName: "Grace", lastName: "Lee", email: "grace@nexushr.ai", department: "PD", role: "MANAGER" },
    { firstName: "Henry", lastName: "Brown", email: "henry@nexushr.ai", department: "ENG", role: "EMPLOYEE" },
    { firstName: "Isabella", lastName: "Davis", email: "isabella@nexushr.ai", department: "ENG", role: "EMPLOYEE" },
    { firstName: "Jack", lastName: "Wilson", email: "jack@nexushr.ai", department: "HR", role: "RECRUITER" },
  ];

  for (const emp of employeeData) {
    const dept = departments.find((d) => d.code === emp.department);
    const employee = await prisma.employee.upsert({
      where: { email: emp.email },
      update: {},
      create: {
        employeeCode: `EMP${String(employees.length + 1).padStart(4, "0")}`,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        status: "ACTIVE",
        employmentType: "FULL_TIME",
        hireDate: new Date("2024-01-15"),
        departmentId: dept!.id,
        organizationId: org.id,
      },
    });
    employees.push(employee);
  }
  console.log(`  ✓ ${employees.length} employees created`);

  const jobs = await Promise.all([
    prisma.job.upsert({
      where: { requisitionId: "REQ-2024-001" },
      update: {},
      create: {
        title: "Senior Full Stack Engineer",
        requisitionId: "REQ-2024-001",
        description: "Build the next generation of AI-powered HR tools",
        requirements: "5+ years experience with React, Node.js, TypeScript",
        employmentType: "FULL_TIME",
        status: "PUBLISHED",
        location: "San Francisco, CA",
        remoteOption: true,
        salaryMin: 150000,
        salaryMax: 220000,
        openPositions: 2,
        urgency: "HIGH",
        organizationId: org.id,
        departmentId: departments.find((d) => d.code === "ENG")!.id,
      },
    }),
    prisma.job.upsert({
      where: { requisitionId: "REQ-2024-002" },
      update: {},
      create: {
        title: "AI/ML Engineer",
        requisitionId: "REQ-2024-002",
        description: "Develop and deploy LLM-powered features for HR automation",
        requirements: "Experience with LLMs, RAG systems, and Python",
        employmentType: "FULL_TIME",
        status: "PUBLISHED",
        location: "Remote",
        remoteOption: true,
        salaryMin: 180000,
        salaryMax: 280000,
        openPositions: 1,
        urgency: "CRITICAL",
        organizationId: org.id,
        departmentId: departments.find((d) => d.code === "ENG")!.id,
      },
    }),
    prisma.job.upsert({
      where: { requisitionId: "REQ-2024-003" },
      update: {},
      create: {
        title: "Product Designer",
        requisitionId: "REQ-2024-003",
        description: "Design delightful experiences for HR professionals",
        requirements: "Strong portfolio in SaaS product design",
        employmentType: "FULL_TIME",
        status: "PUBLISHED",
        location: "San Francisco, CA",
        remoteOption: true,
        salaryMin: 120000,
        salaryMax: 180000,
        openPositions: 1,
        urgency: "MEDIUM",
        organizationId: org.id,
        departmentId: departments.find((d) => d.code === "PD")!.id,
      },
    }),
  ]);
  console.log(`  ✓ ${jobs.length} jobs created`);

  const candidates = await Promise.all([
    prisma.candidate.upsert({
      where: { email: "sarah.johnson@email.com" },
      update: {},
      create: {
        firstName: "Sarah",
        lastName: "Johnson",
        email: "sarah.johnson@email.com",
        phone: "+1-555-0101",
        headline: "Senior Full Stack Engineer",
        currentCompany: "TechCorp",
        currentPosition: "Staff Engineer",
        totalExperience: 8,
        relevantExperience: 6,
        expectedSalary: 200000,
        preferredLocation: "San Francisco, CA",
        willingToRelocate: false,
        willingToRemote: true,
        noticePeriod: 30,
        skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "AWS", "Docker", "Kubernetes"],
        languages: ["English", "Mandarin"],
        source: "LinkedIn",
        rating: 5,
        organizationId: org.id,
      },
    }),
    prisma.candidate.upsert({
      where: { email: "mike.taylor@email.com" },
      update: {},
      create: {
        firstName: "Mike",
        lastName: "Taylor",
        email: "mike.taylor@email.com",
        phone: "+1-555-0102",
        headline: "AI/ML Engineer",
        currentCompany: "AI Labs",
        currentPosition: "Machine Learning Engineer",
        totalExperience: 6,
        relevantExperience: 4,
        expectedSalary: 250000,
        preferredLocation: "Remote",
        willingToRelocate: false,
        willingToRemote: true,
        noticePeriod: 45,
        skills: ["Python", "PyTorch", "LangChain", "LLMs", "RAG", "NLP", "Vector Databases"],
        source: "Referral",
        rating: 4,
        organizationId: org.id,
      },
    }),
    prisma.candidate.upsert({
      where: { email: "emma.davis@email.com" },
      update: {},
      create: {
        firstName: "Emma",
        lastName: "Davis",
        email: "emma.davis@email.com",
        phone: "+1-555-0103",
        headline: "Senior Product Designer",
        currentCompany: "DesignStudio",
        currentPosition: "Lead Product Designer",
        totalExperience: 7,
        relevantExperience: 5,
        expectedSalary: 160000,
        preferredLocation: "San Francisco, CA",
        willingToRelocate: true,
        willingToRemote: true,
        noticePeriod: 30,
        skills: ["Figma", "UI/UX", "Design Systems", "Prototyping", "User Research", "HTML/CSS"],
        portfolioUrl: "https://emmadavis.design",
        source: "Dribbble",
        rating: 4,
        organizationId: org.id,
      },
    }),
  ]);
  console.log(`  ✓ ${candidates.length} candidates created`);

  const templates = await Promise.all([
    prisma.interview.upsert({
      where: { id: "seed-template-01" },
      update: {},
      create: {
        id: "seed-template-01",
        title: "Technical Screen - Engineering",
        type: "TECHNICAL",
        status: "COMPLETED",
        scheduledAt: new Date(),
        startTime: new Date(),
        endTime: new Date(Date.now() + 3600000),
        duration: 60,
        isRemote: true,
        roundNumber: 1,
      },
    }),
    prisma.interview.upsert({
      where: { id: "seed-template-02" },
      update: {},
      create: {
        id: "seed-template-02",
        title: "Culture Fit Interview",
        type: "CULTURE",
        status: "COMPLETED",
        scheduledAt: new Date(),
        startTime: new Date(),
        endTime: new Date(Date.now() + 3600000),
        duration: 45,
        isRemote: true,
        roundNumber: 2,
      },
    }),
  ]);
  console.log(`  ✓ ${templates.length} interview templates created`);

  console.log("");
  console.log("═══════════════════════════════════════════");
  console.log("  ✓ Seed complete!");
  console.log("  Organization:  NexusHR AI");
  console.log("  Admin:         admin@nexushr.ai");
  console.log("  Departments:   6");
  console.log("  Employees:     10");
  console.log("  Jobs:          3");
  console.log("  Candidates:    3");
  console.log("  Interviews:    2");
  console.log("═══════════════════════════════════════════");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

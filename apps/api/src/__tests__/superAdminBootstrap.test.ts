import "./setup";
import { superAdminCredentials, isSuperAdmin, getSuperAdminProfile } from "../config/credentials";
import { ensureSuperAdminExists } from "../services/admin/bootstrap.service";
import prisma from "../services/prisma";

describe("Super Admin Credentials & Bootstrap Service", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe("superAdminCredentials without fallbacks", () => {
    it("should return empty strings when environment variables are not set", () => {
      delete process.env.SUPERADMIN_DEFAULT_ID;
      delete process.env.SUPERADMIN_ID;
      delete process.env.SUPERADMIN_EMAIL;
      delete process.env.SUPERADMIN_PASSWORD;
      delete process.env.SUPERADMIN_FIRSTNAME;
      delete process.env.SUPERADMIN_LASTNAME;
      delete process.env.SUPERADMIN_NAME;
      delete process.env.SUPERADMIN_EMPLOYEE_ID;
      delete process.env.SUPERADMIN_PHONE_NUMBER;
      delete process.env.SUPERADMIN_LOCATION;

      expect(superAdminCredentials.id).toBe("");
      expect(superAdminCredentials.email).toBe("");
      expect(superAdminCredentials.password).toBe("");
      expect(superAdminCredentials.firstName).toBe("");
      expect(superAdminCredentials.lastName).toBe("");
      expect(superAdminCredentials.name).toBe("");
      expect(superAdminCredentials.employeeId).toBe("");
      expect(superAdminCredentials.phoneNumber).toBe("");
      expect(superAdminCredentials.location).toBe("");

      // isSuperAdmin should not match empty strings or arbitrary identifiers
      expect(isSuperAdmin("")).toBe(false);
      expect(isSuperAdmin(null)).toBe(false);
      expect(isSuperAdmin("000000000000000000000001")).toBe(false);
      expect(isSuperAdmin("superadmin-env-id")).toBe(false);
      expect(isSuperAdmin("boardquest.swu@gmail.com")).toBe(false);
    });

    it("should dynamically reflect environment variables when set", () => {
      process.env.SUPERADMIN_DEFAULT_ID = "custom_sa_id_123";
      process.env.SUPERADMIN_EMAIL = "admin@example.com";
      process.env.SUPERADMIN_PASSWORD = "SecretPassword123!";
      process.env.SUPERADMIN_FIRSTNAME = "Admin";
      process.env.SUPERADMIN_LASTNAME = "Boss";
      process.env.SUPERADMIN_EMPLOYEE_ID = "EMP-999";
      process.env.SUPERADMIN_PHONE_NUMBER = "09123456789";

      expect(superAdminCredentials.id).toBe("custom_sa_id_123");
      expect(superAdminCredentials.email).toBe("admin@example.com");
      expect(superAdminCredentials.password).toBe("SecretPassword123!");
      expect(superAdminCredentials.name).toBe("Admin Boss");
      expect(superAdminCredentials.employeeId).toBe("EMP-999");
      expect(superAdminCredentials.phoneNumber).toBe("09123456789");

      expect(isSuperAdmin("custom_sa_id_123")).toBe(true);
      expect(isSuperAdmin("admin@example.com")).toBe(true);
      expect(isSuperAdmin("ADMIN@EXAMPLE.COM")).toBe(true);
      expect(isSuperAdmin("other@example.com")).toBe(false);

      const profile = getSuperAdminProfile();
      expect(profile.email).toBe("admin@example.com");
      expect(profile.employeeId).toBe("EMP-999");
      expect(profile.role).toBe("SUPERADMIN");
    });
  });

  describe("ensureSuperAdminExists", () => {
    it("should return existing superadmin without creating a new one if found in DB", async () => {
      const mockExisting = {
        id: "existing_sa_id",
        email: "existing@example.com",
        name: "Existing Admin",
        role: "SUPERADMIN",
      };
      (prisma.adminUser.findFirst as jest.Mock).mockResolvedValueOnce(mockExisting);

      const result = await ensureSuperAdminExists();
      expect(result).toEqual(mockExisting);
      expect(prisma.adminUser.create).not.toHaveBeenCalled();
    });

    it("should NOT create superadmin and return null when required environment variables are missing", async () => {
      (prisma.adminUser.findFirst as jest.Mock).mockResolvedValueOnce(null);

      delete process.env.SUPERADMIN_EMAIL;
      delete process.env.SUPERADMIN_PASSWORD;
      delete process.env.SUPERADMIN_EMPLOYEE_ID;
      delete process.env.SUPERADMIN_PHONE_NUMBER;
      delete process.env.SUPERADMIN_FIRSTNAME;
      delete process.env.SUPERADMIN_LASTNAME;
      delete process.env.SUPERADMIN_NAME;

      const consoleWarnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

      const result = await ensureSuperAdminExists();
      expect(result).toBeNull();
      expect(prisma.adminUser.create).not.toHaveBeenCalled();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining("Missing required environment variables")
      );

      consoleWarnSpy.mockRestore();
    });

    it("should create superadmin when all required environment variables are present and not in DB", async () => {
      (prisma.adminUser.findFirst as jest.Mock).mockResolvedValueOnce(null);

      process.env.SUPERADMIN_EMAIL = "superadmin@domain.com";
      process.env.SUPERADMIN_PASSWORD = "ValidPassword123!";
      process.env.SUPERADMIN_EMPLOYEE_ID = "SA-0001";
      process.env.SUPERADMIN_PHONE_NUMBER = "09999999999";
      process.env.SUPERADMIN_FIRSTNAME = "Super";
      process.env.SUPERADMIN_LASTNAME = "Admin";
      process.env.SUPERADMIN_LOCATION = "Main Campus";

      const mockCreated = {
        id: "created_sa_id",
        email: "superadmin@domain.com",
        name: "Super Admin",
        role: "SUPERADMIN",
        employeeId: "SA-0001",
        phoneNumber: "09999999999",
      };
      (prisma.adminUser.create as jest.Mock).mockResolvedValueOnce(mockCreated);

      const result = await ensureSuperAdminExists();
      expect(result).toEqual(mockCreated);
      expect(prisma.adminUser.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          email: "superadmin@domain.com",
          employeeId: "SA-0001",
          name: "Super Admin",
          phoneNumber: "09999999999",
          location: "Main Campus",
          role: "SUPERADMIN",
          accountStatus: "ACTIVE",
          isActive: true,
        }),
      });
    });
  });
});

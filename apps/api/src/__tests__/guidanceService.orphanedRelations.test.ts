import "./setup";
import prisma from "../services/prisma";
import {
  getGuidanceAssignments,
  updateGuidanceAssignment,
  getFailingStudents,
  getStudentOutreachLogs,
} from "../services/admin/guidance.service";
import { getStudentGuidanceAssignments } from "../controller/game/gameGuidance.controller";
import { Role } from "../types/prisma.types";

describe("Guidance orphaned relation resilience", () => {
  const validStudentId = "6ae6eeb1a8de1ebac7eb346f";
  const deletedStudentId = "6ae6eeb1a8de1ebac7eb3400";
  const existingAdvisorId = "6ae9786d217aa27b915de22d";
  const deletedAdvisorId = "6b031d20c8e188a5daa5900f";
  const assignerId = "6ae4225d39913935697ab2a3";

  beforeEach(() => {
    (prisma as any).guidanceAssignment = {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    };
    (prisma as any).outreachLog = {
      findMany: jest.fn(),
    };
    jest.clearAllMocks();
  });

  it("getGuidanceAssignments returns cases with null advisor when advisor was deleted and drops deleted students", async () => {
    (prisma as any).guidanceAssignment.findMany.mockResolvedValue([
      {
        id: "6b0571f1304fac015eff7977",
        studentId: validStudentId,
        advisorId: deletedAdvisorId,
        assignedById: assignerId,
        status: "PENDING",
        reason: "Low score",
        createdAt: new Date("2026-11-24T11:16:01.293Z"),
      },
      {
        id: "6b0571f1304fac015eff7999",
        studentId: deletedStudentId,
        advisorId: existingAdvisorId,
        assignedById: assignerId,
        status: "PENDING",
        reason: "Orphaned student",
        createdAt: new Date("2026-11-24T11:16:01.293Z"),
      },
    ]);

    (prisma.user.findMany as jest.Mock).mockResolvedValue([
      {
        id: validStudentId,
        name: "Ethan Gabriel Rolloque",
        email: "ethan@example.com",
        level: 4,
        xp: 350,
        avatarUrl: null,
        examResults: [],
      },
    ]);

    (prisma.adminUser.findMany as jest.Mock).mockResolvedValue([
      {
        id: assignerId,
        name: "Louie Remotigue",
        email: "louie@example.com",
        role: "DEAN",
        employeeId: "EMP-01",
      },
    ]);

    const result = await getGuidanceAssignments({});

    expect((prisma as any).guidanceAssignment.findMany).toHaveBeenCalledWith(
      expect.not.objectContaining({ include: expect.anything() }),
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("6b0571f1304fac015eff7977");
    expect(result[0].student?.name).toBe("Ethan Gabriel Rolloque");
    expect(result[0].advisor).toBeNull();
    expect(result[0].assignedBy?.name).toBe("Louie Remotigue");
  });

  it("updateGuidanceAssignment succeeds when advisor or assignedBy is missing", async () => {
    const existingRecord = {
      id: "6b0571f1304fac015eff7977",
      studentId: validStudentId,
      advisorId: deletedAdvisorId,
      assignedById: assignerId,
      status: "PENDING",
      guidanceNotes: "Initial notes",
      resolutionNotes: "",
      drillQuota: 30,
      targetAccuracy: 75,
      deadline: null,
    };

    (prisma as any).guidanceAssignment.findUnique.mockResolvedValue(existingRecord);
    (prisma as any).guidanceAssignment.update.mockResolvedValue({
      ...existingRecord,
      status: "RESOLVED",
      resolutionNotes: "Done",
    });

    (prisma.user.findMany as jest.Mock).mockResolvedValue([
      {
        id: validStudentId,
        name: "Ethan Gabriel Rolloque",
        email: "ethan@example.com",
        level: 4,
        xp: 350,
        avatarUrl: null,
      },
    ]);
    (prisma.adminUser.findMany as jest.Mock).mockResolvedValue([]);

    const updated = await updateGuidanceAssignment(
      "6b0571f1304fac015eff7977",
      assignerId,
      Role.SUPERADMIN,
      { status: "RESOLVED" as any, resolutionNotes: "Done" },
    );

    expect((prisma as any).guidanceAssignment.update).toHaveBeenCalledWith(
      expect.not.objectContaining({ include: expect.anything() }),
    );
    expect(updated.status).toBe("RESOLVED");
    expect(updated.advisor).toBeNull();
    expect(updated.assignedBy).toBeNull();
  });

  it("getFailingStudents avoids nested advisor include and maps missing advisors to null", async () => {
    (prisma.user.findMany as jest.Mock).mockResolvedValue([
      {
        id: validStudentId,
        name: "Ethan Gabriel Rolloque",
        email: "ethan@example.com",
        examResults: [],
        mastery: [],
        guidanceAssignments: [
          {
            id: "6b0571f1304fac015eff7977",
            studentId: validStudentId,
            advisorId: deletedAdvisorId,
            status: "PENDING",
          },
        ],
      },
    ]);
    (prisma.subject.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.adminUser.findMany as jest.Mock).mockResolvedValue([]);

    const students = await getFailingStudents();

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.objectContaining({
          guidanceAssignments: true,
        }),
      }),
    );
    expect(students).toHaveLength(1);
    expect(students[0].activeGuidance?.advisor).toBeNull();
  });

  it("getStudentOutreachLogs handles deleted advisor accounts safely", async () => {
    (prisma as any).outreachLog.findMany.mockResolvedValue([
      {
        id: "6b0571f1304fac015eff7001",
        studentId: validStudentId,
        advisorId: deletedAdvisorId,
        subject: "Check-in",
        message: "Hello",
      },
    ]);
    (prisma.user.findMany as jest.Mock).mockResolvedValue([
      {
        id: validStudentId,
        name: "Ethan Gabriel Rolloque",
        email: "ethan@example.com",
      },
    ]);
    (prisma.adminUser.findMany as jest.Mock).mockResolvedValue([]);

    const logs = await getStudentOutreachLogs(validStudentId);

    expect((prisma as any).outreachLog.findMany).toHaveBeenCalledWith(
      expect.not.objectContaining({ include: expect.anything() }),
    );
    expect(logs).toHaveLength(1);
    expect(logs[0].advisor).toBeNull();
    expect(logs[0].student?.id).toBe(validStudentId);
  });

  it("game getStudentGuidanceAssignments hydrates advisor safely when deleted", async () => {
    (prisma as any).guidanceAssignment.findMany.mockResolvedValue([
      {
        id: "6b0571f1304fac015eff7977",
        studentId: validStudentId,
        advisorId: deletedAdvisorId,
        status: "PENDING",
      },
    ]);
    (prisma.adminUser.findMany as jest.Mock).mockResolvedValue([]);

    const req: any = { user: { id: validStudentId } };
    const json = jest.fn();
    const res: any = { status: jest.fn(() => ({ json })) };
    const next = jest.fn();

    await getStudentGuidanceAssignments(req, res, next);
    await new Promise((r) => setImmediate(r));

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 200,
        data: [
          expect.objectContaining({
            id: "6b0571f1304fac015eff7977",
            advisor: null,
          }),
        ],
      }),
    );
  });
});

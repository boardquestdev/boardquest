import './setup';
import { StudentService } from '../services/admin/student.service';
import { UserService } from '../services/admin/user.service';
import { assessmentService } from '../services/review-center/assessment.service';

describe('StudentService & UserService query optimizations', () => {
  const validStudentId = '6ae6eeb1a8de1ebac7eb346f';

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('StudentService.getAllStudents', () => {
    it('uses compact scalar projection and DB count without relation joins when mode="compact"', async () => {
      const mockDb: any = {
        user: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: validStudentId,
              email: 'stu@example.com',
              name: 'Stu Dent',
              level: 3,
              xp: 250,
              streak: 2,
              createdAt: new Date(),
            },
          ]),
          count: jest.fn().mockResolvedValue(42),
        },
        subject: { findMany: jest.fn() },
        $runCommandRaw: jest.fn(),
      };

      const svc = new StudentService(mockDb);
      const res = await svc.getAllStudents({ skip: 0, take: 1, mode: 'compact' });

      expect(res.pagination.total).toBe(42);
      expect(res.summary.total).toBe(42);
      expect(res.data).toHaveLength(1);
      expect(mockDb.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 1,
          select: expect.not.objectContaining({
            examResults: expect.anything(),
            questionAttempts: expect.anything(),
            userBadges: expect.anything(),
          }),
        })
      );
      expect(mockDb.subject.findMany).not.toHaveBeenCalled();
      expect(mockDb.$runCommandRaw).not.toHaveBeenCalled();
    });

    it('omits userBadges, studyPlans, and questionAttempts joins in mode="table" and aggregates attempts', async () => {
      const mockDb: any = {
        user: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: validStudentId,
              email: 'stu@example.com',
              name: 'Stu Dent',
              level: 2,
              xp: 100,
              streak: 1,
              createdAt: new Date(),
              achievements: [],
              mastery: [],
              examResults: [{ id: 'ex1', score: 80, total: 100, accuracy: 80, subject: 'Clinical Chemistry', timestamp: new Date() }],
              lessonCompletions: [],
              guidanceAssignments: [],
            },
          ]),
          count: jest.fn().mockResolvedValue(1),
        },
        subject: {
          findMany: jest.fn().mockResolvedValue([
            { id: 'sub1', name: 'Clinical Chemistry', weightPercent: 20, modules: [] },
          ]),
        },
        $runCommandRaw: jest.fn().mockResolvedValue({ cursor: { firstBatch: [] } }),
      };

      const svc = new StudentService(mockDb);
      const res = await svc.getAllStudents({ skip: 0, take: 25, mode: 'table', sortBy: 'academicStanding' });

      expect(res.data).toHaveLength(1);
      expect(res.data[0].academicStanding).toBe('FAILING'); // tested 1 subject, others 0%
      const selectArg = mockDb.user.findMany.mock.calls[0][0].select;
      expect(selectArg.userBadges).toBeUndefined();
      expect(selectArg.studyPlans).toBeUndefined();
      expect(selectArg.questionAttempts).toBeUndefined();
      expect(selectArg.guidanceAssignments.select.advisor).toBeUndefined();

      // Verifies UserSettings, StudyPlan, and UserQuestionAttempt aggregate were called
      const rawCommands = mockDb.$runCommandRaw.mock.calls.map((c: any[]) => Object.keys(c[0])[0]);
      expect(rawCommands).toContain('find');
      expect(rawCommands).toContain('aggregate');
    });

    it('uses Prisma orderBy [{ createdAt }, { id }] and DB skip/take by default and for sortBy="createdAt"', async () => {
      const mockDb: any = {
        user: {
          findMany: jest.fn().mockResolvedValue([]),
          count: jest.fn().mockResolvedValue(0),
        },
        subject: { findMany: jest.fn().mockResolvedValue([]) },
        $runCommandRaw: jest.fn().mockResolvedValue({ cursor: { firstBatch: [] } }),
      };

      const svc = new StudentService(mockDb);
      await svc.getAllStudents({ skip: 0, take: 25, mode: 'table' });

      expect(mockDb.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 25,
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        })
      );

      mockDb.user.findMany.mockClear();
      await svc.getAllStudents({ sortBy: 'createdAt', sortOrder: 'asc', skip: 0, take: 25, mode: 'table' });

      expect(mockDb.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 25,
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        })
      );
    });
  });

  describe('StudentService.getStudentById', () => {
    it('loads student profile without duplicate studyPlans/questionAttempts joins and passes preloadedCandidate', async () => {
      const mockCandidate = {
        id: 'cand-1',
        studentId: validStudentId,
        email: 'stu@example.com',
        companyName: 'Test RC',
      };
      const mockDb: any = {
        user: {
          findUnique: jest.fn().mockResolvedValue({
            id: validStudentId,
            email: 'stu@example.com',
            name: 'Stu Dent',
            password: 'secret',
            level: 4,
            xp: 400,
            streak: 3,
            createdAt: new Date(),
            mastery: [],
            achievements: [],
            examResults: [],
            lessonCompletions: [],
            userBadges: [],
            guidanceAssignments: [],
          }),
        },
        subject: {
          findMany: jest.fn().mockResolvedValue([]),
        },
        reviewCenterCandidate: {
          findFirst: jest.fn().mockResolvedValue(mockCandidate),
        },
        outreachLog: {
          findMany: jest.fn().mockResolvedValue([]),
        },
        $runCommandRaw: jest.fn().mockResolvedValue({ cursor: { firstBatch: [] } }),
      };

      const transcriptSpy = jest
        .spyOn(assessmentService, 'getCandidateScoreTranscript')
        .mockResolvedValue({ candidate: mockCandidate, scores: [], subjectAverages: [], boardExamSimulation: {} } as any);

      const svc = new StudentService(mockDb);
      const profile = await svc.getStudentById(validStudentId);

      expect(profile.id).toBe(validStudentId);
      expect((profile as any).password).toBeUndefined();

      const includeArg = mockDb.user.findUnique.mock.calls[0][0].include;
      expect(includeArg.studyPlans).toBeUndefined();
      expect(includeArg.questionAttempts).toBeUndefined();
      expect(includeArg.guidanceAssignments).toBe(true);

      expect(transcriptSpy).toHaveBeenCalledWith('cand-1', '', undefined, mockCandidate);
    });
  });

  describe('UserService.getAllUsers', () => {
    it('pushes limit down to DB take+1 and count when cursor is absent', async () => {
      const mockDb: any = {
        adminUser: {
          findFirst: jest.fn().mockResolvedValue({ id: 'sa-1', role: 'SUPERADMIN' }),
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'u1',
              employeeId: 'EMP-1',
              name: 'Alice',
              email: 'alice@example.com',
              role: 'TEACHER',
              phoneNumber: '09170000000',
              handledSubjectIds: [],
              handledSubjects: [],
              createdAt: new Date(),
            },
          ]),
          count: jest.fn().mockResolvedValue(15),
        },
        reviewCenterRepresentativeUser: {
          findMany: jest.fn().mockResolvedValue([]),
          count: jest.fn().mockResolvedValue(0),
        },
      };

      const svc = new UserService(mockDb);
      const res: any = await svc.getAllUsers({
        limit: 1,
        excludeExternal: true,
        requesterRole: 'SUPERADMIN',
      });

      expect(res.total).toBe(15);
      expect(res.users).toHaveLength(1);
      expect(mockDb.adminUser.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 2,
        })
      );
      expect(mockDb.reviewCenterRepresentativeUser.findMany).not.toHaveBeenCalled();
    });
  });
});

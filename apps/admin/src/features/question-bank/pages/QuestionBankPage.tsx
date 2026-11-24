import { useMemo } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Archive,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useQuestionBankFilterStore } from "@/store/QuestionBankStore";
import { useSubjectNavCategories } from "@/features/subjects";
import { useQuestionBank, type QuestionFilters } from "../api/useQuestionBank";
import { QuestionBankHeader } from "../components/header";
import QuestionList from "../components/list/QuestionList";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/reui/badge";

export default function QuestionBankPage() {
  const queryClient = useQueryClient();
  const { auth } = useAuth();
  const { isTeacher } = useRoleFlags();

  const currentUser = (auth as any)?.data?.user || (auth as any)?.user;
  const currentUserId =
    currentUser?.id ||
    currentUser?._id ||
    (auth as any)?.data?.id ||
    (auth as any)?.id;

  const {
    search,
    selectedCategory,
    selectedTopic,
    selectedDifficulty,
    selectedType,
    selectedStatus,
    setSelectedStatus,
    selectedCaseStudy,
  } = useQuestionBankFilterStore();

  const categoryParam =
    selectedCategory === "ALL" || !selectedCategory
      ? undefined
      : selectedCategory;

  // Subject navigation categories
  const {
    categories,
    getCategoryQuestionCount,
    totalAllQuestionsCount,
  } = useSubjectNavCategories();

  // Queries for live counts
  const { data: allQuestionsData } = useQuestionBank({
    category: categoryParam,
    limit: 1,
  });

  const { data: approvedData } = useQuestionBank({
    category: categoryParam,
    status: "APPROVED",
    authorId: isTeacher ? currentUserId : undefined,
    limit: 1,
  });

  const { data: pendingReviewData } = useQuestionBank({
    category: categoryParam,
    status: "PENDING_REVIEW",
    authorId: isTeacher ? currentUserId : undefined,
    limit: 1,
  });

  const { data: pendingRevisionData } = useQuestionBank({
    category: categoryParam,
    status: "PENDING_REVISION",
    authorId: isTeacher ? currentUserId : undefined,
    limit: 1,
  });

  const { data: draftData } = useQuestionBank({
    category: categoryParam,
    status: "DRAFT",
    authorId: isTeacher ? currentUserId : undefined,
    limit: 1,
  });

  const allCount = allQuestionsData?.total ?? totalAllQuestionsCount ?? 0;
  const approvedCount = approvedData?.total ?? 0;
  const pendingCount = pendingReviewData?.total ?? 0;
  const needsRevisionCount = pendingRevisionData?.total ?? 0;
  const draftsCount = draftData?.total ?? 0;
  const archivedCount = 0;

  const isArchived = selectedStatus === "ARCHIVED";

  // Filters passed down to QuestionList
  const filters: QuestionFilters = useMemo(() => {
    let statusParam: string | undefined = undefined;
    if (selectedStatus === "APPROVED") {
      statusParam = "APPROVED";
    } else if (
      selectedStatus === "PENDING_REVIEW" ||
      selectedStatus === "PENDING"
    ) {
      statusParam = "PENDING_REVIEW";
    } else if (
      selectedStatus === "PENDING_REVISION" ||
      selectedStatus === "NEEDS_REVISION"
    ) {
      statusParam = "PENDING_REVISION";
    } else if (selectedStatus === "DRAFT") {
      statusParam = "DRAFT";
    }

    return {
      search,
      category: categoryParam,
      topic:
        selectedTopic && selectedTopic !== "ALL" ? selectedTopic : undefined,
      difficulty: selectedDifficulty,
      type: selectedType,
      status: statusParam,
      isCaseStudy:
        selectedCaseStudy === "YES"
          ? "true"
          : selectedCaseStudy === "NO"
            ? "false"
            : undefined,
      authorId:
        isTeacher &&
        (selectedStatus === "APPROVED" ||
          selectedStatus === "PENDING_REVISION" ||
          selectedStatus === "NEEDS_REVISION" ||
          selectedStatus === "PENDING_REVIEW" ||
          selectedStatus === "PENDING" ||
          selectedStatus === "DRAFT")
          ? currentUserId
          : undefined,
    };
  }, [
    search,
    categoryParam,
    selectedTopic,
    selectedDifficulty,
    selectedType,
    selectedStatus,
    selectedCaseStudy,
    isTeacher,
    currentUserId,
  ]);

  const activeCategoryObj = categories.find((c: any) => c.id === selectedCategory);
  const activeCategoryName = activeCategoryObj?.name || "All Subjects";

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["questions"] });
    queryClient.invalidateQueries({ queryKey: ["subjectCategories"] });
  };

  return (
    <div className="flex flex-col gap-6 w-full min-h-full font-sans bg-background text-foreground pb-12 p-4 md:p-6">
      {/* Page Header matching UserHeader */}
      <QuestionBankHeader
        title="All Questions"
        description="Browse, filter, and manage evaluation questions across all subjects."
        totalCount={allCount}
        selectedCategory={selectedCategory}
        categoryName={activeCategoryName}
        selectedCaseStudy={selectedCaseStudy}
        totalApprovedCount={approvedData?.total ?? (isTeacher ? 0 : totalAllQuestionsCount)}
        onQuestionCreated={handleRefresh}
      />

      {/* Question Bank Directory Surface: Line Tabs + Integrated DataGrid Frame */}
      <div className="flex flex-col gap-3">
        {/* Navigation Tabs: Line variant matching Users line tabs */}
        <div className="flex items-center justify-between">
          <Tabs
            value={selectedStatus || "ALL"}
            onValueChange={(val) => setSelectedStatus(val)}
          >
            <TabsList variant="line" className="h-9">
              <TabsTrigger
                value="ALL"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <BookOpen className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>All Questions</span>
                <Badge variant="secondary">
                  {allCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="APPROVED"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Approved</span>
                <Badge variant="secondary">
                  {approvedCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="PENDING_REVIEW"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Clock className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Pending Review</span>
                <Badge variant="secondary">
                  {pendingCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="PENDING_REVISION"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <AlertCircle className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Needs Revision</span>
                <Badge variant="secondary">
                  {needsRevisionCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="DRAFT"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <FileText className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Drafts</span>
                <Badge variant="secondary">
                  {draftsCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="ARCHIVED"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Archive className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Archived</span>
                <Badge variant="secondary">
                  {archivedCount}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Unified ReUI DataGrid Frame with Integrated Toolbar, Table, and Footer */}
        <QuestionList
          filters={filters}
          categories={categories}
          totalQuestionsCount={totalAllQuestionsCount}
          getQuestionCount={getCategoryQuestionCount}
          isBankView={selectedStatus === "APPROVED"}
          overrideQuestions={isArchived ? [] : undefined}
          isLoadingOverride={isArchived ? false : undefined}
        />
      </div>
    </div>
  );
}

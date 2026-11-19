import React, { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardHeader,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  LayoutGrid,
  List,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
  SlidersHorizontal,
  MoreHorizontal,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

import useAuth from "@/hooks/useAuth";
import { useConfirm, showFeedback } from "@/components/modal";
import { useQuestionBankFilterStore } from "@/store/QuestionBankStore";
import DataTablePagination from "@/components/custom/pagination/DataTablePagination";
import {
  useCategoryDetail,
  useUpdateCategory,
  useLearningModules,
  useTopics,
  useCreateTopic,
  useUpdateTopic,
  useDeleteTopic,
  type Topic,
} from "@/features/question-bank";

import SubjectHeader from "../components/subject-details/SubjectHeader";
import EditSubjectModal from "../components/subject-details/EditSubjectModal";
import {
  SubjectTopicsTable,
  SubjectTopicsSearchFiltersBar,
  SubjectTopicsEmpty,
} from "../components/subject-topics-table";

type TopicSortKey =
  | "name-asc"
  | "name-desc"
  | "questions-high"
  | "questions-low"
  | "newest";

// Create Topic Dialog matching CreateCategoryDialog but without icon picker
interface CreateTopicDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryName?: string;
  isPending?: boolean;
  onCreateTopic: (name: string) => Promise<void>;
}

function CreateTopicDialog({
  open,
  onOpenChange,
  categoryName = "Subject",
  isPending = false,
  onCreateTopic,
}: CreateTopicDialogProps) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (!open) {
      setName("");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    await onCreateTopic(clean);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-card rounded-md p-6 border border-border shadow-xl max-w-md text-foreground font-sans">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader className="text-left space-y-2">
            <div className="flex flex-row items-center gap-3">
              <div className="p-2.5 bg-primary/10 text-primary rounded-md border border-primary/15 shrink-0">
                <Plus size={20} className="stroke-[2.5]" />
              </div>
              <AlertDialogTitle className="text-base font-bold text-foreground">
                Create Curriculum Topic
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Add a new evaluation topic to the curriculum library for{" "}
              {categoryName}.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="py-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">
                Topic Name *
              </Label>
              <Input
                type="text"
                required
                autoFocus
                placeholder="e.g. Clinical Enzymology, Blood Gases"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
                className="h-10 bg-muted/40 border border-border rounded-md focus-visible:ring-2 focus-visible:ring-ring/20 text-xs text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <AlertDialogFooter className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <AlertDialogCancel
              type="button"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="rounded-md bg-muted hover:bg-accent text-foreground border-border text-xs font-semibold px-4 h-9 cursor-pointer"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="submit"
              disabled={!name.trim() || isPending}
              className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold px-4 h-9 shadow-2xs cursor-pointer flex items-center gap-1.5"
            >
              {isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Plus size={14} />
              )}
              Create Topic
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface EditTopicDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: Topic | null;
  categoryName?: string;
  isPending?: boolean;
  onUpdateTopic: (topicId: string, name: string) => Promise<void>;
}

function EditTopicDialog({
  open,
  onOpenChange,
  topic,
  categoryName = "Subject",
  isPending = false,
  onUpdateTopic,
}: EditTopicDialogProps) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (topic) {
      setName(topic.name);
    }
  }, [topic]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic?.id) return;
    const clean = name.trim();
    if (!clean) return;
    await onUpdateTopic(topic.id, clean);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-card rounded-md p-6 border border-border shadow-xl max-w-md text-foreground font-sans">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader className="text-left space-y-2">
            <div className="flex flex-row items-center gap-3">
              <div className="p-2.5 bg-primary/10 text-primary rounded-md border border-primary/15 shrink-0">
                <Pencil size={20} className="stroke-[2.5]" />
              </div>
              <AlertDialogTitle className="text-base font-bold text-foreground">
                Rename Curriculum Topic
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Update the name for this evaluation topic in {categoryName}.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="py-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">
                Topic Name *
              </Label>
              <Input
                type="text"
                required
                autoFocus
                placeholder="Topic name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
                className="h-10 bg-muted/40 border border-border rounded-md focus-visible:ring-2 focus-visible:ring-ring/20 text-xs text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <AlertDialogFooter className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <AlertDialogCancel
              type="button"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="rounded-md bg-muted hover:bg-accent text-foreground border-border text-xs font-semibold px-4 h-9 cursor-pointer"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="submit"
              disabled={!name.trim() || isPending || name.trim() === topic?.name}
              className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold px-4 h-9 shadow-2xs cursor-pointer flex items-center gap-1.5"
            >
              {isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function SubjectTopicsPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { confirm } = useConfirm();

  const currentUserRole =
    (auth as any)?.data?.user?.role ||
    (auth as any)?.user?.role ||
    (auth as any)?.role;
  const canManageSubject =
    !currentUserRole ||
    currentUserRole === "SUPERADMIN" ||
    currentUserRole === "DEAN" ||
    currentUserRole === "TEAMLEAD";
  const canManageTopics = canManageSubject || currentUserRole === "TEACHER";

  // Category and Modules data
  const { data: category, isLoading: isCategoryLoading } =
    useCategoryDetail(categoryId);
  const { data: modules = [] } = useLearningModules(categoryId || null);
  const updateCategoryMutation = useUpdateCategory();

  // Topics queries and mutations
  const { data: topics = [], isLoading: isTopicsLoading } =
    useTopics(categoryId);
  const createTopicMutation = useCreateTopic(categoryId);
  const updateTopicMutation = useUpdateTopic(categoryId);
  const deleteTopicMutation = useDeleteTopic(categoryId);

  // Store for Question Bank redirection
  const { setSelectedCategory, setSelectedTopic, setSearch } = useQuestionBankFilterStore();

  // Local state
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<TopicSortKey>("name-asc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [pageSize, setPageSize] = useState<number>(6);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddTopicModalOpen, setIsAddTopicModalOpen] = useState(false);

  // Selection & Modal Edit state
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);

  // Edit Subject modal state
  const [isEditSubjectOpen, setIsEditSubjectOpen] = useState(false);
  const [editSubjectName, setEditSubjectName] = useState("");
  const [editSubjectIcon, setEditSubjectIcon] = useState("BookOpen");

  // Summary Metrics calculations
  const totalTopicsCount = topics.length;
  const totalQuestionsMapped = useMemo(() => {
    return topics.reduce((acc, t) => acc + (t.questionCount || 0), 0);
  }, [topics]);

  const topicsWithQuestionsCount = useMemo(() => {
    return topics.filter((t) => (t.questionCount || 0) > 0).length;
  }, [topics]);

  const coveragePercent =
    totalTopicsCount > 0
      ? Math.round((topicsWithQuestionsCount / totalTopicsCount) * 100)
      : 0;

  // Filtered & Sorted Topics
  const processedTopics = useMemo(() => {
    let list = [...topics];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((t) => t.name.toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      switch (sortOption) {
        case "name-asc":
          return a.name.localeCompare(b.name, undefined, {
            sensitivity: "base",
          });
        case "name-desc":
          return b.name.localeCompare(a.name, undefined, {
            sensitivity: "base",
          });
        case "questions-high":
          return (b.questionCount || 0) - (a.questionCount || 0);
        case "questions-low":
          return (a.questionCount || 0) - (b.questionCount || 0);
        case "newest":
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
        default:
          return 0;
      }
    });

    return list;
  }, [topics, searchQuery, sortOption]);

  // Pagination calculation
  const total = processedTopics.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasNextPage = currentPage < totalPages;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedTopics = processedTopics.slice(
    startIndex,
    startIndex + pageSize,
  );

  // Guard against currentPage out of bounds after deletion/filtering/pageSize change
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handleNextPage = () => {
    if (hasNextPage) setCurrentPage((p) => p + 1);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handlePageSelect = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleSortChange = (val: TopicSortKey) => {
    setSortOption(val);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  // Handlers
  const handleOpenEditSubject = () => {
    if (!category) return;
    setEditSubjectName(category.name);
    setEditSubjectIcon(category.icon || "BookOpen");
    setIsEditSubjectOpen(true);
  };

  const handleUpdateSubjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || !editSubjectName.trim()) return;

    updateCategoryMutation.mutate(
      {
        categoryId,
        name: editSubjectName.trim(),
        icon: editSubjectIcon,
      },
      {
        onSuccess: () => setIsEditSubjectOpen(false),
      },
    );
  };

  const handleCreateTopicModal = async (cleanName: string) => {
    if (topics.some((t) => t.name.toLowerCase() === cleanName.toLowerCase())) {
      showFeedback.error(
        `Topic "${cleanName}" already exists for this subject.`,
      );
      return;
    }

    try {
      await createTopicMutation.mutateAsync({ name: cleanName });
      setIsAddTopicModalOpen(false);
      setCurrentPage(1);
    } catch {
      // Handled in mutation hook
    }
  };

  const handleSelectAllTopics = (checked: boolean) => {
    if (!checked) {
      setSelectedTopicIds([]);
    } else {
      setSelectedTopicIds(paginatedTopics.map((t) => t.id));
    }
  };

  const handleSelectTopic = (id: string, checked: boolean) => {
    setSelectedTopicIds((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const handleBulkDeleteTopics = async () => {
    if (selectedTopicIds.length === 0) return;
    const count = selectedTopicIds.length;
    const confirmed = await confirm({
      title: `Delete ${count} Topics`,
      description: `Are you sure you want to delete ${count} selected topic${count > 1 ? "s" : ""}? They will be unlinked from existing questions.`,
      variant: "destructive",
      confirmText: `Delete ${count} Topic${count > 1 ? "s" : ""}`,
    });
    if (!confirmed) return;

    try {
      for (const id of selectedTopicIds) {
        await deleteTopicMutation.mutateAsync(id);
      }
      setSelectedTopicIds([]);
    } catch {
      // Handled in mutation hook
    }
  };

  const handleUpdateTopicModal = async (topicId: string, cleanName: string) => {
    try {
      await updateTopicMutation.mutateAsync({ id: topicId, name: cleanName });
      setEditingTopic(null);
    } catch {
      // Handled in hook
    }
  };

  const handleDeleteTopic = async (topic: Topic) => {
    const questionsCount = topic.questionCount || 0;
    const confirmed = await confirm({
      title: "Delete Topic",
      description: (
        <div className="space-y-2 text-xs">
          <p>
            Are you sure you want to delete topic{" "}
            <strong className="text-foreground">"{topic.name}"</strong>?
          </p>
          {questionsCount > 0 && (
            <p className="p-2 bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 rounded-md">
              Warning: <strong>{questionsCount} questions</strong> are currently
              mapped to this topic. Questions will remain but will need to be
              re-tagged.
            </p>
          )}
        </div>
      ),
      variant: "destructive",
      confirmText: "Delete Topic",
    });

    if (!confirmed) return;

    try {
      await deleteTopicMutation.mutateAsync(topic.id);
    } catch {
      // Handled in hook
    }
  };

  const handleViewQuestionsForTopic = (topicName: string) => {
    if (categoryId) {
      setSelectedCategory(categoryId);
    }
    setSelectedTopic(topicName);
    setSearch("");
    navigate("/question-bank");
  };

  const handleTabChange = (tab: "overview" | "questions" | "modules" | "topics") => {
    if (tab === "overview") {
      navigate(`/subject-management/${categoryId}`);
    } else if (tab === "questions") {
      navigate(`/subject-management/${categoryId}?tab=questions`);
    } else if (tab === "modules") {
      navigate(`/subject-management/${categoryId}?tab=modules`);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground animate-in fade-in duration-200">
      {/* Top Header & Standard Navigation Bar */}
      <SubjectHeader
        category={category}
        categoryId={categoryId}
        isCategoryLoading={isCategoryLoading}
        canManage={canManageSubject}
        activeTab="topics"
        totalQuestions={
          typeof category?._count?.questions === "number"
            ? category._count.questions
            : typeof category?.questionCount === "number"
            ? category.questionCount
            : Array.isArray(category?.questions)
            ? category.questions.length
            : 0
        }
        modulesCount={modules.length}
        topicsCount={topics.length}
        onTabChange={handleTabChange}
        onOpenEditSubject={handleOpenEditSubject}
        onBackNav={() =>
          window.history.length > 1
            ? navigate(-1)
            : navigate(`/subject-management/${categoryId}`)
        }
      />

      {/* Main Content Area */}
      {isCategoryLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-40 w-full rounded-md" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Topics KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 font-sans">
            {/* Total Topics */}
            <Card
              size="sm"
              className="group relative hover:border-foreground/20 transition-colors cursor-pointer flex flex-col justify-between p-4"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                    <Bookmark className="size-3.5 stroke-[2]" aria-hidden="true" />
                  </div>
                  <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                    Total Topics
                  </CardDescription>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={(e) => e.stopPropagation()}
                      className="text-muted-foreground/60 hover:text-foreground shrink-0 cursor-pointer"
                      aria-label="Options for Total Topics"
                    >
                      <MoreHorizontal className="size-3.5" aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem className="gap-2 text-xs cursor-pointer">
                      <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                      <span>Curriculum catalog</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>

              <CardContent className="p-0 space-y-1">
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                  {totalTopicsCount >= 0 && totalTopicsCount < 10
                    ? `0${totalTopicsCount}`
                    : totalTopicsCount.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground truncate leading-tight">
                  Curriculum catalog
                </p>
              </CardContent>
            </Card>

            {/* Questions Mapped */}
            <Card
              size="sm"
              onClick={() => navigate("/question-bank")}
              className="group relative hover:border-foreground/20 transition-colors cursor-pointer flex flex-col justify-between p-4"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                    <HelpCircle className="size-3.5 stroke-[2]" aria-hidden="true" />
                  </div>
                  <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                    Questions Mapped
                  </CardDescription>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={(e) => e.stopPropagation()}
                      className="text-muted-foreground/60 hover:text-foreground shrink-0 cursor-pointer"
                      aria-label="Options for Questions Mapped"
                    >
                      <MoreHorizontal className="size-3.5" aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem
                      onClick={() => navigate("/question-bank")}
                      className="gap-2 text-xs cursor-pointer"
                    >
                      <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                      <span>Question Bank</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>

              <CardContent className="p-0 space-y-1">
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                  {totalQuestionsMapped >= 0 && totalQuestionsMapped < 10
                    ? `0${totalQuestionsMapped}`
                    : totalQuestionsMapped.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground truncate leading-tight">
                  In question repository
                </p>
              </CardContent>
            </Card>

            {/* Catalog Coverage */}
            <Card
              size="sm"
              className="group relative hover:border-foreground/20 transition-colors cursor-pointer flex flex-col justify-between p-4"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                    <CheckCircle2 className="size-3.5 stroke-[2]" aria-hidden="true" />
                  </div>
                  <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                    Catalog Coverage
                  </CardDescription>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={(e) => e.stopPropagation()}
                      className="text-muted-foreground/60 hover:text-foreground shrink-0 cursor-pointer"
                      aria-label="Options for Catalog Coverage"
                    >
                      <MoreHorizontal className="size-3.5" aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem className="gap-2 text-xs cursor-pointer">
                      <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                      <span>{topicsWithQuestionsCount} of {totalTopicsCount} topics tagged</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>

              <CardContent className="p-0 space-y-1">
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                  {coveragePercent}%
                </div>
                <p className="text-xs text-muted-foreground truncate leading-tight">
                  {topicsWithQuestionsCount} of {totalTopicsCount} topics tagged
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Topics Datagrid Frame: Dynamic Toolbar + Table / Grid + Integrated Pagination */}
          <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
            <SubjectTopicsSearchFiltersBar
              searchTerm={searchQuery}
              onSearchChange={handleSearchChange}
              sortOption={sortOption}
              onSortChange={(val) => handleSortChange(val as TopicSortKey)}
              onResetFilters={() => handleSearchChange("")}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              selectedCount={selectedTopicIds.length}
              onClearSelection={() => setSelectedTopicIds([])}
              onBulkDelete={handleBulkDeleteTopics}
              canManage={canManageTopics}
              isDeletePending={deleteTopicMutation.isPending}
              onAddTopic={() => setIsAddTopicModalOpen(true)}
            />

            {viewMode === "list" ? (
              <SubjectTopicsTable
                topics={paginatedTopics}
                isLoading={isTopicsLoading}
                isError={false}
                categoryName={category?.name || "Subject"}
                canManage={canManageTopics}
                selectedTopicIds={selectedTopicIds}
                onSelectAll={handleSelectAllTopics}
                onSelectTopic={handleSelectTopic}
                onViewQuestions={(t) => handleViewQuestionsForTopic(t.name)}
                onEditTopic={(t) => setEditingTopic(t)}
                onDeleteTopic={handleDeleteTopic}
                onResetFilters={() => handleSearchChange("")}
                onAddTopic={() => setIsAddTopicModalOpen(true)}
                pagination={
                  processedTopics.length > 0 && (
                    <DataTablePagination
                      currentPage={currentPage}
                      hasNextPage={hasNextPage}
                      hasPreviousPage={currentPage > 1}
                      onNext={handleNextPage}
                      onPrevious={handlePreviousPage}
                      onPageSelect={handlePageSelect}
                      totalPages={totalPages}
                      totalItems={processedTopics.length}
                      pageSize={pageSize}
                      pageSizeOptions={[6, 12, 24, 48]}
                      onPageSizeChange={handlePageSizeChange}
                      itemLabel="topics"
                      variant="table-footer"
                    />
                  )
                }
              />
            ) : (
              /* Grid View Mode */
              <div className="p-4 flex flex-col gap-4">
                {isTopicsLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <Skeleton key={idx} className="h-28 w-full rounded-md" />
                    ))}
                  </div>
                ) : processedTopics.length === 0 ? (
                  <SubjectTopicsEmpty
                    onResetFilters={() => handleSearchChange("")}
                    onAddTopic={() => setIsAddTopicModalOpen(true)}
                    canManage={canManageTopics}
                  />
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {paginatedTopics.map((topic) => {
                        const questionsCount = topic.questionCount || 0;

                        return (
                          <Card
                            key={topic.id}
                            className="p-3.5 bg-card border border-border/80 hover:border-emerald-500/40 rounded-md shadow-2xs hover:shadow-xs transition-colors flex flex-col justify-between gap-3 group text-left"
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <div className="size-7 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                                    <Bookmark size={14} className="stroke-[2.2]" />
                                  </div>
                                  <h3
                                    className="text-xs font-bold text-foreground truncate tracking-tight"
                                    title={topic.name}
                                  >
                                    {topic.name}
                                  </h3>
                                </div>

                                <Badge
                                  variant={
                                    questionsCount > 0 ? "secondary" : "outline"
                                  }
                                  className="text-[10px] font-semibold px-2 py-0 shrink-0"
                                >
                                  {questionsCount}{" "}
                                  {questionsCount === 1 ? "Question" : "Questions"}
                                </Badge>
                              </div>

                              <div className="flex items-center gap-2 text-[10.5px] text-muted-foreground">
                                <span className="truncate max-w-[150px]">
                                  {category?.name || "Subject"}
                                </span>
                                {topic.createdAt && (
                                  <>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                      <Clock size={10} />{" "}
                                      {formatDate(topic.createdAt)}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  handleViewQuestionsForTopic(topic.name)
                                }
                                className="h-7 px-2 text-[11px] font-semibold text-primary hover:bg-primary/10 gap-1 cursor-pointer"
                                title="View questions in Question Bank"
                              >
                                <HelpCircle size={12} />
                                <span>View Questions</span>
                              </Button>

                              {canManageTopics && (
                                <div className="flex items-center gap-0.5">
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => setEditingTopic(topic)}
                                    className="size-7 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md cursor-pointer"
                                    title="Rename topic"
                                  >
                                    <Pencil size={12} />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleDeleteTopic(topic)}
                                    disabled={deleteTopicMutation.isPending}
                                    className="size-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md cursor-pointer"
                                    title="Delete topic"
                                  >
                                    <Trash2 size={12} />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </Card>
                        );
                      })}
                    </div>

                    {/* Standardized Card Pagination */}
                    <DataTablePagination
                      currentPage={currentPage}
                      hasNextPage={hasNextPage}
                      hasPreviousPage={currentPage > 1}
                      onNext={handleNextPage}
                      onPrevious={handlePreviousPage}
                      onPageSelect={handlePageSelect}
                      totalPages={totalPages}
                      totalItems={processedTopics.length}
                      pageSize={pageSize}
                      pageSizeOptions={[6, 12, 24, 48]}
                      onPageSizeChange={handlePageSizeChange}
                      itemLabel="topics"
                      variant="card"
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Topic Dialog */}
      {canManageTopics && (
        <EditTopicDialog
          open={Boolean(editingTopic)}
          onOpenChange={(open) => !open && setEditingTopic(null)}
          topic={editingTopic}
          categoryName={category?.name}
          isPending={updateTopicMutation.isPending}
          onUpdateTopic={handleUpdateTopicModal}
        />
      )}

      {/* Create Topic Dialog (matching CreateCategoryDialog without icons) */}
      {canManageTopics && (
        <CreateTopicDialog
          open={isAddTopicModalOpen}
          onOpenChange={setIsAddTopicModalOpen}
          categoryName={category?.name}
          isPending={createTopicMutation.isPending}
          onCreateTopic={handleCreateTopicModal}
        />
      )}

      {/* Edit Subject Modal */}
      {canManageSubject && (
        <EditSubjectModal
          isOpen={isEditSubjectOpen}
          onOpenChange={setIsEditSubjectOpen}
          subjectName={editSubjectName}
          onSubjectNameChange={setEditSubjectName}
          subjectIcon={editSubjectIcon}
          onSubjectIconChange={setEditSubjectIcon}
          isSubmitting={updateCategoryMutation.isPending}
          onSubmit={handleUpdateSubjectSubmit}
        />
      )}
    </div>
  );
}

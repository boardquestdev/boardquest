import React, { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import useAuth from "@/hooks/useAuth";
import useRoleFlags from "@/hooks/useRoleFlags";
import {
  useCategoryDetail,
  useUpdateCategory,
  useLearningModules,
  useCreateLearningModule,
  useUpdateLearningModule,
  useDeleteLearningModule,
  useTopics,
  type LearningModule,
} from "@/features/subjects";

import SubjectHeader from "../components/subject-details/SubjectHeader";
import SubjectTabs from "../components/subject-details/SubjectTabs";
import SubjectOverviewTab from "../components/subject-details/SubjectOverviewTab";
import SubjectQuestionsTab from "../components/subject-details/SubjectQuestionsTab";
import SubjectModulesTab from "../components/subject-details/SubjectModulesTab";
import EditSubjectModal from "../components/subject-details/EditSubjectModal";
import {
  AddModuleModal,
  EditModuleModal,
  DeleteModuleModal,
} from "../components/subject-details/ModuleModals";

export default function SubjectDetailsPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { auth } = useAuth();

  const currentUserRole =
    (auth as any)?.data?.user?.role || (auth as any)?.user?.role || (auth as any)?.role;
  const { isTeacher, isSubjectAssigned } = useRoleFlags();
  const isAssignedTeacher =
    isTeacher && categoryId ? isSubjectAssigned(categoryId) : false;
  const canManageSubject =
    !currentUserRole ||
    currentUserRole === "SUPERADMIN" ||
    currentUserRole === "DEAN" ||
    currentUserRole === "TEAMLEAD";
  const canManageQuestions = canManageSubject || isAssignedTeacher;
  const canManageModules =
    canManageSubject || currentUserRole === "TEACHER";

  const tabParam = searchParams.get("tab");
  const activeTab: "questions" | "modules" | "topics" =
    tabParam === "modules"
      ? "modules"
      : "questions";

  // Subject Audit & Handlers Toggle State
  const [showAuditAndHandlers, setShowAuditAndHandlers] = useState(false);

  // Category Hooks
  const { data: category, isLoading: isCategoryLoading } = useCategoryDetail(categoryId);
  const updateCategoryMutation = useUpdateCategory();

  // Topics Hook
  const { data: topics = [] } = useTopics(categoryId || null);

  // Learning Modules Hooks
  const { data: modules = [], isLoading: isModulesLoading } =
    useLearningModules(categoryId || null);
  const createModuleMutation = useCreateLearningModule(categoryId || null);
  const updateModuleMutation = useUpdateLearningModule(categoryId || null);
  const deleteModuleMutation = useDeleteLearningModule(categoryId || null);

  const handlersList =
    Array.isArray(category?.handlers) && category.handlers.length > 0
      ? category.handlers.filter(
          (h: any) => String(h.role || "").toUpperCase() === "TEACHER"
        )
      : [];

  const handlersCount =
    handlersList.length > 0
      ? handlersList.length
      : Array.isArray(category?.handlerIds)
      ? category.handlerIds.length
      : 0;

  const handleToggleAuditAndHandlers = (pressed: boolean) => {
    setShowAuditAndHandlers(pressed);
    if (pressed && activeTab !== "questions") {
      handleTabChange("questions");
    }
  };

  const handleTabChange = (tab: "questions" | "modules" | "topics" | "overview") => {
    if (tab === "topics") {
      navigate(`/subject-management/${categoryId}/topics`);
      return;
    }
    const targetTab = tab === "overview" ? "questions" : tab;
    if (targetTab === activeTab) return;
    if (targetTab === "questions") {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("tab");
      setSearchParams(newParams);
    } else {
      setSearchParams({ tab: targetTab });
    }
  };

  // Module Modal States
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<LearningModule | null>(null);
  const [deletingModule, setDeletingModule] = useState<LearningModule | null>(null);

  // Subject Edit Modal State
  const [isEditSubjectOpen, setIsEditSubjectOpen] = useState(false);
  const [editSubjectName, setEditSubjectName] = useState("");
  const [editSubjectIcon, setEditSubjectIcon] = useState("BookOpen");
  const [editSubjectWeight, setEditSubjectWeight] = useState<number | string>(20);

  const totalQuestions =
    typeof category?._count?.questions === "number"
      ? category._count.questions
      : typeof category?.questionCount === "number"
      ? category.questionCount
      : Array.isArray(category?.questions)
      ? category.questions.length
      : 0;

  const handleOpenEditSubject = () => {
    if (!category) return;
    setEditSubjectName(category.name);
    setEditSubjectIcon(category.icon || "BookOpen");
    setEditSubjectWeight(category.weightPercent ?? 20);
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
        weightPercent: Number(editSubjectWeight) || 0,
      },
      {
        onSuccess: () => setIsEditSubjectOpen(false),
      }
    );
  };

  const handleCreateModuleSubmit = async (data: {
    title: string;
    description?: string;
    fileUrls?: string[];
  }) => {
    await createModuleMutation.mutateAsync({
      title: data.title,
      description: data.description,
      fileUrls: data.fileUrls,
      order: modules.length + 1,
    });
  };

  const handleUpdateModuleSubmit = async (
    moduleId: string,
    data: {
      title: string;
      description?: string;
      fileUrls?: string[];
    }
  ) => {
    await updateModuleMutation.mutateAsync({
      moduleId,
      data,
    });
  };

  const handleDeleteModuleConfirm = () => {
    if (!deletingModule) return;
    deleteModuleMutation.mutate(deletingModule.id, {
      onSuccess: () => setDeletingModule(null),
    });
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
      return "Invalid date";
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground animate-in fade-in duration-200">
      {/* Top Header & Breadcrumb Bar */}
      <SubjectHeader
        category={category}
        categoryId={categoryId}
        isCategoryLoading={isCategoryLoading}
        canManage={canManageSubject}
        showAuditAndHandlers={showAuditAndHandlers}
        handlersCount={handlersCount}
        onToggleAuditAndHandlers={handleToggleAuditAndHandlers}
        onOpenEditSubject={handleOpenEditSubject}
        onBackNav={() =>
          window.history.length > 1
            ? navigate(-1)
            : navigate("/subject-management")
        }
      />

      {/* Key Metric Cards & Collapsible Audit/Handlers - ABOVE the tabs */}
      <SubjectOverviewTab
        category={category}
        totalQuestions={totalQuestions}
        topicsCount={topics.length}
        modulesCount={modules.length}
        formatDate={formatDate}
        showAuditAndHandlers={showAuditAndHandlers}
        onToggleAuditAndHandlers={setShowAuditAndHandlers}
        isLoading={isCategoryLoading}
        onNavigateQuestionsTab={() => {
          if (activeTab !== "questions") {
            handleTabChange("questions");
          }
          const el = document.getElementById("subject-questions-section");
          el?.scrollIntoView({ behavior: "smooth" });
        }}
        onNavigateTopics={() => navigate(`/subject-management/${categoryId}/topics`)}
        onNavigateModulesTab={() => handleTabChange("modules")}
      />

      {/* Tabs & Content Section */}
      <div className="flex flex-col gap-4 w-full">
        {/* Navigation Tabs Bar */}
        <SubjectTabs
          activeTab={activeTab}
          totalQuestions={totalQuestions}
          modulesCount={modules.length}
          topicsCount={topics.length}
          onTabChange={handleTabChange}
        />

        {/* Tab Content */}
        {isCategoryLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-52 w-full rounded-md" />
          </div>
        ) : activeTab === "questions" ? (
          <div id="subject-questions-section" className="w-full">
            <SubjectQuestionsTab
              categoryId={categoryId || ""}
              categoryName={category?.name || "Subject"}
              totalQuestions={totalQuestions}
              canManage={canManageQuestions}
            />
          </div>
        ) : (
          <SubjectModulesTab
            category={category}
            modules={modules}
            isModulesLoading={isModulesLoading}
            canManage={canManageModules}
            onAddModule={() => setIsAddModuleOpen(true)}
            onEditModule={setEditingModule}
            onDeleteModule={setDeletingModule}
          />
        )}
      </div>

      {/* Edit Subject Modal */}
      {canManageSubject && (
        <EditSubjectModal
          isOpen={isEditSubjectOpen}
          onOpenChange={setIsEditSubjectOpen}
          subjectName={editSubjectName}
          onSubjectNameChange={setEditSubjectName}
          subjectIcon={editSubjectIcon}
          onSubjectIconChange={setEditSubjectIcon}
          subjectWeight={editSubjectWeight}
          onSubjectWeightChange={setEditSubjectWeight}
          isSubmitting={updateCategoryMutation.isPending}
          onSubmit={handleUpdateSubjectSubmit}
        />
      )}

      {/* Add Module Modal */}
      {canManageModules && (
        <AddModuleModal
          isOpen={isAddModuleOpen}
          onOpenChange={setIsAddModuleOpen}
          categoryName={category?.name}
          isPending={createModuleMutation.isPending}
          onSubmitModule={handleCreateModuleSubmit}
        />
      )}

      {/* Edit Module Modal */}
      {canManageModules && (
        <EditModuleModal
          editingModule={editingModule}
          onOpenChange={(open) => !open && setEditingModule(null)}
          isPending={updateModuleMutation.isPending}
          onUpdateModule={handleUpdateModuleSubmit}
        />
      )}

      {/* Delete Module Dialog */}
      {canManageModules && (
        <DeleteModuleModal
          deletingModule={deletingModule}
          onOpenChange={(open: boolean) => !open && setDeletingModule(null)}
          isPending={deleteModuleMutation.isPending}
          onConfirm={handleDeleteModuleConfirm}
        />
      )}
    </div>
  );
}

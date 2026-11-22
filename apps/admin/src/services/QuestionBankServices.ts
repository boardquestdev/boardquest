import { useBulkUploadQuestionStore, useExtractedQuestionsStore } from "@/store/QuestionBankStore";
import { useQuestionListStore } from "@/store/QuestionListStore";
import { showFeedback } from "@/components/modal";
import { createProgressToast } from "@/utils/toast";
import { queryClient } from "@/lib/queryClient";

export const downloadSampleCSV = () => {
  const csvContent =
    "data:text/csv;charset=utf-8,Subject,Topic,Question,Choice A,Choice B,Choice C,Choice D,Correct Answer,Type,Difficulty,Feedback\n" +
    '"Clinical Chemistry","Acid-Base Balance","What is the normal arterial blood pH range in healthy adults?","7.15-7.25","7.35-7.45","7.55-7.65","7.00-7.10","7.35-7.45","MCQ","MEDIUM","Arterial blood pH is strictly maintained between 7.35 and 7.45 by physiological buffer systems."\n' +
    '"Immunology & Serology and Immunohematology","Primary Immune Response","Immunoglobulin M (IgM) is the first antibody isotype produced during a primary immune response.","True","False","","","True","TRUE_FALSE","EASY","IgM pentamers are the first immunoglobulins secreted following initial pathogen encounter."\n' +
    '"Hematology","Bone Extracellular Matrix","What is the primary inorganic mineral crystal component of bone matrix?","","","","","Hydroxyapatite","SHORT_ANSWER","HARD","Hydroxyapatite [Ca10(PO4)6(OH)2] forms the rigid mineral constituent of bone extracellular matrix."\n';

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "boardquest_questions_sample.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showFeedback.info("Sample CSV template with Subject downloaded.");
};
    
export const extractQuestions = async (axiosPrivate: any) => {
  const { file, selectedCategoryId, setIsExtracting } = useBulkUploadQuestionStore.getState();
  const { setExtractedQuestions } = useExtractedQuestionsStore.getState();

  if (!file) {
    showFeedback.error("Please select a file to parse.");
    return;
  }

  setIsExtracting(true);
  const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");

  try {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      const result = e.target?.result;
      if (!result) {
        showFeedback.error("Failed to read file.");
        setIsExtracting(false);
        return;
      }

      let fileContent: string;
      let fileType: string;

      if (isExcel) {
        fileType = "excel";
        fileContent = (result as string).split(",")[1];
      } else {
        fileType = "csv";
        fileContent = result as string;
      }

      try {
        const response = await axiosPrivate.post("/questions/extract", {
          fileContent,
          fileType,
        });

        const extracted = response.data?.data?.questions || [];
        if (extracted.length === 0) {
          showFeedback.warning("No questions could be extracted from the file.");
        } else {
          const enriched = extracted.map((q: any) => ({
            ...q,
            categoryId: q.categoryId || q.subjectId || selectedCategoryId || "",
            subjectId: q.subjectId || q.categoryId || selectedCategoryId || "",
            subject: q.subject || q.categoryName || "",
            categoryName: q.categoryName || q.subject || "",
          }));

          const hasMissingCategory = enriched.some(
            (q: any) => !q.categoryId && !q.subject
          );
          if (hasMissingCategory && !selectedCategoryId) {
            showFeedback.warning(
              "Some questions are missing a Subject. Please assign subjects or select a default category.",
            );
          }

          setExtractedQuestions(enriched);
          showFeedback.success(`Successfully parsed ${extracted.length} questions. Please review them below.`);
        }
      } catch (err: any) {
        showFeedback.error(err.response?.data?.message || "Failed to extract questions.");
      } finally {
        setIsExtracting(false);
      }
    };

    if (isExcel) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  } catch {
    showFeedback.error("An error occurred during file extraction.");
    setIsExtracting(false);
  }
};

export const bulkUploadQuestions = async (axiosPrivate: any, navigate: any, from: string) => {
  const { extractedQuestions, setExtractedQuestions } = useExtractedQuestionsStore.getState();
  const { selectedCategoryId, setIsUploading, setFile, setSelectedCategoryId } = useBulkUploadQuestionStore.getState();

  const totalCount = extractedQuestions.length;
  if (totalCount === 0) {
    showFeedback.error("No questions to upload.");
    return;
  }
  setIsUploading(true);

  const progressToast = createProgressToast({
    id: "bulk-upload-progress",
    title: "Queuing Bulk Questions",
    totalCount,
  });

  // Upload in chunks of 10 (or configured size) to track real-time queueing progress
  const CHUNK_SIZE = Number(import.meta.env.VITE_BULK_UPLOAD_CHUNK_SIZE) || 10;
  const chunks: any[][] = [];
  for (let i = 0; i < totalCount; i += CHUNK_SIZE) {
    chunks.push(extractedQuestions.slice(i, i + CHUNK_SIZE));
  }

  let processedCount = 0;
  let totalUploaded = 0;
  let totalSkippedDuplicates = 0;
  progressToast.update(0, totalCount, `Preparing ${totalCount} question(s) for queue...`);

  try {
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const isLastChunk = i === chunks.length - 1;
      const startNum = processedCount + 1;
      const endNum = Math.min(totalCount, processedCount + chunk.length);

      progressToast.update(
        processedCount,
        totalCount,
        `Queuing questions ${startNum}–${endNum} of ${totalCount}...`
      );

      const res = await axiosPrivate.post("/questions/bulk-upload", {
        questions: chunk,
        categoryId: selectedCategoryId || chunk[0]?.categoryId || chunk[0]?.subjectId || "",
        silentNotification: !isLastChunk,
      });

      const chunkUploaded = res.data?.data?.count ?? chunk.length;
      const chunkSkipped = res.data?.data?.skippedDuplicates ?? 0;
      totalUploaded += chunkUploaded;
      totalSkippedDuplicates += chunkSkipped;

      processedCount += chunk.length;

      progressToast.update(
        processedCount,
        totalCount,
        `Processed ${processedCount} of ${totalCount} question(s)...`
      );

      // Brief delay between chunks for ultra-smooth UI feedback
      if (!isLastChunk) {
        await new Promise((res) => setTimeout(res, 200));
      }
    }

    // Invalidate questions, review desk, and categories so lists update automatically
    useQuestionListStore.getState().resetPagination();
    queryClient.invalidateQueries({ queryKey: ["questions"] });
    queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-questions"] });
    queryClient.invalidateQueries({ queryKey: ["questionStats"] });
    queryClient.invalidateQueries({ queryKey: ["dashboardAnalyticsSummary"] });

    if (totalSkippedDuplicates > 0) {
      // Partial or all-duplicate scenario: Show the comprehensive summary modal
      useBulkUploadQuestionStore.getState().setUploadSummary({
        isOpen: true,
        totalCount,
        uploadedCount: totalUploaded,
        skippedDuplicates: totalSkippedDuplicates,
        from,
      });

      // Keep toast brief so it does not clutter the screen behind the modal
      if (totalUploaded > 0) {
        progressToast.warning(
          `Uploaded ${totalUploaded} of ${totalCount}. ${totalSkippedDuplicates} duplicate(s) skipped.`,
          "Upload Complete (Duplicates Skipped)"
        );
      } else {
        progressToast.warning(
          `All ${totalSkippedDuplicates} question(s) already exist in this category.`,
          "All Duplicates Skipped"
        );
      }
    } else {
      // 100% clean success: Toast only, auto-redirect immediately
      progressToast.success(
        `All ${totalUploaded || totalCount} question(s) successfully queued and processed!`,
        "Upload Complete"
      );

      setExtractedQuestions([]);
      setFile(null);
      setSelectedCategoryId("");
      navigate(from, { replace: true });
    }
  } catch (err: any) {
    progressToast.error(
      err.response?.data?.message || `Failed to queue questions at question #${processedCount + 1}.`,
      "Upload Failed"
    );
  } finally {
    setIsUploading(false);
  }
};
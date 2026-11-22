import React, { useState, useRef } from "react";
import { UploadCloud, FileSpreadsheet, Loader2, Download, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Frame } from "@/components/reui/frame";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { showFeedback } from "@/components/modal";
import type { AddQuestionsFileImportDropzoneProps, StagedQuestion, ModalQuestionType } from "./types";

export function AddQuestionsFileImportDropzone({
  categoryId,
  isExtracting: initialExtracting = false,
  onImportQuestions,
  onManualEntry,
}: AddQuestionsFileImportDropzoneProps) {
  const axiosPrivate = useAxiosPrivate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isExtracting, setIsExtracting] = useState(initialExtracting);

  const handleDownloadTemplate = () => {
    const csvContent =
      "data:text/csv;charset=utf-8,Subject,Topic,Question,Choice A,Choice B,Choice C,Choice D,Correct Answer,Type,Difficulty,Feedback\n" +
      '"Clinical Chemistry","Acid-Base Balance","What is the normal arterial blood pH range in healthy adults?","7.15-7.25","7.35-7.45","7.55-7.65","7.00-7.10","7.35-7.45","MCQ","MEDIUM","Arterial blood pH is strictly maintained between 7.35 and 7.45 by physiological buffer systems."\n' +
      '"Immunology & Serology and Immunohematology","Primary Immune Response","Immunoglobulin M (IgM) is the first antibody isotype produced during a primary immune response.","True","False","","","True","TRUE_FALSE","EASY","IgM pentamers are the first immunoglobulins secreted following initial pathogen encounter."\n' +
      '"Hematology","Bone Extracellular Matrix","What is the primary inorganic mineral crystal component of bone matrix?","","","","","Hydroxyapatite","SHORT_ANSWER","HARD","Hydroxyapatite [Ca10(PO4)6(OH)2] forms the rigid mineral constituent of bone extracellular matrix."\n';

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "questions_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showFeedback.info("Questions CSV template with Subject downloaded.");
  };

  const processFile = async (file: File) => {
    const validExtensions = [".csv", ".xlsx", ".xls"];
    const matches = validExtensions.some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );

    if (!matches) {
      showFeedback.error("Please upload a valid CSV or Excel file (.csv, .xlsx, .xls).");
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
          const res = await axiosPrivate.post("/questions/extract", {
            fileContent,
            fileType,
          });

          const rawQuestions = res.data?.data?.questions || [];
          if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
            showFeedback.warning("No questions could be extracted from this spreadsheet.");
            return;
          }

          const parsedQuestions: StagedQuestion[] = rawQuestions.map((q: any, i: number) => {
            const rawChoices: string[] = Array.isArray(q.choices)
              ? q.choices
              : typeof q.choices === "string"
                ? q.choices.split(";").map((s: string) => s.trim())
                : [];

            const upperType = (q.type || "").toUpperCase();
            let qType: ModalQuestionType = "MCQ";
            if (upperType === "SHORT_ANSWER" || upperType === "TEXT_INPUT") {
              qType = "SHORT_ANSWER";
            } else if (
              upperType === "TRUE_FALSE" ||
              upperType === "TF" ||
              ((q.correctAnswer?.toLowerCase() === "true" || q.correctAnswer?.toLowerCase() === "false") && rawChoices.length <= 2)
            ) {
              qType = "TRUE_FALSE";
            } else {
              qType = "MCQ";
            }

            return {
              id: `staged-imp-${Date.now()}-${i}`,
              question: q.question || "",
              imageUrl: q.imageUrl,
              questionType: qType,
              type: qType,
              categoryId: q.categoryId || q.subjectId || categoryId || "",
              categoryName: q.categoryName || q.subject || "",
              subject: q.subject || q.categoryName || "",
              subjectId: q.subjectId || q.categoryId || categoryId || "",
              topic: q.topic || "General",
              difficulty: (q.difficulty || "MEDIUM").toUpperCase(),
              cognitiveLevel: q.cognitiveLevel || "LOTS",
              correctAnswer: q.correctAnswer || "",
              choices: qType === "TRUE_FALSE" ? ["True", "False"] : rawChoices,
              choiceImages: [],
              isCaseStudy: Boolean(q.isCaseStudy),
              options: rawChoices.map((choiceText: string, cIdx: number) => ({
                id: `opt-${i}-${cIdx}`,
                text: choiceText,
                isCorrect: q.correctAnswer
                  ?.split(",")
                  .map((s: string) => s.trim())
                  .includes(choiceText.trim()),
              })),
              textCorrectAnswer: qType === "SHORT_ANSWER" ? q.correctAnswer : "",
              feedback: q.feedback || "",
              description: q.feedback || "",
            };
          });

          onImportQuestions(parsedQuestions);
        } catch (err: any) {
          showFeedback.error(err.response?.data?.message || "Failed to parse questions file.");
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

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6 pt-4">
      {/* Hidden native input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv, .xlsx, .xls"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
            e.target.value = "";
          }
        }}
      />

      <Frame
        spacing="lg"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isExtracting && fileInputRef.current?.click()}
        className={`flex flex-col items-center justify-center border-2 border-dashed text-center cursor-pointer transition-colors ${
          dragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/30"
        } ${isExtracting ? "pointer-events-none opacity-60" : ""}`}
      >
        <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
          {isExtracting ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <UploadCloud className="size-6" />
          )}
        </div>

        <h4 className="text-sm font-semibold text-foreground tracking-tight">
          {isExtracting ? "Parsing questions spreadsheet..." : "Drag and drop your spreadsheet here"}
        </h4>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          Supports .CSV, .XLSX, and .XLS files. Extracted questions will be added to your review queue.
        </p>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={isExtracting}
          className="mt-4 font-semibold"
        >
          Browse Files
        </Button>
      </Frame>

      <div className="flex items-center justify-between pt-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleDownloadTemplate}
          className="text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
        >
          <Download className="size-3.5" />
          <span>Download CSV Template</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onManualEntry}
          className="text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Question List</span>
        </Button>
      </div>
    </div>
  );
}

export default AddQuestionsFileImportDropzone;

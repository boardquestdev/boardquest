import React from "react";
import MultipleChoiceInput from "../MCQInput";
import TrueOrFalseInput from "../TOFInput";
import ShortAnswerInput from "../ShortAnswerInput";
import type { QuestionFormat } from "./QuestionFormatSelector";

interface QuestionAnswersSectionProps {
  format: QuestionFormat;
  // MCQ props
  mcqChoices: string[];
  mcqChoiceImages: string[];
  mcqCorrectIndex: number;
  onMcqChoiceChange: (index: number, val: string) => void;
  onChoiceImageChange: (index: number, imgUrl: string) => void;
  onSetMcqCorrectIndex: (index: number) => void;
  onAddMcqChoice: () => void;
  onRemoveMcqChoice: (index: number) => void;
  // TF props
  tfCorrect: "True" | "False";
  onTfCorrectChange: (val: "True" | "False") => void;
  // Short Answer props
  saCorrectAnswer: string;
  onSaCorrectAnswerChange: (val: string) => void;
}

export function QuestionAnswersSection({
  format,
  mcqChoices,
  mcqChoiceImages,
  mcqCorrectIndex,
  onMcqChoiceChange,
  onChoiceImageChange,
  onSetMcqCorrectIndex,
  onAddMcqChoice,
  onRemoveMcqChoice,
  tfCorrect,
  onTfCorrectChange,
  saCorrectAnswer,
  onSaCorrectAnswerChange,
}: QuestionAnswersSectionProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {format === "MCQ" ? (
        <MultipleChoiceInput
          mcqChoices={mcqChoices}
          mcqChoiceImages={mcqChoiceImages}
          mcqCorrectIndex={mcqCorrectIndex}
          handleChange={onMcqChoiceChange}
          handleImageChange={onChoiceImageChange}
          setMcqCorrectIndex={onSetMcqCorrectIndex}
          handleAddChoice={onAddMcqChoice}
          handleRemoveChoice={onRemoveMcqChoice}
        />
      ) : format === "TRUE_FALSE" ? (
        <TrueOrFalseInput
          tfCorrect={tfCorrect}
          setTfCorrect={onTfCorrectChange}
        />
      ) : (
        <ShortAnswerInput
          saCorrectAnswer={saCorrectAnswer}
          setSaCorrectAnswer={onSaCorrectAnswerChange}
        />
      )}
    </div>
  );
}

export default QuestionAnswersSection;

import xlsx from "xlsx";
import { QuestionImportRowSchema } from "./extractQuestionFromCSV";
import { QuestionDifficulty } from "../types/prisma.types";
export function extractQuestionsFromExcel(buffer) {
    const workbook = xlsx.read(buffer, { type: "buffer" });
    const results = [];
    const validationErrors = [];
    for (const sheetName of workbook.SheetNames) {
        const worksheet = workbook.Sheets[sheetName];
        // Convert worksheet to JSON rows
        const rows = xlsx.utils.sheet_to_json(worksheet);
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const getRowVal = (keys) => {
                for (const k of Object.keys(row)) {
                    const normK = k.toLowerCase().trim().replace(/["'\s_-]/g, "");
                    for (const key of keys) {
                        const normKey = key.toLowerCase().trim().replace(/["'\s_-]/g, "");
                        if (normK === normKey) {
                            const v = row[k];
                            return v !== undefined && v !== null ? String(v).trim() : "";
                        }
                    }
                }
                return "";
            };
            let extractedChoices = [];
            const choicesStr = getRowVal(["choices", "options"]);
            if (choicesStr) {
                extractedChoices = choicesStr.split(/[;|]/).map(c => c.trim()).filter(Boolean);
            }
            else {
                const choiceSlots = [
                    ["choicea", "optiona", "choice1", "option1", "a"],
                    ["choiceb", "optionb", "choice2", "option2", "b"],
                    ["choicec", "optionc", "choice3", "option3", "c"],
                    ["choiced", "optiond", "choice4", "option4", "d"],
                    ["choicee", "optione", "choice5", "option5", "e"],
                    ["choicef", "optionf", "choice6", "option6", "f"],
                ];
                for (const slotKeys of choiceSlots) {
                    const val = getRowVal(slotKeys);
                    if (val)
                        extractedChoices.push(val);
                }
            }
            let rawCorrectAnswer = getRowVal(["correctanswer", "answer", "key", "correct"]);
            if (extractedChoices.length > 0 && rawCorrectAnswer) {
                const trimmed = rawCorrectAnswer.trim();
                const match = trimmed.match(/^(?:choice|option)?\s*([a-fA-F1-6])$/i);
                if (match) {
                    const char = match[1].toUpperCase();
                    let idx = -1;
                    if (char >= "A" && char <= "F") {
                        idx = char.charCodeAt(0) - 65;
                    }
                    else if (char >= "1" && char <= "6") {
                        idx = parseInt(char, 10) - 1;
                    }
                    if (idx >= 0 && idx < extractedChoices.length && !extractedChoices.includes(trimmed)) {
                        rawCorrectAnswer = extractedChoices[idx];
                    }
                }
            }
            const rawType = getRowVal(["type", "questiontype", "format"]);
            const isTF = rawType.toUpperCase().replace(/[-\s]/g, "_").includes("TRUE") || rawType.toUpperCase() === "TF";
            if (isTF && extractedChoices.length === 0) {
                extractedChoices = ["True", "False"];
            }
            const rawRow = {
                subject: getRowVal(["subject", "subjectname", "category", "categoryname"]),
                topic: getRowVal(["topic", "subtopic", "topicname"]) || "General",
                question: getRowVal(["question", "text", "q", "stem"]),
                choices: extractedChoices,
                correctAnswer: rawCorrectAnswer,
                difficulty: getRowVal(["difficulty", "level"]),
                cognitiveLevel: getRowVal(["cognitivelevel", "cognitive"]),
                type: rawType,
                feedback: getRowVal(["feedback", "rationale", "explanation", "description"]),
                isCaseStudy: row.isCaseStudy ?? row.is_case_study ?? row.caseStudy ?? row.case_study ?? row.CaseStudy ?? false,
            };
            if (!rawRow.question)
                continue;
            const parsed = QuestionImportRowSchema.safeParse(rawRow);
            if (!parsed.success) {
                const errorMsgs = parsed.error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join(", ");
                validationErrors.push(`[Sheet: ${sheetName}] Row ${i + 2}: ${errorMsgs}`);
            }
            else {
                const itemDifficulty = parsed.data.difficulty;
                const itemCognitiveLevel = parsed.data.cognitiveLevel ||
                    (itemDifficulty === QuestionDifficulty.HARD ? "HOTS" : "LOTS");
                results.push({
                    ...parsed.data,
                    cognitiveLevel: itemCognitiveLevel,
                });
            }
        }
    }
    if (validationErrors.length > 0) {
        throw new Error(`Excel Validation failed:\n${validationErrors.join("\n")}`);
    }
    return results;
}

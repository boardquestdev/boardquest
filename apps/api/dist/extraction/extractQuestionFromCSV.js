import { z } from "zod";
import { QuestionDifficulty, QuestionType } from "../types/prisma.types";
export const QuestionImportRowSchema = z.object({
    question: z.string().min(1, "Question wording cannot be empty"),
    choices: z.preprocess((val) => {
        if (typeof val === "string") {
            return val.split(/[;|]/).map(c => c.trim()).filter(Boolean);
        }
        if (Array.isArray(val)) {
            return val.map(c => String(c).trim()).filter(Boolean);
        }
        return [];
    }, z.array(z.string())),
    correctAnswer: z.string().min(1, "Correct answer cannot be empty"),
    subject: z.string().optional().default(""),
    topic: z.string().optional().default("General"),
    difficulty: z.preprocess((val) => {
        const s = String(val).toUpperCase().trim();
        return s || "EASY";
    }, z.nativeEnum(QuestionDifficulty)),
    cognitiveLevel: z.preprocess((val) => {
        const s = String(val).toUpperCase().trim();
        if (s === "HOTS")
            return "HOTS";
        if (s === "LOTS")
            return "LOTS";
        return undefined;
    }, z.enum(["LOTS", "HOTS"]).optional()),
    type: z.preprocess((val) => {
        const s = String(val).toUpperCase().trim().replace(/[-\s]/g, "_");
        if (s === "TF" || s === "TRUE/FALSE" || s === "TRUE_FALSE")
            return "TRUE_FALSE";
        if (s === "SA" || s === "SHORTANSWER" || s === "SHORT_ANSWER")
            return "SHORT_ANSWER";
        return s || "MCQ";
    }, z.nativeEnum(QuestionType)),
    feedback: z.string().optional().default(""),
    isCaseStudy: z.preprocess((val) => {
        if (typeof val === "boolean")
            return val;
        const s = String(val).toLowerCase().trim();
        return s === "true" || s === "yes" || s === "1";
    }, z.boolean().optional().default(false)),
});
export function extractQuestionsFromCSV(csvText) {
    const lines = csvText.split(/\r?\n/);
    const results = [];
    if (lines.length <= 1)
        return [];
    // Parse header to get column mappings (normalized without quotes, spaces, dashes, or underscores)
    const header = parseCSVLine(lines[0]);
    const colMap = new Map();
    header.forEach((h, index) => {
        colMap.set(h.toLowerCase().trim().replace(/["'\s_-]/g, ""), index);
    });
    const getColVal = (parsedLine, possibleNames) => {
        for (const name of possibleNames) {
            const normalizedName = name.toLowerCase().trim().replace(/["'\s_-]/g, "");
            const idx = colMap.get(normalizedName);
            if (idx !== undefined && idx < parsedLine.length) {
                return parsedLine[idx].trim();
            }
        }
        return "";
    };
    const validationErrors = [];
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line)
            continue;
        const parsedLine = parseCSVLine(line);
        if (parsedLine.length === 0)
            continue;
        // Check single Choices column first
        let extractedChoices = [];
        const singleChoicesCol = getColVal(parsedLine, ["choices", "options"]);
        if (singleChoicesCol) {
            extractedChoices = singleChoicesCol.split(/[;|]/).map(c => c.trim()).filter(Boolean);
        }
        else {
            // Collect Choice A..F / Option A..F / Choice 1..6
            const choiceSlots = [
                ["choicea", "optiona", "choice1", "option1", "a"],
                ["choiceb", "optionb", "choice2", "option2", "b"],
                ["choicec", "optionc", "choice3", "option3", "c"],
                ["choiced", "optiond", "choice4", "option4", "d"],
                ["choicee", "optione", "choice5", "option5", "e"],
                ["choicef", "optionf", "choice6", "option6", "f"],
            ];
            for (const slotKeys of choiceSlots) {
                const val = getColVal(parsedLine, slotKeys);
                if (val)
                    extractedChoices.push(val);
            }
        }
        let rawCorrectAnswer = getColVal(parsedLine, ["correctanswer", "answer", "key", "correct"]);
        // Resolve letter keys like "Choice B" or "B" to choice text if not already verbatim matching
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
        const rawType = getColVal(parsedLine, ["type", "questiontype", "format"]);
        const isTF = rawType.toUpperCase().replace(/[-\s]/g, "_").includes("TRUE") || rawType.toUpperCase() === "TF";
        if (isTF && extractedChoices.length === 0) {
            extractedChoices = ["True", "False"];
        }
        const rawRow = {
            question: getColVal(parsedLine, ["question", "text", "q", "stem"]),
            choices: extractedChoices,
            correctAnswer: rawCorrectAnswer,
            subject: getColVal(parsedLine, ["subject", "subjectname", "category", "categoryname"]),
            topic: getColVal(parsedLine, ["topic", "subtopic", "topicname"]) || "General",
            difficulty: getColVal(parsedLine, ["difficulty", "level"]),
            cognitiveLevel: getColVal(parsedLine, ["cognitivelevel", "cognitive"]),
            type: rawType,
            feedback: getColVal(parsedLine, ["feedback", "rationale", "explanation", "description"]),
            isCaseStudy: getColVal(parsedLine, ["iscasestudy", "casestudy", "scenario"]),
        };
        // If the question is completely empty, skip it quietly
        if (!rawRow.question)
            continue;
        const parsed = QuestionImportRowSchema.safeParse(rawRow);
        if (!parsed.success) {
            const errorMsgs = parsed.error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join(", ");
            validationErrors.push(`Row ${i + 1}: ${errorMsgs}`);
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
    if (validationErrors.length > 0) {
        throw new Error(`CSV Validation failed:\n${validationErrors.join("\n")}`);
    }
    return results;
}
function parseCSVLine(line) {
    const result = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++; // skip escaped quote
            }
            else {
                inQuotes = !inQuotes;
            }
        }
        else if (char === ',' && !inQuotes) {
            result.push(current);
            current = "";
        }
        else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

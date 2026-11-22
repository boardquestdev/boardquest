import { extractQuestionsFromCSV } from "../extraction/extractQuestionFromCSV";
import { extractQuestionsFromExcel } from "../extraction/extractQuestionFromExcel";
import xlsx from "xlsx";

describe("extractQuestionsFromCSV", () => {
  it("should extract questions with individual choice columns and subject", () => {
    const csvContent =
      "Subject,Topic,Question,Choice A,Choice B,Choice C,Choice D,Correct Answer,Type,Difficulty,Feedback\n" +
      '"Clinical Chemistry","Acid-Base Balance","What is normal blood pH?","7.15-7.25","7.35-7.45","7.55-7.65","7.00-7.10","7.35-7.45","MCQ","MEDIUM","Normal pH is 7.35-7.45"\n' +
      '"Immunology & Serology and Immunohematology","Antibodies","IgM is the first antibody produced.","True","False","","","True","TRUE_FALSE","EASY","First response antibody"\n' +
      '"Hematology","Bone Matrix","What is the primary mineral in bone?","","","","","Hydroxyapatite","SHORT_ANSWER","HARD","Bone mineral component"\n';

    const results = extractQuestionsFromCSV(csvContent);

    expect(results).toHaveLength(3);

    // Row 1: MCQ with individual choices
    expect(results[0].subject).toBe("Clinical Chemistry");
    expect(results[0].topic).toBe("Acid-Base Balance");
    expect(results[0].question).toBe("What is normal blood pH?");
    expect(results[0].choices).toEqual([
      "7.15-7.25",
      "7.35-7.45",
      "7.55-7.65",
      "7.00-7.10",
    ]);
    expect(results[0].correctAnswer).toBe("7.35-7.45");
    expect(results[0].type).toBe("MCQ");
    expect(results[0].difficulty).toBe("MEDIUM");
    expect(results[0].feedback).toBe("Normal pH is 7.35-7.45");

    // Row 2: TRUE_FALSE
    expect(results[1].subject).toBe("Immunology & Serology and Immunohematology");
    expect(results[1].choices).toEqual(["True", "False"]);
    expect(results[1].correctAnswer).toBe("True");
    expect(results[1].type).toBe("TRUE_FALSE");
    expect(results[1].difficulty).toBe("EASY");

    // Row 3: SHORT_ANSWER
    expect(results[2].subject).toBe("Hematology");
    expect(results[2].choices).toEqual([]);
    expect(results[2].correctAnswer).toBe("Hydroxyapatite");
    expect(results[2].type).toBe("SHORT_ANSWER");
    expect(results[2].difficulty).toBe("HARD");
    expect(results[2].cognitiveLevel).toBe("HOTS");
  });

  it("should resolve letter answer keys like 'B' or 'Choice B' to choice text", () => {
    const csvContent =
      "Subject,Topic,Question,Choice A,Choice B,Choice C,Choice D,Correct Answer,Type,Difficulty,Feedback\n" +
      '"Microbiology","Gram Stain","Which bacteria is gram-positive?","E. coli","S. aureus","P. aeruginosa","K. pneumoniae","B","MCQ","MEDIUM","Staph is gram-positive"\n';

    const results = extractQuestionsFromCSV(csvContent);
    expect(results).toHaveLength(1);
    expect(results[0].correctAnswer).toBe("S. aureus");
  });

  it("should support semicolon-delimited Choices column for backward compatibility", () => {
    const csvContent =
      "Subject,Topic,Question,Choices,CorrectAnswer,Type,Difficulty,Feedback\n" +
      '"Clinical Chemistry","Carbs","What does insulin do?","Glucose uptake;Gluconeogenesis;Lipolysis","Glucose uptake","MCQ","MEDIUM",""\n';

    const results = extractQuestionsFromCSV(csvContent);
    expect(results).toHaveLength(1);
    expect(results[0].subject).toBe("Clinical Chemistry");
    expect(results[0].choices).toEqual([
      "Glucose uptake",
      "Gluconeogenesis",
      "Lipolysis",
    ]);
    expect(results[0].correctAnswer).toBe("Glucose uptake");
  });
});

describe("extractQuestionsFromExcel", () => {
  it("should extract questions with individual choices and subject from Excel buffer", () => {
    const worksheetData = [
      {
        Subject: "Clinical Chemistry",
        Topic: "Enzymology",
        Question: "Which enzyme is elevated in acute pancreatitis?",
        "Choice A": "Amylase",
        "Choice B": "Troponin",
        "Choice C": "ALT",
        "Choice D": "AST",
        "Correct Answer": "Amylase",
        Type: "MCQ",
        Difficulty: "EASY",
        Feedback: "Serum amylase rises rapidly in acute pancreatitis.",
      },
    ];

    const worksheet = xlsx.utils.json_to_sheet(worksheetData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Questions");
    const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

    const results = extractQuestionsFromExcel(buffer);
    expect(results).toHaveLength(1);
    expect(results[0].subject).toBe("Clinical Chemistry");
    expect(results[0].topic).toBe("Enzymology");
    expect(results[0].question).toBe("Which enzyme is elevated in acute pancreatitis?");
    expect(results[0].choices).toEqual(["Amylase", "Troponin", "ALT", "AST"]);
    expect(results[0].correctAnswer).toBe("Amylase");
  });
});

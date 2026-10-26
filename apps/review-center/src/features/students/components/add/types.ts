export interface ParsedBulkStudent {
  name: string;
  email: string;
  schoolId?: string;
  isValid: boolean;
  error?: string;
}

export function downloadStudentTemplateCSV() {
  const headers = "Full Name,Email,Student ID";
  const sampleRows = [
    "Maria Clara Santos,maria.santos@school.edu.ph,2023-0101",
    "Juan Dela Cruz,juan.delacruz@school.edu.ph,2023-0102",
    "Angela Reyes,angela.reyes@school.edu.ph,2023-0103",
  ];
  const csvString = [headers, ...sampleRows].join("\n");
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", "boardquest_student_enrollment_template.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

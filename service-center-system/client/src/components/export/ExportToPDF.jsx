import CONFIG from "@/config";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


export const exportToPDF = (
  columns,
  data,
  title = CONFIG.APP_NAME,
  fileName = "export",
  tableHeading = "" // optional subtitle/heading for table
) => {
  const doc = new jsPDF();

  // Title at the top
  doc.setFontSize(16);
  doc.text(title, 14, 16);

  // Add current date & time below title, smaller font
  const now = new Date();
  const dateStr = now.toLocaleString(); // localized date & time string
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${dateStr}`, 14, 22);

  // Add optional table heading below the date/time
  if (tableHeading) {
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text(tableHeading, 14, 30);
  }

  // Calculate startY for the table based on whether tableHeading exists
  const startY = tableHeading ? 36 : 26;

  // Generate table
  autoTable(doc, {
    head: [columns],
    body: data,
    startY,
  });

  // Save file
  doc.save(`${fileName}.pdf`);
};

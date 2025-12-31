// src/components/Export/ExportToExcel.js
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

/**
 * Export JSON data to Excel with timestamp and optional heading
 * 
 * @param {Array} data - Array of objects (rows)
 * @param {string} fileName - Output Excel file name
 * @param {string} title - Title/Heading at top of sheet (optional)
 */
export const exportToExcel = (data, fileName = "export", title = "") => {
  const now = new Date();
  const dateStr = now.toLocaleString(); // e.g. "5/25/2025, 3:40:12 PM"

  const wsData = [];

  // Add title if provided
  if (title) {
    wsData.push([title]);
    wsData.push([]); // empty row after title
  }

  // Add timestamp
  wsData.push([`Generated on: ${dateStr}`]);
  wsData.push([]); // empty row after timestamp

  // Extract headers from keys of first object
  const headers = Object.keys(data[0] || {});
  wsData.push(headers);

  // Add rows
  data.forEach((row) => {
    const values = headers.map((key) => row[key]);
    wsData.push(values);
  });

  // Create worksheet and workbook
  const worksheet = XLSX.utils.aoa_to_sheet(wsData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  // Create Excel buffer
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  // Save file
  const blob = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });
  saveAs(blob, `${fileName}.xlsx`);
};

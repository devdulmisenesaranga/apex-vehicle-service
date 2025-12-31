

import CONFIG from "@/config";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";

// Helper function for page headers
const addPageHeader = (doc, pageWidth, title) => {
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(title, pageWidth / 2, 10, { align: 'center' });
  doc.setDrawColor(220, 220, 220);
  doc.line(14, 15, pageWidth - 14, 15);
};

// Helper function for footer
const addFooter = (doc, pageWidth, pageHeight) => {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    
    // Page number
    doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    
    // Confidential notice
    doc.text('Confidential - For Internal Use Only', pageWidth / 2, pageHeight - 5, { align: 'center' });
    
    // Bottom border
    doc.setDrawColor(220, 220, 220);
    doc.line(14, pageHeight - 15, pageWidth - 14, pageHeight - 15);
  }
};

// Enhanced getTotalValue function with better error handling
const getTotalValue = (products) => {
  if (!products || !Array.isArray(products)) return 0;
  
  return products.reduce((sum, product) => {
    const quantity = parseFloat(product.grn_item_qty) || 0;
    const buyingPrice = parseFloat(product.grn_item_buying_price) || 0;
    const discount = parseFloat(product.grn_item_discount) || 0;
    
    const discountedPrice = buyingPrice - (buyingPrice * discount / 100);
    return sum + (quantity * discountedPrice);
  }, 0);
};

// PDF Export Component
export const exportToPDF = async (grnData, startDate, endDate, setLoading, showNotification) => {
  setLoading(true);
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 25;

    // Company Header
    doc.setFillColor(44, 90, 160);
    doc.rect(0, 0, pageWidth, 15, 'F');
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text(CONFIG.SHOP_NAME, pageWidth / 2, 10, { align: 'center' });
    
    // Report Title
    doc.setFontSize(20);
    doc.setTextColor(44, 90, 160);
    doc.text('GOODS RECEIVED NOTE REPORT', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    // Report Details
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    let periodText = 'All Time';
    if (startDate && endDate) {
      periodText = `From ${startDate} to ${endDate}`;
    } else if (startDate) {
      periodText = `From ${startDate}`;
    } else if (endDate) {
      periodText = `Until ${endDate}`;
    }
    
    doc.text(`Report Period: ${periodText}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 5;
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Executive Summary Box
    doc.setFillColor(245, 245, 245);
    doc.rect(14, yPosition, pageWidth - 28, 30, 'F');
    doc.setDrawColor(200, 200, 200);
    doc.rect(14, yPosition, pageWidth - 28, 30);
    
    doc.setFontSize(12);
    doc.setTextColor(44, 90, 160);
    doc.text('EXECUTIVE SUMMARY', 20, yPosition + 8);
    
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    const totalGRNs = grnData.length;
    const totalProducts = grnData.reduce((sum, grn) => sum + (grn.products?.length || 0), 0);
    const totalValue = grnData.reduce((sum, grn) => sum + getTotalValue(grn.products || []), 0);
    
    doc.text(`Total GRNs: ${totalGRNs}`, 25, yPosition + 16);
    doc.text(`Total Products: ${totalProducts}`, 25, yPosition + 22);
    doc.text(`Total Value: Rs. ${totalValue.toFixed(2)}`, 25, yPosition + 28);
    
    yPosition += 40;

    // Detailed GRN Data
    grnData.forEach((grn, grnIndex) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 50) {
        doc.addPage();
        yPosition = 20;
        // Add header to new page
        addPageHeader(doc, pageWidth, `GRN Report - Page ${doc.getNumberOfPages()}`);
      }

      // GRN Card Header
      doc.setFillColor(66, 135, 245);
      doc.rect(14, yPosition, pageWidth - 28, 8, 'F');
      doc.setFontSize(11);
      doc.setTextColor(255, 255, 255);
      doc.text(`GRN: ${grn.grnNumber}`, 20, yPosition + 5);
      yPosition += 12;

      // GRN Details in grid layout
      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      
      const details = [
        { label: 'Date', value: grn.date },
        { label: 'Supplier Company', value: grn.supplierCompany },
        { label: 'Contact Person', value: grn.supplierName },
        { label: 'GRN Discount', value: `${grn.grn_discount || '0'}%` }
      ];

      details.forEach((detail, index) => {
        const xPos = 20 + (index % 2) * 90;
        const yPos = yPosition + Math.floor(index / 2) * 5;
        doc.text(`${detail.label}: ${detail.value}`, xPos, yPos);
      });

      yPosition += Math.ceil(details.length / 2) * 5 + 3;

      // Description if available
      if (grn.description) {
        doc.text(`Description: ${grn.description}`, 20, yPosition);
        yPosition += 6;
      }

      // Products Table
      if (grn.products && grn.products.length > 0) {
        yPosition += 5;
        
        // Table Header
        doc.setFillColor(100, 100, 100);
        doc.rect(14, yPosition, pageWidth - 28, 6, 'F');
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        
        const columns = [
          { text: 'Code', x: 16 },
          { text: 'Product Name', x: 35 },
          { text: 'Qty', x: 100 },
          { text: 'Disc%', x: 115 },
          { text: 'Buy Price', x: 130 },
          { text: 'Sell Price', x: 155 },
          { text: 'Total', x: 175 }
        ];
        
        columns.forEach(col => doc.text(col.text, col.x, yPosition + 4));
        yPosition += 6;

        // Table Rows
        doc.setTextColor(0, 0, 0);
        let rowSubtotal = 0;

        grn.products.forEach((product, productIndex) => {
          // Check for page break
          if (yPosition > pageHeight - 30) {
            doc.addPage();
            yPosition = 20;
            addPageHeader(doc, pageWidth, `GRN Report - Page ${doc.getNumberOfPages()}`);
            // Redraw table header
            doc.setFillColor(100, 100, 100);
            doc.rect(14, yPosition, pageWidth - 28, 6, 'F');
            doc.setTextColor(255, 255, 255);
            columns.forEach(col => doc.text(col.text, col.x, yPosition + 4));
            yPosition += 6;
            doc.setTextColor(0, 0, 0);
          }

          // Alternate row background
          if (productIndex % 2 === 0) {
            doc.setFillColor(250, 250, 250);
            doc.rect(14, yPosition, pageWidth - 28, 6, 'F');
          }

          const productTotal = product.grn_item_qty * (
            product.grn_item_buying_price - 
            (product.grn_item_buying_price * parseFloat(product.grn_item_discount || 0) / 100)
          );
          rowSubtotal += productTotal;

          // Product data
          doc.text(product.model_nb || 'N/A', 16, yPosition + 4);
          
          // Truncate long product names
          const productName = product.model_name || 'N/A';
          const truncatedName = productName.length > 25 ? productName.substring(0, 22) + '...' : productName;
          doc.text(truncatedName, 35, yPosition + 4);
          
          doc.text((product.grn_item_qty || 0).toString(), 100, yPosition + 4);
          doc.text(`${product.grn_item_discount || '0'}%`, 115, yPosition + 4);
          doc.text(`Rs. ${parseFloat(product.grn_item_buying_price || 0).toFixed(2)}`, 130, yPosition + 4);
          doc.text(`Rs. ${parseFloat(product.grn_item_selling_price || 0).toFixed(2)}`, 155, yPosition + 4);
          doc.text(`Rs. ${productTotal.toFixed(2)}`, 175, yPosition + 4);

          yPosition += 6;
        });

        // GRN Total Section
        yPosition += 3;
        doc.setDrawColor(200, 200, 200);
        doc.line(14, yPosition, pageWidth - 14, yPosition);
        yPosition += 5;
        
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(44, 90, 160);
        
        const grnTotal = getTotalValue(grn.products);
        const discountAmount = grnTotal * (parseFloat(grn.grn_discount || 0) / 100);
        const finalTotal = grnTotal - discountAmount;
        
        doc.text('Subtotal:', 140, yPosition);
        doc.text(`Rs. ${grnTotal.toFixed(2)}`, 175, yPosition);
        yPosition += 5;
        
        if (parseFloat(grn.grn_discount || 0) > 0) {
          doc.text(`Discount (${grn.grn_discount}%):`, 140, yPosition);
          doc.text(`- Rs. ${discountAmount.toFixed(2)}`, 175, yPosition);
          yPosition += 5;
        }
        
        doc.text('GRN Total:', 140, yPosition);
        doc.text(`Rs. ${finalTotal.toFixed(2)}`, 175, yPosition);
        yPosition += 10;
      } else {
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text('No products in this GRN', 20, yPosition);
        yPosition += 10;
      }

      // Separator between GRNs
      if (grnIndex < grnData.length - 1) {
        doc.setDrawColor(220, 220, 220);
        doc.line(14, yPosition, pageWidth - 14, yPosition);
        yPosition += 10;
      }
    });

    // Add footer to all pages
    addFooter(doc, pageWidth, pageHeight);

    // Save the PDF
    doc.save(`GRN-Report-${new Date().toISOString().split('T')[0]}.pdf`);
    showNotification("PDF exported successfully!", "success");

  } catch (error) {
    console.error("PDF export failed:", error);
    showNotification("Failed to export PDF", "error");
  } finally {
    setLoading(false);
  }
};

// Excel Export Component
export const exportToExcel = (grnData, startDate, endDate, setLoading, showNotification) => {
  setLoading(true);
  try {
    // Prepare data for Excel
    const excelData = [];

    // Add header row
    excelData.push([
      "GRN Number",
      "Date",
      "Supplier Company",
      "Supplier Name",
      "GRN Discount",
      "Description",
      "Product Code",
      "Product Name",
      "Product Description",
      "Quantity",
      "Buying Price",
      "Selling Price",
      "Product Discount",
      "Product Total",
    ]);

    // Add data rows
    grnData.forEach((grn) => {
      if (grn.products && grn.products.length > 0) {
        grn.products.forEach((product) => {
          const productTotal =
            product.grn_item_qty *
            (product.grn_item_buying_price -
              (product.grn_item_buying_price *
                parseFloat(product.grn_item_discount || 0)) /
                100);

          excelData.push([
            grn.grnNumber,
            grn.date,
            grn.supplierCompany,
            grn.supplierName,
            `${grn.grn_discount || "0"}%`,
            grn.description || "",
            product.model_nb || "N/A",
            product.model_name || "N/A",
            product.grn_item_des || "",
            product.grn_item_qty || 0,
            parseFloat(product.grn_item_buying_price || 0),
            parseFloat(product.grn_item_selling_price || 0),
            `${product.grn_item_discount || "0"}%`,
            productTotal,
          ]);
        });
      } else {
        // Add row even if no products (for GRN summary)
        excelData.push([
          grn.grnNumber,
          grn.date,
          grn.supplierCompany,
          grn.supplierName,
          `${grn.grn_discount || "0"}%`,
          grn.description || "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
      }
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(excelData);

    // Set column widths
    const colWidths = [
      { wch: 15 }, // GRN Number
      { wch: 12 }, // Date
      { wch: 20 }, // Supplier Company
      { wch: 15 }, // Supplier Name
      { wch: 12 }, // GRN Discount
      { wch: 25 }, // Description
      { wch: 15 }, // Product Code
      { wch: 20 }, // Product Name
      { wch: 25 }, // Product Description
      { wch: 10 }, // Quantity
      { wch: 12 }, // Buying Price
      { wch: 12 }, // Selling Price
      { wch: 12 }, // Product Discount
      { wch: 12 }, // Product Total
    ];
    ws["!cols"] = colWidths;

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, "GRN Report");

    // Create summary sheet
    const periodText = (() => {
      if (startDate && endDate) {
        return `From ${startDate} to ${endDate}`;
      } else if (startDate) {
        return `From ${startDate}`;
      } else if (endDate) {
        return `Until ${endDate}`;
      }
      return "All Time";
    })();

    const summaryData = [
      ["GRN REPORT SUMMARY"],
      [""],
      ["Report Period", periodText],
      ["Generated On", new Date().toLocaleDateString()],
      [""],
      ["Total GRNs", grnData.length],
      [
        "Total Products",
        grnData.reduce((sum, grn) => sum + (grn.products?.length || 0), 0),
      ],
      [
        "Total Value",
        grnData.reduce(
          (sum, grn) => sum + getTotalValue(grn.products || []),
          0
        ),
      ],
      [""],
      ["GRN Breakdown:"],
      ["GRN Number", "Date", "Supplier", "Products", "Total Value"],
    ];

    // Add GRN breakdown
    grnData.forEach((grn) => {
      summaryData.push([
        grn.grnNumber,
        grn.date,
        grn.supplierCompany,
        grn.products?.length || 0,
        getTotalValue(grn.products || []),
      ]);
    });

    const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
    summaryWs["!cols"] = [
      { wch: 15 },
      { wch: 12 },
      { wch: 20 },
      { wch: 10 },
      { wch: 15 },
    ];

    // Merge title cells
    if (!summaryWs["!merges"]) summaryWs["!merges"] = [];
    summaryWs["!merges"].push({ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } });

    XLSX.utils.book_append_sheet(wb, summaryWs, "Summary");

    // Save the file
    XLSX.writeFile(
      wb,
      `grn-report-${new Date().toISOString().split("T")[0]}.xlsx`
    );

    showNotification("Excel file exported successfully!", "success");
  } catch (error) {
    console.error("Excel export failed:", error);
    showNotification("Failed to export Excel file", "error");
  } finally {
    setLoading(false);
  }
};
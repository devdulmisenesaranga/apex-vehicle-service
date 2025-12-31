export const formatCurrency = (amount, currency = "LKR", locale = "en-LK") => {
  const rounded = Math.round(amount || 0);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(rounded);
};

// number genarator
export const generateNumber = (lastInvoice, type = "INV") => {
  console.log("Last Invoice for number generation:", lastInvoice);

  // If no last invoice exists, start with a default number
  if (!lastInvoice || !lastInvoice.inv_number) {
    console.log("No last invoice found, using default");
    return `${type}-2025001`;
  }

  try {
    // Handle different invoice number formats
    const invoiceNumber = lastInvoice.inv_number.toString().trim();
    console.log("Processing invoice number:", invoiceNumber);
    
    // Try to match the expected format: INV-XXXXXXX
    const standardMatch = invoiceNumber.match(/^INV-(\d+)$/);
    
    if (standardMatch && standardMatch[1]) {
      const lastNum = parseInt(standardMatch[1], 10);
      if (!isNaN(lastNum)) {
        const newNumber = lastNum + 1;
        console.log(`Generated new number: ${type}-${newNumber}`);
        return `${type}-${newNumber}`;
      }
    }

    // Fallback: Extract all numeric characters and increment
    const numericPart = invoiceNumber.replace(/\D/g, "");
    console.log("Extracted numeric part:", numericPart);
    
    if (numericPart && numericPart.length > 0) {
      const lastNum = parseInt(numericPart, 10);
      if (!isNaN(lastNum)) {
        const newNumber = lastNum + 1;
        console.log(`Generated new number from numeric part: ${type}-${newNumber}`);
        return `${type}-${newNumber}`;
      }
    }

    // If all else fails, generate a timestamp-based number
    console.log("Falling back to timestamp-based number");
    const timestamp = Date.now().toString().slice(-6);
    return `${type}-2025${timestamp}`;

  } catch (error) {
    console.error("Error generating invoice number:", error);
    // Return a safe default
    const timestamp = Date.now().toString().slice(-6);
    return `${type}-2025${timestamp}`;
  }
};

// Helper function to convert object with numeric keys to array
export const convertToArray = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (typeof data === "object" && data !== null) {
    return Object.values(data);
  }

  return [];
};


// Fixed generateInvoiceNumber function for the component
export const generateInvoiceNumber = (invoiceQueryData) => {
  console.log("Invoice Query Data:", invoiceQueryData);
  
  const invoiceDetails = invoiceQueryData?.invoice_details;
  
  if (!invoiceDetails) {
    console.log("No invoice details found");
    return "INV-2025001"; // Default starting number
  }

  // Handle both array and object formats
  let invoiceArray;
  if (Array.isArray(invoiceDetails)) {
    invoiceArray = invoiceDetails;
  } else if (typeof invoiceDetails === 'object') {
    invoiceArray = Object.values(invoiceDetails);
  } else {
    console.log("Invalid invoice details format");
    return "INV-2025001";
  }

  console.log("Invoice Array:", invoiceArray);

  if (invoiceArray.length === 0) {
    console.log("No invoices in array");
    return "INV-2025001"; // No invoices yet
  }

  // Sort invoices to get the latest one
  // Try sorting by inv_id first, then by inv_number as fallback
  const sortedInvoices = invoiceArray.sort((a, b) => {
    // Primary sort by inv_id if available
    if (a.inv_id && b.inv_id) {
      return b.inv_id - a.inv_id;
    }
    
    // Fallback sort by extracting number from inv_number
    const aNum = parseInt((a.inv_number || '').replace(/\D/g, ''), 10) || 0;
    const bNum = parseInt((b.inv_number || '').replace(/\D/g, ''), 10) || 0;
    return bNum - aNum;
  });

  const lastInvoice = sortedInvoices[0];
  console.log("Last invoice selected:", lastInvoice);

  return generateNumber(lastInvoice);
};
// Storage utility functions
export const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving to storage:", error);
  }
};

export const loadFromStorage = (key, defaultValue) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error("Error loading from storage:", error);
    return defaultValue;
  }
};

export const clearStorage = () => {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  } catch (error) {
    console.error("Error clearing storage:", error);
  }
};

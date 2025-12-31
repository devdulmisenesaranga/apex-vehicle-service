import {
  Plus,
  Printer,
  Search,
  X,
  Save,
  Edit,
  FileText,
  Trash2,
  RefreshCw,
  Ban,
} from "lucide-react";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { MainLayout } from "../layouts/main-layout";
import CustomInput from "@/components/CustomComponent/CustomInput";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatCurrency,
  generateNumber,
  loadFromStorage,
  saveToStorage,
} from "@/utils/helper";
import { useCustomer } from "@/hooks/useCustomer";
import { useProduct } from "@/hooks/useProduct";
import { useServices } from "@/hooks/useServices";
import { useInvoice } from "@/hooks/useInvoice";
import { useNotification } from "@/hooks/useNotification";
import Notification from "@/components/CustomComponent/Notification";
import { useEmployee } from "@/hooks/useEmployee";

// Constants
const INVOICE_MODES = {
  CREATE: "create",
  EDIT: "edit",
  VIEW: "view",
};

const INITIAL_FORM_DATA = {
  invoiceNumber: "",
  date: "",
  customerName: "",
  vehicleNumber: "",
  toBePaid: "",
  serviceAt: "",
  nextServiceKm: "",
  nextServiceMonth: "",
  description: "",
  customerId: "",
  vehicleId: "",
  mainDiscount: "",
  empId: "",
  empName: "",
};

const INITIAL_PRODUCT_DATA = {
  prdNum: "",
  productName: "",
  brand: "",
  productPrice: "",
  productNewPrice: "",
  productDiscount: "",
  quantity: "",
  stockId: "",
};

const INITIAL_SERVICE_DATA = {
  serviceName: "",
  servicePrice: "",
  serviceNewPrice: "",
  serviceDiscount: "",
  serviceTypeId: "",
};

const INITIAL_PAYMENT_DATA = {
  paymentMethod: "",
  paidAmount: "",
  balance: "0.00",
};

// Storage keys
const STORAGE_KEYS = {
  FORM_DATA: "invoice_form_data",
  PRODUCT_DATA: "invoice_product_data",
  SERVICE_DATA: "invoice_service_data",
  TABLE_DATA: "invoice_table_data",
  PAYMENT_DATA: "invoice_payment_data",
  INVOICE_MODE: "invoice_mode",
  CURRENT_INVOICE_ID: "current_invoice_id",
  SELECTED_SERVICES: "selected_services",
};

// Keyboard shortcuts configuration
const KEYBOARD_SHORTCUTS = {
  F1: "Open Customer Search",
  F2: "Focus Product Scanner",
  F3: "Focus Service Selection",
  F4: "Save Invoice",
  F5: "Print Invoice",
  F9: "New Invoice",
  F10: "Load Invoice",
  "Ctrl+S": "Save Invoice",
  "Ctrl+P": "Print Invoice",
  "Ctrl+N": "New Invoice",
  "Ctrl+L": "Load Invoice",
  Escape: "Close Modals",
};

// Helper functions
const calculateServiceTotal = (price, discount) => {
  const unitPrice = parseFloat(price || 0);
  const discountAmount = parseFloat(discount || 0);
  return (unitPrice - (discountAmount / 100) * unitPrice).toFixed(2);
};

const calculateProductTotal = (price, discount, quantity) => {
  const unitPrice = parseFloat(price || 0);
  const discountAmount = parseFloat(discount || 0);
  const qty = parseInt(quantity || 0);
  return ((unitPrice - (discountAmount / 100) * unitPrice) * qty).toFixed(2);
};

const getCurrentDate = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

// Keyboard Shortcuts Help Modal
const KeyboardShortcutsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md p-6 rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>
        <div className="space-y-2 max-h-96 overflow-auto">
          {Object.entries(KEYBOARD_SHORTCUTS).map(([key, description]) => (
            <div key={key} className="flex justify-between items-center py-1">
              <span className="text-sm text-gray-600">{description}</span>
              <kbd className="px-2 py-1 bg-gray-100 text-xs rounded font-mono">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Invoice Load Modal
const InvoiceLoadModal = ({
  isOpen,
  onClose,
  onLoad,
  onDelete,
  invoices,
  loading,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredInvoices = useMemo(() => {
    if (!invoices) return [];
    return Object.values(invoices).filter(
      (invoice) =>
        invoice.inv_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [invoices, searchQuery]);

  console.log(filteredInvoices);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] p-6 rounded-lg overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Load Invoice</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                className="w-[300px] pl-9 pr-3 py-2 border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search invoices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 text-white bg-black rounded-lg shadow-lg"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto rounded-lg shadow-lg pb-3">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-gray-600">Loading invoices...</p>
              </div>
            </div>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left">Invoice #</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-right">To be paid</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length > 0 ? (
                  filteredInvoices.map((invoice, index) => (
                    <tr key={index} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">
                        {invoice.inv_number}
                      </td>
                      <td className="px-4 py-3">{invoice.inv_date}</td>
                      <td className="px-4 py-3">{invoice.cus_name || "N/A"}</td>
                      <td className="px-4 py-3 text-right">
                        {formatCurrency(invoice.inv_to_be_paid || 0)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-lg text-xs shadow-lg ${
                            invoice.status_name === "Cancelled"
                              ? "bg-red-100 text-red-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {invoice.status_name || "Pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => onLoad(invoice, INVOICE_MODES.VIEW)}
                            className="p-2 text-blue-600 hover:text-blue-800 rounded-lg shadow-lg"
                            title="View"
                          >
                            <FileText size={16} />
                          </button>
                          <button
                            onClick={() => onDelete(invoice.inv_id,invoice.inv_number)}
                            className="p-2 text-red-600 hover:text-red-800 rounded-lg shadow-lg"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-gray-500 py-8">
                      {invoices?.length === 0
                        ? "No invoices found"
                        : "No matching invoices"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

// Status Badge Component
const StatusBadge = ({ mode }) => {
  const getStatusInfo = () => {
    switch (mode) {
      case INVOICE_MODES.CREATE:
        return { text: "New Invoice", className: "bg-blue-100 text-blue-800" };
      case INVOICE_MODES.EDIT:
        return { text: "Editing", className: "bg-yellow-100 text-yellow-800" };
      case INVOICE_MODES.VIEW:
        return { text: "View Only", className: "bg-gray-100 text-gray-800" };
      default:
        return { text: "Unknown", className: "bg-gray-100 text-gray-800" };
    }
  };

  const { text, className } = getStatusInfo();

  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-medium shadow-lg ${className}`}
    >
      {text}
    </span>
  );
};

// Print Template Component
const InvoicePrintTemplate = ({
  formData,
  tableData,
  grandTotal,
  paymentData,
  onClose,
}) => {
  const printRef = useRef();

  useEffect(() => {
    handlePrint();
  }, []);

  const handlePrint = () => {
    const printContent = printRef.current;
    const printWindow = window.open("", "_blank");

    // Calculate totals
    const subtotal = tableData
      .reduce((sum, item) => {
        return (
          sum + parseFloat(item.unitPrice) * parseFloat(item.quantity || 1)
        );
      }, 0)
      .toFixed(2);

    const totalDiscount = tableData
      .reduce((sum, item) => {
        const discountAmount =
          parseFloat(item.unitPrice) *
          (parseFloat(item.discount) / 100) *
          parseFloat(item.quantity || 1);
        return sum + discountAmount;
      }, 0)
      .toFixed(2);

    const finalAmount = (
      parseFloat(grandTotal) + parseFloat(formData.toBePaid || 0)
    ).toFixed(2);

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${formData.invoiceNumber}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
            
            body { 
              font-family: 'Inter', Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              font-size: 12px; 
              color: #333;
              line-height: 1.5;
            }
            
            .invoice-container {
              max-width: 800px;
              margin: 0 auto;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 24px;
              background: white;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            }
            
            .invoice-header { 
              text-align: center; 
              border-bottom: 2px solid #3b82f6; 
              padding-bottom: 4px; 
              margin-bottom: 24px; 
            }
            
            .company-name { 
              font-size: 28px; 
              font-weight: bold; 
              margin-bottom: 5px;
              color: #1e40af;
            }
            
            .company-details { 
              font-size: 14px; 
              color: #6b7280; 
              margin-bottom: 8px;
            }
            
            .invoice-title {
              font-size: 20px;
              font-weight: 600;
              color: #374151;
              margin: 16px 0;
            }
            
            .invoice-details { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 24px; 
              gap: 24px;
            }
            
            .customer-details, .invoice-info { 
              flex: 1;
              padding: 16px;
              background: #f9fafb;
              border-radius: 6px;
              border: 1px solid #e5e7eb;
            }
            
            .section-title { 
              font-weight: 600; 
              font-size: 15px; 
              margin-bottom: 12px; 
              color: #374151;
              border-bottom: 1px solid #e5e7eb; 
              padding-bottom: 8px; 
            }
            
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 24px 0; 
              border: 1px solid #e5e7eb;
              font-size: 12px; 
            }
            
            th, td { 
              border: 1px solid #e5e7eb; 
              padding: 12px; 
              text-align: left; 
            }
            
            th { 
              background-color: #f3f4f6; 
              font-weight: 600;
              color: #374151;
            }
            
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            
            .total-section { 
              margin-top: 24px; 
              border-top: 2px solid #3b82f6; 
              padding-top: 16px; 
            }
            
            .total-row { 
              display: flex; 
              justify-content: space-between; 
              margin: 4px 0; 
              padding: 1px 0;
            }
            
            .grand-total { 
              font-size: 18px; 
              font-weight: bold; 
              border-top: 2px solid #e5e7eb; 
              padding-top: 12px; 
              margin-top: 12px;
              color: #1e40af;
            }
            
            .payment-info {
              background: #f0f9ff;
              padding: 16px;
              border-radius: 6px;
              border: 1px solid #bae6fd;
              margin-top: 20px;
            }
            
            .footer { 
              margin-top: 10px; 
              text-align: center; 
              font-size: 12px; 
              color: #6b7280; 
              border-top: 1px solid #e5e7eb;
              padding-top: 16px;
            }
            
            .badge {
              padding: 4px 8px;
              border-radius: 4px;
              font-size: 12px;
              font-weight: 500;
            }
            
            .badge-product {
              background-color: #dbeafe;
              color: #1e40af;
            }
            
            .badge-service {
              background-color: #dcfce7;
              color: #166534;
            }
            
            @media print { 
              body { margin: 0; } 
              .no-print { display: none; } 
              .invoice-container {
                box-shadow: none;
                border: none;
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="invoice-header">
              <div class="company-name">AUTO CARE CENTER</div>
              <div class="company-details">
                123 Automotive Street, Colombo 05, Sri Lanka
                <br />
                Phone: (011) 234-5678 | Email: info@autocare.lk
              </div>
              <div class="invoice-title">INVOICE</div>
            </div>

            <div class="invoice-details">
              <div class="customer-details">
                <div class="section-title">Bill To:</div>
                <div><strong>Customer:</strong> ${
                  formData.customerName || "N/A"
                }</div>
                <div><strong>Vehicle:</strong> ${
                  formData.vehicleNumber || "N/A"
                }</div>
                <div><strong>Service At:</strong> ${
                  formData.serviceAt || "N/A"
                } km</div>
                <div><strong>Next Service:</strong> ${
                  formData.nextServiceKm || "N/A"
                } km / ${formData.nextServiceMonth || "N/A"}</div>
              </div>

              <div class="invoice-info">
                <div class="section-title">Invoice Details:</div>
                <div><strong>Invoice #:</strong> ${formData.invoiceNumber}</div>
                <div><strong>Date:</strong> ${formData.date}</div>
                <div><strong>Previous Balance:</strong> ${formatCurrency(
                  formData.toBePaid
                )}</div>
                ${
                  formData.description
                    ? `<div><strong>Description:</strong> ${formData.description}</div>`
                    : ""
                }
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                  <th class="text-right">Unit Price</th>
                  <th class="text-center">Qty</th>
                  <th class="text-right">Discount %</th>
                  <th class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${tableData
                  .map(
                    (item, index) => `
                  <tr key="${index}">
                    <td>
                      <span class="badge ${
                        item.type === "product"
                          ? "badge-product"
                          : "badge-service"
                      }">
                        ${item.type === "product" ? "Product" : "Service"}
                      </span>
                    </td>
                    <td>${item.description}</td>
                    <td class="text-right">${formatCurrency(
                      item.unitPrice
                    )}</td>
                    <td class="text-center">${item.quantity}</td>
                    <td class="text-right">${item.discount}%</td>
                    <td class="text-right">${formatCurrency(item.total)}</td>
                  </tr>
                `
                  )
                  .join("")}
                ${
                  tableData.length === 0
                    ? `
                  <tr>
                    <td colSpan="6" class="text-center" style="padding: 20px">
                      No items
                    </td>
                  </tr>
                `
                    : ""
                }
              </tbody>
            </table>

            <div class="total-section">
             <div class="total-row">
                <span>Grand Total:</span>
                <span>${formatCurrency(grandTotal)}</span>
              </div>
              ${
                formData.mainDiscount == 0
                  ? ""
                  : `
                    <div class="total-row">
                      <span>Special Discount:</span>
                      <span>${formData.mainDiscount}%</span>
                    </div>
                  `
              }
              <div class="total-row">
                <span>Previous Balance:</span>
                <span>${formatCurrency(formData.toBePaid)}</span>
              </div>
              <div class="total-row grand-total">
                <span>Final Price:</span>
                <span>${formatCurrency(
                  Number(formData.toBePaid) +
                    Number(
                      calculateServiceTotal(grandTotal, formData.mainDiscount)
                    )
                )}</span>
              </div>
            </div>

            ${
              paymentData.paidAmount
                ? `
              <div class="payment-info">
                <div class="section-title">Payment Information</div>
                <div class="total-row">
                  <span>Payment Method:</span>
                  <span>
                    ${
                      paymentData.paymentMethod === "1"
                        ? "Cash"
                        : paymentData.paymentMethod === "2"
                        ? "Check"
                        : paymentData.paymentMethod === "3"
                        ? "Card"
                        : paymentData.paymentMethod === "4"
                        ? "Bank Transfer"
                        : "N/A"
                    }
                  </span>
                </div>
                <div class="total-row">
                  <span>Paid Amount:</span>
                  <span>${formatCurrency(paymentData.paidAmount)}</span>
                </div>
                <div class="total-row">
                  <span>Balance:</span>
                  <span class="${
                    paymentData.balance > 0
                      ? "text-red-600 font-bold"
                      : "text-green-600 font-bold"
                  }">
                    ${formatCurrency(Math.abs(paymentData.balance))}
                    ${
                      paymentData.balance > 0
                        ? " (Due)"
                        : paymentData.balance < 0
                        ? " (Overpaid)"
                        : " (Paid)"
                    }
                  </span>
                </div>
              </div>
            `
                : ""
            }

            <div class="footer">
              <p>Thank you for your business!</p>
              <p>Terms & Conditions: Payment due within 30 days. Late payments may incur a 5% monthly fee.</p>
            </div>
          </div>
          
          <div class="no-print" style="margin-top: 20px; text-align: center;">
            <button onclick="window.print()" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
              Print Invoice
            </button>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 hidden">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b no-print">
          <h2 className="text-lg font-semibold">Invoice Preview</h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              <Printer size={16} /> Print
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4">
          <div ref={printRef} className="invoice-container">
            <div className="invoice-header">
              <div className="company-name">AUTO CARE CENTER</div>
              <div className="company-details">
                123 Automotive Street, Colombo 05, Sri Lanka
                <br />
                Phone: (011) 234-5678 | Email: info@autocare.lk
              </div>
              <div className="invoice-title">INVOICE</div>
            </div>

            <div className="invoice-details">
              <div className="customer-details">
                <div className="section-title">Bill To:</div>
                <div>
                  <strong>Customer:</strong> {formData.customerName || "N/A"}
                </div>
                <div>
                  <strong>Vehicle:</strong> {formData.vehicleNumber || "N/A"}
                </div>
                <div>
                  <strong>Service At:</strong> {formData.serviceAt || "N/A"} km
                </div>
                <div>
                  <strong>Next Service:</strong>{" "}
                  {formData.nextServiceKm || "N/A"} km /{" "}
                  {formData.nextServiceMonth || "N/A"}
                </div>
              </div>

              <div className="invoice-info">
                <div className="section-title">Invoice Details:</div>
                <div>
                  <strong>Invoice #:</strong> {formData.invoiceNumber}
                </div>
                <div>
                  <strong>Date:</strong> {formData.date}
                </div>
                <div>
                  <strong>Previous Balance:</strong>{" "}
                  {formatCurrency(formData.toBePaid)}
                </div>
                {formData.description && (
                  <div>
                    <strong>Description:</strong> {formData.description}
                  </div>
                )}
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                  <th className="text-right">Unit Price</th>
                  <th className="text-center">Qty</th>
                  <th className="text-right">Discount %</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <span
                        className={`badge ${
                          item.type === "product"
                            ? "badge-product"
                            : "badge-service"
                        }`}
                      >
                        {item.type === "product" ? "Product" : "Service"}
                      </span>
                    </td>
                    <td>{item.description}</td>
                    <td className="text-right">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="text-center">{item.quantity}</td>
                    <td className="text-right">{item.discount}%</td>
                    <td className="text-right">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
                {tableData.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center"
                      style={{ padding: "20px" }}
                    >
                      No items
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="total-section">
              <div className="total-row">
                <span>Grand Total:</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
              {formData.mainDiscount != 0 && (
                <div className="total-row">
                  <span>Special Discount:</span>
                  <span>{formData.mainDiscount}%</span>
                </div>
              )}
              <div className="total-row">
                <span>Previous Balance:</span>
                <span>{formatCurrency(formData.toBePaid)}</span>
              </div>
              <div className="total-row grand-total">
                <span>Final Price:</span>
                <span>
                  {formatCurrency(
                    Number(formData.toBePaid) +
                      Number(
                        calculateServiceTotal(grandTotal, formData.mainDiscount)
                      )
                  )}
                </span>
              </div>
            </div>

            {paymentData.paidAmount && (
              <div className="payment-info">
                <div className="section-title">Payment Information</div>
                <div className="total-row">
                  <span>Payment Method:</span>
                  <span>
                    {paymentData.paymentMethod === "1"
                      ? "Cash"
                      : paymentData.paymentMethod === "2"
                      ? "Check"
                      : paymentData.paymentMethod === "3"
                      ? "Card"
                      : paymentData.paymentMethod === "4"
                      ? "Bank Transfer"
                      : "N/A"}
                  </span>
                </div>
                <div className="total-row">
                  <span>Paid Amount:</span>
                  <span>{formatCurrency(paymentData.paidAmount)}</span>
                </div>
                <div className="total-row">
                  <span>Balance:</span>
                  <span
                    className={
                      paymentData.balance > 0
                        ? "text-red-600 font-bold"
                        : "text-green-600 font-bold"
                    }
                  >
                    {formatCurrency(Math.abs(paymentData.balance))}
                    {paymentData.balance > 0
                      ? " (Due)"
                      : paymentData.balance < 0
                      ? " (Overpaid)"
                      : " (Paid)"}
                  </span>
                </div>
              </div>
            )}

            <div className="footer">
              <p>Thank you for your business!</p>
              <p>
                Terms & Conditions: Payment due within 30 days. Late payments
                may incur a 5% monthly fee.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Invoice() {
  // Core state
  const [invoiceMode, setInvoiceMode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.INVOICE_MODE, INVOICE_MODES.CREATE)
  );
  const [currentInvoiceId, setCurrentInvoiceId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CURRENT_INVOICE_ID, null)
  );

  // Form states
  const [formMainData, setFormMainData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.FORM_DATA, INITIAL_FORM_DATA)
  );
  const [productData, setProductData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PRODUCT_DATA, INITIAL_PRODUCT_DATA)
  );
  const [serviceData, setServiceData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SERVICE_DATA, INITIAL_SERVICE_DATA)
  );
  const [tableData, setTableData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.TABLE_DATA, [])
  );
  const [selectedServices, setSelectedServices] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SELECTED_SERVICES, [])
  );
  const [paymentData, setPaymentData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PAYMENT_DATA, INITIAL_PAYMENT_DATA)
  );

  // Modal states
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [showInvoiceLoad, setShowInvoiceLoad] = useState(false);

  // Section visibility
  const [showProductSection, setShowProductSection] = useState(true);
  const [showServiceSection, setShowServiceSection] = useState(false);

  // Other states
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [selectedStocks, setSelectedStocks] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [employee, setEmployee] = useState([]);

  // Refs for keyboard navigation
  const productScannerRef = useRef();
  const serviceSelectorRef = useRef();

  // Hooks
  const { customerQuery } = useCustomer();
  const { productQuery } = useProduct();
  const { servicesQuery } = useServices();
  const { employeQuery } = useEmployee();

  const { invoiceQuery, addInvoiceMutation, updateInvoiceMutation } =
    useInvoice();

  const {
    notification,
    showNotification,
    hideNotification,
    showConfirm,
    getConfirmHandler,
    getCancelHandler,
  } = useNotification();

  // employee data
  useEffect(() => {
    if (employeQuery.isSuccess && employeQuery.data?.employee_details) {
      const convertedEmployee = employeQuery.data.employee_details.map(
        (emp) => ({
          empId: emp.emp_id,
          empName: emp.emp_name,
        })
      );
      setEmployee(convertedEmployee);
    }
  }, [employeQuery.isSuccess, employeQuery.data]);

  const generateInvoiceNumber = useCallback(() => {
    console.log("Generating invoice number...");
    console.log("Invoice query data:", invoiceQuery?.data);
    console.log("Invoice query success:", invoiceQuery?.isSuccess);

    // Wait for the query to be successful before generating
    if (!invoiceQuery?.isSuccess || !invoiceQuery?.data) {
      console.log("Query not ready, using default");
      return "INV-2025001";
    }

    const invoiceDetails = invoiceQuery.data.invoice_details;

    if (!invoiceDetails) {
      console.log("No invoice details found");
      return "INV-2025001";
    }

    // Handle both array and object formats
    let invoiceArray;
    if (Array.isArray(invoiceDetails)) {
      invoiceArray = invoiceDetails;
    } else if (typeof invoiceDetails === "object") {
      invoiceArray = Object.values(invoiceDetails);
    } else {
      console.log("Invalid invoice details format");
      return "INV-2025001";
    }

    if (invoiceArray.length === 0) {
      console.log("No invoices in database");
      return "INV-2025001";
    }

    // Sort invoices to get the latest one
    const sortedInvoices = invoiceArray.sort((a, b) => {
      if (a.inv_id && b.inv_id) {
        return b.inv_id - a.inv_id;
      }

      const aNum = parseInt((a.inv_number || "").replace(/\D/g, ""), 10) || 0;
      const bNum = parseInt((b.inv_number || "").replace(/\D/g, ""), 10) || 0;
      return bNum - aNum;
    });

    const lastInvoice = sortedInvoices[0];
    console.log("Using last invoice:", lastInvoice);

    return generateNumber(lastInvoice);
  }, [invoiceQuery.data, invoiceQuery.isSuccess]);

  // Memoized calculations
  const grandTotal = useMemo(() => {
    return tableData
      .reduce((sum, item) => sum + parseFloat(item.total || 0), 0)
      .toFixed(2);
  }, [tableData]);

  const finalAmount = useMemo(() => {
    return (
      Number(formMainData.toBePaid) +
      Number(calculateServiceTotal(grandTotal, formMainData.mainDiscount))
    ).toFixed(2);
  }, [formMainData.toBePaid, grandTotal, formMainData.mainDiscount]);

  const isReadOnly = invoiceMode === INVOICE_MODES.VIEW;

  // Auto-save functionality
  useEffect(() => {
    const autoSave = () => {
      saveToStorage(STORAGE_KEYS.FORM_DATA, formMainData);
      saveToStorage(STORAGE_KEYS.PRODUCT_DATA, productData);
      saveToStorage(STORAGE_KEYS.SERVICE_DATA, serviceData);
      saveToStorage(STORAGE_KEYS.TABLE_DATA, tableData);
      saveToStorage(STORAGE_KEYS.PAYMENT_DATA, paymentData);
      saveToStorage(STORAGE_KEYS.INVOICE_MODE, invoiceMode);
      saveToStorage(STORAGE_KEYS.CURRENT_INVOICE_ID, currentInvoiceId);
    };

    const timeoutId = setTimeout(autoSave, 1000);
    return () => clearTimeout(timeoutId);
  }, [
    formMainData,
    productData,
    serviceData,
    tableData,
    paymentData,
    invoiceMode,
    currentInvoiceId,
  ]);

  // Auto-fill paid amount when payment method changes to card, check, or bank transfer
  useEffect(() => {
    if (["2", "3", "4"].includes(paymentData.paymentMethod)) {
      // 2: Check, 3: Card, 4: Bank Transfer
      setPaymentData((prev) => ({
        ...prev,
        paidAmount: finalAmount,
      }));
    }
    console.log(finalAmount);
  }, [paymentData.paymentMethod, finalAmount]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Handle modal escape
      if (e.key === "Escape") {
        setShowCustomerForm(false);
        setShowStockModal(false);
        setShowPrintPreview(false);
        setShowKeyboardHelp(false);
        setShowInvoiceLoad(false);
        return;
      }

      // Don't trigger shortcuts when typing in inputs
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA" ||
        e.target.tagName === "SELECT"
      ) {
        return;
      }

      // Handle function keys
      switch (e.key) {
        case "F1":
          e.preventDefault();
          setShowCustomerForm(true);
          break;
        case "F2":
          e.preventDefault();
          productScannerRef.current?.focus();
          break;
        case "F3":
          e.preventDefault();
          serviceSelectorRef.current?.focus();
          break;
        case "F4":
          e.preventDefault();
          handleSaveInvoice();
          break;
        case "F5":
          e.preventDefault();
          setShowPrintPreview(true);
          break;
        case "F9":
          e.preventDefault();
          handleNewInvoice();
          break;
        case "F10":
          e.preventDefault();
          setShowInvoiceLoad(true);
          break;
        case "?":
          if (e.shiftKey) {
            e.preventDefault();
            setShowKeyboardHelp(true);
          }
          break;
      }

      // Handle Ctrl combinations
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "s":
            e.preventDefault();
            handleSaveInvoice();
            break;
          case "p":
            e.preventDefault();
            setShowPrintPreview(true);
            break;
          case "n":
            e.preventDefault();
            handleNewInvoice();
            break;
          case "l":
            e.preventDefault();
            setShowInvoiceLoad(true);
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [invoiceMode]);

  // Initialize data from APIs
  useEffect(() => {
    if (customerQuery.isSuccess && customerQuery.data?.customer_details) {
      const convertedCustomers = Object.values(
        customerQuery.data.customer_details
      ).map((item) => ({
        id: item.cus_id,
        name: item.cus_name,
        phone: item.cus_mobile,
        email: item.cus_email,
        registerDate: item.cus_reg_date,
        description: item.cus_desc,
        status: item.status_name,
        vehicles: item.vehicles,
        balance: item.balance || 0,
      }));
      setCustomers(convertedCustomers);
    }
  }, [customerQuery.isSuccess, customerQuery.data, invoiceQuery.data]);

  useEffect(() => {
    if (productQuery.isSuccess && productQuery.data?.model_details) {
      const convertedProducts = Object.values(
        productQuery.data.model_details
      ).map((item) => ({
        prdId: item.model_id,
        prdNum: item.model_nb,
        prdBrand: item.company_name,
        prdName: item.model_name,
        prdDescription: item.model_desc || "",
        stocks: item.stocks,
      }));
      setProducts(convertedProducts);
    }
  }, [productQuery.isSuccess, productQuery.data]);

  useEffect(() => {
    if (servicesQuery.isSuccess && servicesQuery.data?.servicetype_details) {
      const convertedServices = servicesQuery.data.servicetype_details.map(
        (item) => ({
          serviceID: item.ser_type_id,
          serviceName: item.ser_type_name,
          servicePrice: parseFloat(item.ser_type_price_value).toFixed(2),
          serviceDescription: item.ser_type_description || "",
        })
      );
      setServices(convertedServices);
    }
  }, [servicesQuery.isSuccess, servicesQuery.data]);

  // Calculate balance
  useEffect(() => {
    const totalAmount = parseFloat(finalAmount);
    const paidAmount = parseFloat(paymentData.paidAmount || 0);
    const balance = (totalAmount - paidAmount).toFixed(2);
    setPaymentData((prev) => ({ ...prev, balance }));
  }, [finalAmount, paymentData.paidAmount]);

  // Invoice CRUD operations
  const handleNewInvoice = useCallback(() => {
    setInvoiceMode(INVOICE_MODES.CREATE);
    setCurrentInvoiceId(null);
    setFormMainData({
      ...INITIAL_FORM_DATA,
      date: getCurrentDate(),
      invoiceNumber: generateInvoiceNumber(),
    });
    setProductData(INITIAL_PRODUCT_DATA);
    setServiceData(INITIAL_SERVICE_DATA);
    setTableData([]);
    setPaymentData(INITIAL_PAYMENT_DATA);
  }, []);

  const handleSaveInvoice = useCallback(async () => {
    if (isReadOnly) return;

    setSaving(true);
    try {
      // Prepare items for backend
      const inv_items = tableData
        .filter((item) => item.type === "product")
        .map((item) => {
          const payload = {
            stock_id: parseInt(item.stockId),
            inv_item_qty: parseFloat(item.quantity),
            inv_item_sold_price: parseFloat(item.unitPrice),
            inv_item_sold_discount: parseFloat(item.discount) || 0,
          };

          // For updates, include additional fields
          if (invoiceMode === INVOICE_MODES.EDIT && item.inv_item_id) {
            payload.inv_item_id = parseInt(item.inv_item_id);
            payload.inv_item_status = item.inv_item_status || "="; // "=", "+", or "-"
          }

          return payload;
        });

      // Prepare service types for backend
      const inv_service_types = tableData
        .filter((item) => item.type === "service")
        .map((item) => {
          const payload = {
            service_type_ser_type_id: parseInt(item.serviceId),
            invoice_has_service_type_discount: parseFloat(item.discount) || 0,
          };

          // For updates, include additional fields
          if (
            invoiceMode === INVOICE_MODES.EDIT &&
            item.invoice_has_service_type_id
          ) {
            payload.invoice_has_service_type_id = parseInt(
              item.invoice_has_service_type_id
            );
          }

          return payload;
        });

      // Prepare invoice payload according to backend structure
      const invoicePayload = {
        customer_cus_id: parseInt(formMainData.customerId) || 0,
        vehicle_vehi_id: parseInt(formMainData.vehicleId) || 0,
        employee_emp_id: parseInt(formMainData.empId) || 0,
        inv_desc: formMainData.description || "",
        inv_date: formMainData.date || "",
        inv_serviced_km: parseFloat(formMainData.serviceAt) || 0,
        inv_serviced_next_km: parseFloat(formMainData.nextServiceKm) || 0,
        inv_serviced_next_date: formMainData.nextServiceMonth || null,
        inv_service_discount: parseFloat(formMainData.mainDiscount) || 0,
        inv_service_types,
        inv_items,
        payment_methods_pm_id: paymentData.paymentMethod || "1",
      };

      // Add fields specific to create vs update
      if (invoiceMode === INVOICE_MODES.CREATE) {
        invoicePayload.inv_number = formMainData.invoiceNumber;
        invoicePayload.inv_to_be_paid =
          parseFloat(paymentData.balance) > 0
            ? Math.round(Math.abs(paymentData.balance))
            : 0;
      } else {
        invoicePayload.inv_id = parseInt(currentInvoiceId);
        invoicePayload.inv_to_be_paid = parseFloat(formMainData.toBePaid) || 0;
      }

      const invoicePayloadData = {
        ...invoicePayload,
        inv_total_paid: parseFloat(finalAmount) || 0,
      };

      console.log("Invoice Payload:", invoicePayloadData);

      console.log(finalAmount);

      let result;
      if (invoiceMode === INVOICE_MODES.CREATE) {
        result = await addInvoiceMutation.mutateAsync(invoicePayloadData);
      } else {
        result = await updateInvoiceMutation.mutateAsync({
          data: invoicePayload,
        });
      }

      console.log("Invoice 11:", result.data);
      if (result.data?.status === "success" || result.status === 200) {
        if (invoiceMode === INVOICE_MODES.CREATE) {
          setInvoiceMode(INVOICE_MODES.EDIT);
          setCurrentInvoiceId(result.data?.invoice_id || Date.now());
        }

        productQuery.refetch();
        customerQuery.refetch();

        showNotification(
          result.data?.message || "Invoice saved successfully!",
          "success"
        );
        console.log("Invoice saved:", result.data);
      } else {
        throw new Error(result.data?.message || "Failed to save invoice");
      }
    } catch (error) {
      console.error("Error saving invoice:", error);
      showNotification(
        `Error saving invoice: ${
          error.message || error.response?.data?.message || "Unknown error"
        }`,
        "error"
      );
    } finally {
      setSaving(false);
    }
  }, [
    formMainData,
    tableData,
    selectedServices,
    invoiceMode,
    currentInvoiceId,
    isReadOnly,
    addInvoiceMutation,
    updateInvoiceMutation,
  ]);

  const handleLoadInvoice = useCallback((invoice, mode) => {
    setInvoiceMode(mode);
    setCurrentInvoiceId(invoice.inv_id);

    // Load main invoice data
    setFormMainData({
      ...INITIAL_FORM_DATA,
      invoiceNumber: invoice.inv_number || "",
      date: invoice.inv_date || "",
      customerName: invoice.cus_name || "",
      vehicleNumber: invoice.vehi_plate_nb || "",
      toBePaid: (invoice.inv_to_be_paid || 0).toString(),
      serviceAt: (invoice.inv_serviced_km || "").toString(),
      nextServiceKm: (invoice.inv_serviced_next_km || "").toString(),
      nextServiceMonth: invoice.inv_serviced_next_date || "",
      description: invoice.inv_desc || "",
      customerId: (invoice.cus_id || "").toString(),
      vehicleId: (invoice.vehi_id || "").toString(),
      mainDiscount: (invoice.inv_service_discount || 0).toString(),
      empId: invoice.emp_id,
      empName: invoice.emp_name,
    });

    // Load table data (products and services)
    const tableItems = [];

    // Load products
    if (invoice.invoiceItems && invoice.invoiceItems.length > 0) {
      const productItems = invoice.invoiceItems.map((item, idx) => ({
        id: Date.now() + idx,
        inv_item_id: item.inv_item_id, // Store for updates
        stockId: item.stock_id,
        type: "product",
        description: `${item.company_name} ${item.model_name}`,
        unitPrice: item.inv_item_sold_price,
        discount: item.inv_item_sold_discount || 0,
        quantity: item.inv_item_qty,
        total: (
          item.inv_item_sold_price *
          item.inv_item_qty *
          (1 - (item.inv_item_sold_discount || 0) / 100)
        ).toFixed(2),
        inv_item_status: "=", // Default status for existing items
      }));
      tableItems.push(...productItems);
    }

    // Load services
    if (invoice.ser_type_names && invoice.ser_type_names.length > 0) {
      const serviceItems = invoice.ser_type_names.map((service, idx) => ({
        id: Date.now() + 1000 + idx,
        invoice_has_service_type_id: service.invoice_has_service_type_id, // Store for updates
        serviceId: service.service_type_ser_type_id,
        type: "service",
        description: service.ser_type_name,
        unitPrice: service.ser_type_price_value,
        discount: service.invoice_has_service_type_discount || 0,
        quantity: 1, // Services typically have quantity 1
        total: (
          service.ser_type_price_value *
          (1 - (service.invoice_has_service_type_discount || 0) / 100)
        ).toFixed(2),
      }));
      tableItems.push(...serviceItems);
    }

    setTableData(tableItems);
    setShowInvoiceLoad(false);
  }, []);

  const handleDeleteInvoice = useCallback(
    async (invoiceId,invNumber) => {
      showConfirm(
        `Are you sure you want to deactivate invoice Number: ${invNumber} ? This action cannot be undo.`,
        async () => {
          try {
            const result = await updateInvoiceMutation.mutateAsync({
              data: { inv_id: invoiceId },
            });

            if (result.data?.status === "success" || result.status === 200) {
              showNotification(
                result.data?.message || "Invoice deactivated successfully!",
                "success"
              );
              invoiceQuery.refetch();
            } else {
              throw new Error(result.data?.message || "Failed to deactivate");
            }
          } catch (error) {
            console.error("Error deleting invoice:", error);
            showNotification(
              `Error: ${
                error.message ||
                error.response?.data?.message ||
                "Unknown error"
              }`,
              "error"
            );
          }
        },
        () => {
          showNotification("Deactivation cancelled", "info");
        },
        {
          type: "warning",
          title: "Cancel Invoice?",
          confirmText: "Yes, Deactivate",
          cancelText: "Cancel",
        }
      );
    },
    [updateInvoiceMutation, invoiceQuery]
  );

  // Cancel invoice function
  const handleCancelInvoice = useCallback(() => {
    showNotification(
      "Are you sure you want to cancel this invoice? All unsaved changes will be lost.",
      "warning",
      true,
      () => {
        // Confirm callback
        handleNewInvoice();
        hideNotification();
      },
      () => {
        // Cancel callback
        hideNotification();
      }
    );
  }, [handleNewInvoice]);

  // Form handlers
  const handleFormChange = useCallback(
    (e) => {
      if (isReadOnly) return;

      const { name, value } = e.target;

      if (INITIAL_FORM_DATA.hasOwnProperty(name)) {
        setFormMainData((prev) => ({ ...prev, [name]: value }));
      } else if (INITIAL_PRODUCT_DATA.hasOwnProperty(name)) {
        setProductData((prev) => ({ ...prev, [name]: value }));
        if (name === "productNewPrice") {
          handleProductPriceChange(value);
        }
      } else if (INITIAL_SERVICE_DATA.hasOwnProperty(name)) {
        setServiceData((prev) => ({ ...prev, [name]: value }));
        if (name === "serviceNewPrice") {
          handleServicePriceChange(value);
        }
      }
    },
    [isReadOnly]
  );

  const handlePaymentChange = useCallback(
    (e) => {
      if (isReadOnly) return;

      const { name, value } = e.target;
      setPaymentData((prev) => ({ ...prev, [name]: value }));
    },
    [isReadOnly]
  );

  // Product/Service management
  const handleProductPriceChange = (newPrice) => {
    setProductData((prev) => {
      const discount = calculateDiscount(prev.productPrice, newPrice);
      return {
        ...prev,
        productNewPrice: newPrice,
        productDiscount: discount.toString(),
      };
    });
  };

  const handleServicePriceChange = (newPrice) => {
    setServiceData((prev) => {
      const discount = calculateDiscount(prev.servicePrice, newPrice);
      return {
        ...prev,
        serviceNewPrice: newPrice,
        serviceDiscount: discount.toString(),
      };
    });
  };

  const calculateDiscount = (originalPrice, newPrice) => {
    const original = parseFloat(originalPrice);
    const newP = parseFloat(newPrice);
    if (isNaN(original) || isNaN(newP) || original <= 0) return 0;
    const percentage = ((original - newP) / original) * 100;
    return Math.max(0, Math.min(100, percentage.toFixed(2)));
  };

  const handleSelectService = (serviceName) => {
    const selected = services.find((s) => s.serviceName === serviceName);
    if (selected) {
      setServiceData((prev) => ({
        ...prev,
        serviceName: selected.serviceName,
        servicePrice: selected.servicePrice,
        serviceDiscount: "0",
        serviceTypeId: selected.serviceID,
      }));
    }
  };

  const handleAddProduct = useCallback(() => {
    if (
      isReadOnly ||
      !productData.productName ||
      !productData.productPrice ||
      !productData.quantity ||
      !productData.stockId
    ) {
      if (!isReadOnly)
        showNotification(
          "Please fill in required product fields including stock selection",
          "warning"
        );
      return;
    }

    if (productData.currentQuantity < productData.quantity) {
      showNotification(
        `Only ${productData.currentQuantity} products are available in stock.`,
        "warning"
      );
      return;
    }

    const total = calculateProductTotal(
      productData.productPrice || productData.productNewPrice,
      productData.productDiscount,
      productData.quantity
    );

    setTableData((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.stockId === productData.stockId
      );

      if (existingIndex !== -1) {
        const updatedItem = { ...prev[existingIndex] };
        updatedItem.quantity = (
          parseInt(updatedItem.quantity) + parseInt(productData.quantity)
        ).toString();
        updatedItem.total = calculateProductTotal(
          updatedItem.unitPrice,
          updatedItem.discount,
          updatedItem.quantity
        );

        const updatedTable = [...prev];
        updatedTable[existingIndex] = updatedItem;
        return updatedTable;
      } else {
        const newItem = {
          id: Date.now(),
          stockId: productData.stockId,
          type: "product",
          description: `${productData.brand} ${productData.productName}`,
          unitPrice: productData.productPrice || productData.productNewPrice,
          discount: parseFloat(productData.productDiscount) || 0,
          quantity: productData.quantity,
          total,
        };
        return [...prev, newItem];
      }
    });

    setProductData(INITIAL_PRODUCT_DATA);
  }, [productData, isReadOnly]);

  const handleAddService = useCallback(() => {
    if (
      isReadOnly ||
      !serviceData.serviceName ||
      !serviceData.servicePrice ||
      !serviceData.serviceTypeId
    ) {
      if (!isReadOnly)
        showNotification("Please fill in required service fields", "warning");
      return;
    }

    const total = calculateServiceTotal(
      serviceData.servicePrice || serviceData.serviceNewPrice,
      serviceData.serviceDiscount
    );

    setTableData((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.type === "service" &&
          item.serviceId === serviceData.serviceTypeId
      );

      if (existingIndex !== -1) {
        // Service already exists, you might want to handle this differently
        showNotification("Service already added", "info");
        return prev;
      } else {
        const newItem = {
          id: Date.now(),
          serviceId: serviceData.serviceTypeId,
          type: "service",
          description: serviceData.serviceName,
          unitPrice: serviceData.servicePrice || serviceData.serviceNewPrice,
          discount: parseFloat(serviceData.serviceDiscount) || 0,
          quantity: 1, // Services typically have quantity 1
          total,
        };
        return [...prev, newItem];
      }
    });

    setServiceData(INITIAL_SERVICE_DATA);
  }, [serviceData, isReadOnly]);

  const removeTableItem = useCallback(
    (id) => {
      if (isReadOnly) return;
      setTableData((prev) => prev.filter((item) => item.id !== id));
    },
    [isReadOnly]
  );

  const removeService = useCallback(
    (serviceID) => {
      if (isReadOnly) return;
      setTableData((prev) =>
        prev.filter(
          (item) => !(item.type === "service" && item.serviceId === serviceID)
        )
      );
    },
    [isReadOnly]
  );

  // Customer management
  const findCustomerByVehicleNumber = useCallback(
    (plateNumber) => {
      if (!plateNumber.trim()) {
        setFormMainData((prev) => ({
          ...prev,
          customerName: "",
          toBePaid: "",
          customerId: "",
          vehicleId: "",
        }));
        return;
      }

      const foundCustomer = customers.find(
        (customer) =>
          customer.vehicles &&
          Object.values(customer.vehicles).some(
            (vehicle) =>
              vehicle.plate &&
              vehicle.plate.toLowerCase() === plateNumber.toLowerCase()
          )
      );

      if (foundCustomer) {
        const vehicle = Object.values(foundCustomer.vehicles).find(
          (v) => v.plate.toLowerCase() === plateNumber.toLowerCase()
        );

        setFormMainData((prev) => ({
          ...prev,
          customerName: foundCustomer.name,
          toBePaid: foundCustomer.balance?.toString() || "10.00",
          customerId: foundCustomer.id.toString(),
          vehicleId: vehicle?.vehi_id?.toString() || "",
        }));
      } else {
        setFormMainData((prev) => ({
          ...prev,
          customerName: "Not found",
          toBePaid: "",
          customerId: "",
          vehicleId: "",
        }));
      }
    },
    [customers]
  );

  const handleVehicleNumberEnter = useCallback(
    (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        findCustomerByVehicleNumber(formMainData.vehicleNumber);
      }
    },
    [formMainData.vehicleNumber, findCustomerByVehicleNumber]
  );

  const handleSaveCustomer = useCallback(() => {
    if (!selectedCustomer || !selectedVehicle) {
      showNotification("Please select a customer and a vehicle", "warning");
      return;
    }

    setFormMainData((prev) => ({
      ...prev,
      customerName: selectedCustomer.name,
      vehicleNumber: selectedVehicle.plate,
      toBePaid: selectedCustomer.balance?.toString() || "00.00",
      customerId: selectedCustomer.id.toString(),
      vehicleId:
        selectedVehicle.vehi_id?.toString() ||
        selectedVehicle.id?.toString() ||
        "",
    }));

    setShowCustomerForm(false);
    setSelectedCustomer(null);
    setSelectedVehicle("");
    setSearchQuery("");
  }, [selectedCustomer, selectedVehicle]);

  // Product scanning
  const handleProductIdScan = useCallback(
    (prdNum) => {
      if (!prdNum.trim()) return;

      const foundProduct = products.find((p) => p.prdNum === prdNum);

      if (foundProduct) {
        const availableStocks = foundProduct.stocks.filter(
          (s) => s.stkQuantity > 0
        );

        if (availableStocks.length > 1) {
          setSelectedStocks(availableStocks);
          setShowStockModal(true);
        } else if (availableStocks.length === 1) {
          autofillProduct(foundProduct, availableStocks[0]);
        } else {
          showNotification("No stock available for this product", "warning");
        }
      } else {
        showNotification("Product not found!", "info");
      }
    },
    [products]
  );

  const autofillProduct = useCallback((product, stock) => {
    setProductData({
      prdNum: product.prdNum,
      productName: product.prdName,
      brand: product.prdBrand,
      productPrice: stock.stkSellPrice.toString(),
      productNewPrice: "",
      productDiscount: "0",
      quantity: "",
      stockId: stock.stockId.toString(),
      currentQuantity: stock.stkQuantity,
    });
    setShowStockModal(false);
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) =>
      customer.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [customers, searchQuery]);

  // Initialize component
  useEffect(() => {
    if (
      invoiceMode === INVOICE_MODES.CREATE &&
      !formMainData.invoiceNumber &&
      invoiceQuery.isSuccess
    ) {
      setFormMainData((prev) => ({
        ...prev,
        date: getCurrentDate(),
        invoiceNumber: generateInvoiceNumber(),
      }));
    }
  }, [
    invoiceMode,
    formMainData.invoiceNumber,
    invoiceQuery.isSuccess,
    generateInvoiceNumber,
  ]);

  return (
    <MainLayout title="Invoice Management">
      <div className="flex flex-col gap-4 mb-4">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Invoice Management</h1>
            <StatusBadge mode={invoiceMode} />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowKeyboardHelp(true)}
              className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg shadow-lg hover:bg-gray-200"
              title="Keyboard Shortcuts (Shift+?)"
            >
              Shortcuts
            </button>
            <button
              onClick={() => setShowInvoiceLoad(true)}
              className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700"
            >
              <RefreshCw size={16} />
              Load (F10)
            </button>
            <button
              onClick={handleNewInvoice}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700"
            >
              <Plus size={16} />
              New (F9)
            </button>
            {/* <button
              onClick={handleCancelInvoice}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg shadow-lg hover:bg-red-700"
            >
              <Ban size={16} />
              Cancel
            </button> */}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 p-3 bg-gray-50 rounded-lg">
          <button
            onClick={handleSaveInvoice}
            disabled={saving || isReadOnly}
            className="flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save (F4)"}
          </button>
          <button
            onClick={() => setShowPrintPreview(true)}
            disabled={tableData.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Printer size={16} />
            Print (F5)
          </button>
          <button
            onClick={() => setShowCustomerForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg bg-purple-600 text-white hover:bg-purple-700"
          >
            <Search size={16} />
            Customer (F1)
          </button>
        </div>

        {/* Loading States */}
        {(addInvoiceMutation.isPending ||
          updateInvoiceMutation.isPending ||
          updateInvoiceMutation.isPending) && (
          <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-40">
            <div className="bg-white p-4 rounded-lg shadow-lg flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span>
                {addInvoiceMutation.isPending && "Creating invoice..."}
                {updateInvoiceMutation.isPending && "Updating invoice..."}
                {updateInvoiceMutation.isPending && "Deleting invoice..."}
              </span>
            </div>
          </div>
        )}

        {/* Invoice Main Details */}
        <div className="flex flex-wrap gap-3">
          {Object.entries(formMainData).map(([key, val]) => {
            // Skip internal fields that shouldn't be displayed as inputs
            if (["customerId", "vehicleId", "empId", "empName"].includes(key))
              return null;

            // Default input for other fields
            return (
              <CustomInput
                key={key}
                name={key}
                placeholder={key
                  .replace(/([A-Z])/g, " $1")
                  .replace(/\b\w/g, (char) => char.toUpperCase())}
                label={key
                  .replace(/([A-Z])/g, " $1")
                  .replace(/\b\w/g, (char) => char.toUpperCase())}
                value={val}
                onChange={handleFormChange}
                onKeyDown={
                  key === "vehicleNumber" ? handleVehicleNumberEnter : undefined
                }
                type={
                  key === "date" || key === "nextServiceMonth" ? "date" : "text"
                }
                className={
                  key === "description" ? "w-[410px]" : "w-full sm:w-[200px]"
                }
                autoFocus={key === "invoiceNumber"}
                disabled={
                  isReadOnly ||
                  (key === "invoiceNumber" &&
                    invoiceMode === INVOICE_MODES.EDIT)
                }
              />
            );
          })}

          {/* Employee Select - Added separately */}
          <div className="w-full sm:w-[200px]">
            <label className="block mb-1 text-[12px] font-medium text-gray-400">
              Employee
            </label>
            <Select
              value={formMainData.empId} // Use empId as value for selection
              onValueChange={(selectedEmpId) => {
                const selectedEmployee = employee.find(
                  (emp) => emp.empId === selectedEmpId
                );
                if (selectedEmployee) {
                  setFormMainData((prev) => ({
                    ...prev,
                    empId: selectedEmpId,
                    empName: selectedEmployee.empName,
                  }));
                }
              }}
              disabled={isReadOnly}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select Employee">
                  {formMainData.empName || "Select Employee"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {employee.length > 0 ? (
                    employee.map((emp, index) => (
                      <SelectItem key={index} value={emp.empId}>
                        {emp.empName}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="0" disabled>
                      No employee
                    </SelectItem>
                  )}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Product Section */}
        <div className="borde rounded-xl shadow-lg mt-2">
          <button
            className="w-full text-left px-4 py-2 bg-gray-100 font-semibold flex justify-between items-center"
            onClick={() => setShowProductSection(!showProductSection)}
          >
            <span>Product Section (F2 to focus scanner)</span>
            <span>{showProductSection ? "−" : "+"}</span>
          </button>
          {showProductSection && (
            <div className="p-4 space-y-0">
              <div className="flex flex-wrap gap-3">
                {Object.entries(productData)
                  .filter(([key]) => key !== "stockId")
                  .map(([key, val]) => (
                    <CustomInput
                      key={key}
                      ref={key === "prdNum" ? productScannerRef : undefined}
                      name={key}
                      placeholder={key
                        .replace(/([A-Z])/g, " $1")
                        .replace(/\b\w/g, (char) => char.toUpperCase())}
                      label={key
                        .replace(/([A-Z])/g, " $1")
                        .replace(/\b\w/g, (char) => char.toUpperCase())}
                      value={val}
                      onChange={handleFormChange}
                      onKeyDown={
                        key === "prdNum"
                          ? (e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleProductIdScan(val);
                              }
                            }
                          : undefined
                      }
                      className="w-full sm:w-[180px]"
                      disabled={isReadOnly}
                    />
                  ))}
              </div>
              <div className="flex justify-end">
                <button
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 disabled:opacity-50"
                  onClick={handleAddProduct}
                  disabled={
                    isReadOnly ||
                    !productData.productName ||
                    !productData.productPrice ||
                    !productData.quantity ||
                    !productData.stockId ||
                    !productData.currentQuantity >= productData.quantity
                  }
                >
                  Add Product
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Service Section */}
        <div className="borde rounded-xl shadow-lg">
          <button
            className="w-full text-left px-4 py-2 bg-gray-100 font-semibold flex justify-between items-center"
            onClick={() => setShowServiceSection(!showServiceSection)}
          >
            <span>Service Section (F3 to focus selector)</span>
            <span>{showServiceSection ? "−" : "+"}</span>
          </button>
          {showServiceSection && (
            <div className="p-4 space-y-4">
              <div className="flex flex-wrap gap-3">
                <div>
                  <span className="block mb-1 text-[12px] font-medium text-gray-400">
                    Service
                  </span>
                  <Select
                    onValueChange={handleSelectService}
                    value={serviceData.serviceName || ""}
                    disabled={isReadOnly}
                  >
                    <SelectTrigger
                      ref={serviceSelectorRef}
                      className="w-[200px]"
                    >
                      <SelectValue placeholder="Select Service" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {services.length > 0 ? (
                          services.map((service) => (
                            <SelectItem
                              key={service.serviceID}
                              value={service.serviceName}
                            >
                              {service.serviceName}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="none" disabled>
                            No Services
                          </SelectItem>
                        )}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <CustomInput
                  name="servicePrice"
                  placeholder="Service Price"
                  label="Service Price"
                  value={serviceData.servicePrice}
                  onChange={handleFormChange}
                  type="number"
                  className="w-full sm:w-[200px]"
                  disabled={isReadOnly}
                />
                <CustomInput
                  name="serviceNewPrice"
                  placeholder="Service New Price"
                  label="Service New Price"
                  value={serviceData.serviceNewPrice}
                  onChange={handleFormChange}
                  type="number"
                  className="w-full sm:w-[200px]"
                  disabled={isReadOnly}
                />
                <CustomInput
                  name="serviceDiscount"
                  placeholder="Discount "
                  label="Discount %"
                  value={serviceData.serviceDiscount}
                  onChange={handleFormChange}
                  type="text"
                  className="w-full sm:w-[150px]"
                  disabled={isReadOnly}
                />
              </div>
              <div className="flex justify-end">
                <button
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 disabled:opacity-50"
                  onClick={handleAddService}
                  disabled={
                    isReadOnly ||
                    !serviceData.serviceName ||
                    !serviceData.servicePrice ||
                    !serviceData.serviceTypeId
                  }
                >
                  Add Service
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Invoice Table */}
        <div className="mt-6 overflow-auto">
          <table className="min-w-full border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-3 py-2 text-left">Type</th>
                <th className="border px-3 py-2 text-left">Description</th>
                <th className="border px-3 py-2 text-right">Unit Price</th>
                <th className="border px-3 py-2 text-center">Quantity</th>
                <th className="border px-3 py-2 text-right">Discount %</th>
                <th className="border px-3 py-2 text-right">Total</th>
                {!isReadOnly && (
                  <th className="border px-3 py-2 text-center">Action</th>
                )}
              </tr>
            </thead>
            <tbody>
              {tableData.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="border px-3 py-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        item.type === "product"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {item.type === "product" ? "Product" : "Service"}
                    </span>
                  </td>
                  <td className="border px-3 py-2">{item.description}</td>
                  <td className="border px-3 py-2 text-right">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="border px-3 py-2 text-center">
                    {item.quantity}
                  </td>
                  <td className="border px-3 py-2 text-right">
                    {item.discount}%
                  </td>
                  <td className="border px-3 py-2 text-right font-medium">
                    {formatCurrency(item.total)}
                  </td>
                  {!isReadOnly && (
                    <td className="border px-3 py-2 text-center">
                      <button
                        onClick={() => {
                          if (item.type === "service") {
                            removeService(item.serviceId);
                          } else {
                            removeTableItem(item.id);
                          }
                        }}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Remove item"
                      >
                        <X size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {tableData.length === 0 && (
                <tr>
                  <td
                    colSpan={isReadOnly ? 6 : 7}
                    className="text-center text-gray-500 py-8"
                  >
                    No items added yet. Add products or services above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Invoice Summary */}
        <div className="flex flex-col gap-4 w-lg ml-auto">
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-md">
              <span>Grand Total:</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
            <div className="flex justify-between items-center text-md">
              <span>To be Paid:</span>
              <span>{formatCurrency(formMainData.toBePaid)}</span>
            </div>
            <div className="flex justify-between items-center text-md">
              <span>Discount:</span>
              <span>{formMainData.mainDiscount}%</span>
            </div>
            <hr />
            <div className="flex justify-between items-center text-lg font-bold mt-1">
              <span>Final Price:</span>
              <span>{formatCurrency(finalAmount)}</span>
            </div>
          </div>

          {!isReadOnly && (
            <div className="flex flex-col gap-2">
              <select
                name="paymentMethod"
                value={paymentData.paymentMethod}
                onChange={handlePaymentChange}
                className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Payment Method</option>
                <option value="1">Cash</option>
                <option value="2">Check</option>
                <option value="3">Card</option>
                <option value="4">Bank Transfer</option>
              </select>

              <CustomInput
                name="paidAmount"
                placeholder="Paid Amount"
                type="number"
                value={paymentData.paidAmount}
                onChange={handlePaymentChange}
                className="w-full"
              />

              <div className="flex justify-between items-center">
                <span>Balance:</span>
                <span
                  className={`text-lg font-bold ${
                    parseFloat(paymentData.balance) > 0
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  {formatCurrency(Math.abs(paymentData.balance).toFixed(2))}{" "}
                  {parseFloat(paymentData.balance) < 0 ? "(Overpaid)" : "(Due)"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Customer Selection Modal */}
        {showCustomerForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-6xl max-h-[90vh] p-6 rounded-xl overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Select Customer</h2>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      className="w-[300px] pl-9 pr-9 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Search customers..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <a href="/customer">
                    <button className="p-2 text-white  bg-green-500 hover:bg-green-600 rounded-lg shadow-lg px-4 cursor-pointer">
                      New Customer
                    </button>
                  </a>
                  <button
                    onClick={() => setShowCustomerForm(false)}
                    className="p-2 text-white  bg-gray-800 hover:bg-gray-950 rounded-lg"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto shadow-lg rounded-lg">
                <table className="min-w-full">
                  <thead className="bg-blue-100 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-gray-900">
                        Customer
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-gray-900">
                        Contact
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-gray-900">
                        Vehical
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-gray-900">
                        Description
                      </th>
                      <th className="px-4 py-3 text-right font-medium text-gray-900">
                        To be Paid{" "}
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-gray-900">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((customer) => (
                        <tr
                          key={customer.id}
                          className={`border-t hover:bg-gray-100 ${
                            selectedCustomer?.id === customer.id
                              ? "bg-blue-50"
                              : ""
                          }`}
                        >
                          <td className="px-4 py-3">{customer.name}</td>
                          <td className="px-4 py-3">
                            <div>{customer.phone}</div>
                            <div className="text-xs text-gray-500">
                              {customer.email}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Select
                              onValueChange={(value) => {
                                const vehicle = Object.values(
                                  customer.vehicles
                                )?.find(
                                  (v) => `${v.brand}-${v.plate}` === value
                                );
                                setSelectedCustomer(customer);
                                setSelectedVehicle(vehicle);
                              }}
                              value={
                                selectedVehicle &&
                                selectedCustomer?.id === customer.id
                                  ? `${selectedVehicle.brand}-${selectedVehicle.plate}`
                                  : ""
                              }
                            >
                              <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="Select Vehicle" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {Object.values(customer.vehicles)?.length >
                                  0 ? (
                                    Object.values(customer.vehicles).map(
                                      (vehicle, index) => (
                                        <SelectItem
                                          key={index}
                                          value={`${vehicle.brand}-${vehicle.plate}`}
                                        >
                                          {vehicle.brand} - {vehicle.plate}
                                        </SelectItem>
                                      )
                                    )
                                  ) : (
                                    <SelectItem value="none" disabled>
                                      No Vehicles
                                    </SelectItem>
                                  )}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="py-3 truncate">
                            {customer.description || "N/A"}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {customer.balance > 0 ? (
                              <span className="text-red-600 font-medium">
                                {formatCurrency(customer.balance)}
                              </span>
                            ) : (
                              <span className="text-green-600">Paid</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-lg text-xs shadow-xl ${
                                customer.status === "Active"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {customer.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={6}
                          className="text-center text-gray-500 py-6"
                        >
                          No customer found matching your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2 mt-5 pt-5 borde">
                <button
                  onClick={() => setShowCustomerForm(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 shadow-lg"
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg disabled:opacity-50"
                  onClick={handleSaveCustomer}
                  disabled={!selectedCustomer || !selectedVehicle}
                >
                  Select Customer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stock Selection Modal */}
        {showStockModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-96 max-h-[80vh] overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Select Stock</h2>
                <button
                  onClick={() => setShowStockModal(false)}
                  className="p-1 text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-auto">
                <div className="space-y-2">
                  {selectedStocks
                    .filter((stock) => stock.stkQuantity > 0)
                    .map((stock) => (
                      <div
                        key={stock.stockId}
                        className="p-3 border rounded-lg hover:bg-gray-100 cursor-pointer transition-colors shadow-lg"
                        onClick={() => {
                          const product = products.find((p) =>
                            p.stocks.some((s) => s.stockId === stock.stockId)
                          );
                          if (product) {
                            autofillProduct(product, stock);
                          }
                        }}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-lg">
                              {formatCurrency(stock.stkSellPrice)}
                            </p>
                            <p className="text-sm text-gray-600">
                              Available: {stock.stkQuantity} units
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Stock ID</p>
                            <p className="text-sm font-mono">{stock.stockId}</p>
                          </div>
                        </div>
                        {stock.stkDescription && (
                          <p className="text-sm text-gray-600 mt-2">
                            {stock.stkDescription}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Print Preview Modal */}
        {showPrintPreview && (
          <InvoicePrintTemplate
            formData={formMainData}
            tableData={tableData}
            grandTotal={grandTotal}
            paymentData={paymentData}
            onClose={() => setShowPrintPreview(false)}
          />
        )}

        {/* Keyboard Shortcuts Modal */}
        <KeyboardShortcutsModal
          isOpen={showKeyboardHelp}
          onClose={() => setShowKeyboardHelp(false)}
        />

        {/* Invoice Load Modal */}
        <InvoiceLoadModal
          isOpen={showInvoiceLoad}
          onClose={() => setShowInvoiceLoad(false)}
          onLoad={handleLoadInvoice}
          onDelete={handleDeleteInvoice}
          invoices={invoiceQuery.data?.invoice_details || []}
          loading={invoiceQuery.isLoading}
        />
      </div>

      {/* Notification */}
      <Notification
        notification={notification}
        onClose={hideNotification}
        onConfirm={getConfirmHandler()} // Execute the stored function
        onCancel={getCancelHandler()} // Execute the stored function
      />
    </MainLayout>
  );
}

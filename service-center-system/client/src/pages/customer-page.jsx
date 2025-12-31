import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Plus,
  FileText,
  Download,
  FileSpreadsheet,
  FileTextIcon,
  Edit,
  X,
  Printer,
  Eye,
} from "lucide-react";
import { MainLayout } from "../layouts/main-layout";
import { exportToExcel } from "../components/export/ExportToExcel";
import { exportToPDF } from "../components/export/ExportToPDF";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";


import { useCustomer } from "@/hooks/useCustomer";
import Notification from "@/components/CustomComponent/Notification";
import { useNotification } from "@/hooks/useNotification";
import { useBrand } from "@/hooks/useBrand";
import { useVehical } from "@/hooks/useVehical";
import { useProduct } from "@/hooks/useProduct";
import { useInvoice } from "@/hooks/useInvoice";
import { formatCurrency } from "@/utils/helper";
import CONFIG from "@/config";

export default function Customer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showVehicleDetailsForm, setShowVehicleDetailsForm] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [balanceType, setBalanceType] = useState("All");
  const [customers, setCustomers] = useState([]);
  const [company, setCompany] = useState([]);
  const [newCompany, setNewCompany] = useState({ supCompanyName: "" });
  const [model, setModel] = useState([]);
  const [newModel, setNewModel] = useState({ modelName: "" });
  const [vehicleInvoices, setVehicleInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceItems, setInvoiceItems] = useState([]);

  const [customerFormData, setCustomerFormData] = useState({
    name: "",
    phone: "",
    email: "",
    description: "",
  });

  const [vehicleFormData, setVehicleFormData] = useState({
    brand: "",
    model: "",
    year: "",
    plate: "",
    description: "",
  });

  const {
    modelQuery,
    vehicalQuery,
    addVehicalMutation,
    updateVehicalMutation,
    deleteVehicalMutation,
  } = useVehical();

  const {
    productQuery,
    addProductMutation,
    updateProductMutation,
    deleteProductMutation,
  } = useProduct();

  useEffect(() => {
    if (modelQuery.isSuccess && modelQuery.data?.model_details) {
      const convertedModelDetails = modelQuery.data.model_details.map(
        (item) => ({
          companyId: item.company_id,
          modelId: item.model_id,
          modelName: item.model_name,
        })
      );
      setModel(convertedModelDetails);
    }
  }, [modelQuery.isSuccess, modelQuery.data]);

  const {
    customerQuery,
    addCustomerMutation,
    updateCustomerMutation,
    deleteCustomerMutation,
  } = useCustomer();

  const {
    brandQuery,
    brandProductQuery,
    brandVehicalQuery,
    addBrandMutation,
    updateBrandMutation,
    deleteBrandMutation,
  } = useBrand();

  useEffect(() => {
    if (
      brandVehicalQuery.isSuccess &&
      brandVehicalQuery.data?.company_details
    ) {
      const convertedCompanyDetails =
        brandVehicalQuery.data.company_details.map((item) => ({
          companyId: item.company_id,
          supCompanyName: item.company_name,
        }));
      setCompany(convertedCompanyDetails);
    }
  }, [brandVehicalQuery.isSuccess, brandVehicalQuery.data]);

  // Transform and set data
  useEffect(() => {
    if (customerQuery.isSuccess && customerQuery.data?.customer_details) {
      const convertedCustomer = Object.values(
        customerQuery.data.customer_details
      ).map((item) => ({
        id: item.cus_id,
        name: item.cus_name,
        phone: item.cus_mobile,
        email: item.cus_email,
        registerDate: item.cus_reg_date,
        balance: item.balance || 0,
        description: item.cus_desc,
        status: item.status,
        vehicles: item.vehicles || {},
      }));
      setCustomers(convertedCustomer);
    }
  }, [customerQuery.isSuccess, customerQuery.data]);

  const { notification, showNotification, hideNotification } =
    useNotification();

  // Use the invoice hook
  const { invoiceQuery } = useInvoice();

  // Load vehicle invoices when a vehicle is selected
  useEffect(() => {
    if (
      showVehicleDetailsForm &&
      invoiceQuery.isSuccess &&
      invoiceQuery.data?.invoice_details
    ) {
      // Extract invoices from the vehicle object
      const vehicleInvoiceData = showVehicleDetailsForm.invoice
        ? Object.values(showVehicleDetailsForm.invoice)
        : [];

      setVehicleInvoices(vehicleInvoiceData);
    }
  }, [showVehicleDetailsForm, invoiceQuery.isSuccess, invoiceQuery.data]);

  // Load invoice details when an invoice is selected
  useEffect(() => {
    if (
      selectedInvoice &&
      invoiceQuery.isSuccess &&
      invoiceQuery.data?.invoice_details
    ) {
      // Find the full invoice details
      const fullInvoice = Object.values(invoiceQuery.data.invoice_details).find(
        (inv) => inv.inv_id === selectedInvoice.inv_id
      );

      if (fullInvoice) {
        // Combine product items and service items
        const items = [];

        // Add product items
        if (fullInvoice.invoiceItems && fullInvoice.invoiceItems.length > 0) {
          fullInvoice.invoiceItems.forEach((item) => {
            items.push({
              type: "product",
              description: `${item.company_name} ${item.model_name}`,
              unitPrice: item.inv_item_sold_price,
              quantity: item.inv_item_qty,
              discount: item.inv_item_sold_discount || 0,
              total: (
                item.inv_item_sold_price *
                item.inv_item_qty *
                (1 - (item.inv_item_sold_discount || 0) / 100)
              ).toFixed(2),
            });
          });
        }

        // Add service items
        if (
          fullInvoice.ser_type_names &&
          fullInvoice.ser_type_names.length > 0
        ) {
          fullInvoice.ser_type_names.forEach((service) => {
            items.push({
              type: "service",
              description: service.ser_type_name,
              unitPrice: service.ser_type_price_value,
              quantity: 1,
              discount: service.invoice_has_service_type_discount || 0,
              total: (
                service.ser_type_price_value *
                (1 - (service.invoice_has_service_type_discount || 0) / 100)
              ).toFixed(2),
            });
          });
        }

        setInvoiceItems(items);
      }
    }
  }, [selectedInvoice, invoiceQuery.isSuccess, invoiceQuery.data]);

  const handleSearchChange = (e) => setSearchQuery(e.target.value);
  const handleBalanceChange = (value) => setBalanceType(value);

  const filteredCustomers = customers.filter((c) => {
    const matchName = c.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchBalance =
      balanceType === "All" ||
      (balanceType === "Paid" && c.balance === 0) ||
      (balanceType === "Not-Paid" && c.balance > 0);

    return matchName && matchBalance;
  });

  // Filter by date range
  const filteredInvoices = vehicleInvoices.filter((invoice) => {
    const invoiceDate = new Date(invoice.inv_date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (start && end) {
      return invoiceDate >= start && invoiceDate <= end;
    }

    if (start) {
      return invoiceDate >= start;
    }

    if (end) {
      return invoiceDate <= end;
    }

    return true;
  });

  // Export Excel file user details
  const handleExportToExcel = () => {
    const excelData = filteredCustomers.map((c) => ({
      Name: c.name,
      Phone: c.phone,
      Email: c.email,
      "Register Date": c.registerDate,
      Balance: c.balance,
      Description: c.description || "N/A",
      "Vehicle Count": Object.keys(c.vehicles || {}).length,
    }));

    exportToExcel(excelData, "UserList", "Active Users");
  };

  // Export PDF file user details
  const handleExportToPDF = () => {
    const columns = [
      "Name",
      "Phone",
      "Register Date",
      "Balance",
      "Description",
      "Vehicle Count",
    ];
    const pdfData = filteredCustomers.map((c) => [
      c.name,
      c.phone,
      c.registerDate,
      `Rs. ${c.balance}`,
      c.description || "N/A",
      Object.keys(c.vehicles || {}).length,
    ]);

    exportToPDF(
      columns,
      pdfData,
      "User List",
      "user_list",
      "Active users in 2025"
    );
  };

  // Export Excel file vehicle invoices
  const handleExportToExcelVehical = () => {
    const excelData = filteredInvoices.map((i) => ({
      "Invoice Number": i.inv_number,
      Date: i.inv_date,
      "Total Amount": i.total_amount || 0,
      Status: i.status || "Pending",
      "To Be Paid": i.inv_to_be_paid || 0,
    }));

    exportToExcel(
      excelData,
      "InvoiceList",
      "Invoice History of " +
        selectedCustomer.name +
        "'s " +
        showVehicleDetailsForm.brand +
        " " +
        showVehicleDetailsForm.model
    );
  };

  // Export PDF file vehicle invoices
  const handleExportToPDFVehical = () => {
    const columns = [
      "Invoice Number",
      "Date",
      "Total Amount (LKR)",
      "Status",
      "Balance",
    ];
    const pdfData = filteredInvoices.map((i) => [
      i.inv_number,
      i.inv_date,
      i.total_amount || 0,
      i.status || "Pending",
      i.inv_to_be_paid || 0,
    ]);

    exportToPDF(
      columns,
      pdfData,
      CONFIG.APP_NAME,
      "invoice_list",
      "Invoice History of " +
        selectedCustomer.name +
        "'s " +
        showVehicleDetailsForm.brand +
        " " +
        showVehicleDetailsForm.model +
        " " +
        showVehicleDetailsForm.plate
    );
  };

  // View invoice details
  const handleViewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceModal(true);
  };

  // Print invoice with the same template as invoice management
  const handlePrintInvoice = (invoice) => {
    const printWindow = window.open("", "_blank");

    // Calculate totals
    const subtotal = invoiceItems
      .reduce((sum, item) => {
        return (
          sum + parseFloat(item.unitPrice) * parseFloat(item.quantity || 1)
        );
      }, 0)
      .toFixed(2);

    const totalDiscount = invoiceItems
      .reduce((sum, item) => {
        const discountAmount =
          parseFloat(item.unitPrice) *
          (parseFloat(item.discount) / 100) *
          parseFloat(item.quantity || 1);
        return sum + discountAmount;
      }, 0)
      .toFixed(2);

    const grandTotal = invoiceItems
      .reduce((sum, item) => {
        return sum + parseFloat(item.total || 0);
      }, 0)
      .toFixed(2);

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${invoice.inv_number}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
            
            body { 
              font-family: 'Inter', Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              font-size: 14px; 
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
              padding-bottom: 16px; 
              margin-bottom: 24px; 
            }
            
            .company-name { 
              font-size: 28px; 
              font-weight: bold; 
              margin-bottom: 8px;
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
              font-size: 16px; 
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
              margin: 8px 0; 
              padding: 4px 0;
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
              margin-top: 40px; 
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
                <div><strong>Customer:</strong> ${selectedCustomer.name}</div>
                <div><strong>Vehicle:</strong> ${
                  showVehicleDetailsForm.brand
                } ${showVehicleDetailsForm.model}</div>
                <div><strong>Plate:</strong> ${
                  showVehicleDetailsForm.plate
                }</div>
              </div>

              <div class="invoice-info">
                <div class="section-title">Invoice Details:</div>
                <div><strong>Invoice #:</strong> ${invoice.inv_number}</div>
                <div><strong>Date:</strong> ${invoice.inv_date}</div>
                <div><strong>Service At:</strong> ${
                  invoice.inv_serviced_km || "N/A"
                } km</div>
                ${
                  invoice.inv_desc
                    ? `<div><strong>Description:</strong> ${invoice.inv_desc}</div>`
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
                ${invoiceItems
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
                  invoiceItems.length === 0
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
                <span>Subtotal:</span>
                <span>${formatCurrency(subtotal)}</span>
              </div>
              <div class="total-row">
                <span>Total Discount:</span>
                <span>-${formatCurrency(totalDiscount)}</span>
              </div>
              <div class="total-row">
                <span>Service Total:</span>
                <span>${formatCurrency(grandTotal)}</span>
              </div>
              <div class="total-row">
                <span>Previous Balance:</span>
                <span>${formatCurrency(invoice.inv_to_be_paid || 0)}</span>
              </div>
              <div class="total-row grand-total">
                <span>Total Amount Due:</span>
                <span>${formatCurrency(
                  parseFloat(grandTotal) +
                    parseFloat(invoice.inv_to_be_paid || 0)
                )}</span>
              </div>
            </div>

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

  const handleAddModel = () => {
    const selectedCompany = company.find(
      (comp) => comp.supCompanyName === vehicleFormData.brand
    );

    const companyId = selectedCompany ? selectedCompany.companyId : null;

    if (!companyId) {
      showNotification("Please select brand", "error");
      return;
    }

    const transformedModel = {
      model_name: newModel.modelName,
      company_company_id: companyId,
    };

    addProductMutation.mutate(transformedModel, {
      onSuccess: (data) => {
        if (data.data.status == "success") {
          showNotification("Model added successfully!", "success");
          setNewModel({ modelName: "" });
          modelQuery.refetch();
        } else {
          showNotification(data.data.message, "error");
        }
      },
      onError: (error) => {
        showNotification("Failed to add model. Please try again.", "error");
        console.error("Add error:", error);
      },
    });
  };

  const handleEditModel = () => {
    const selectedCompany = company.find(
      (comp) => comp.supCompanyName === vehicleFormData.brand
    );

    const companyId = selectedCompany ? selectedCompany.companyId : null;

    const selectedModel = model.find(
      (comp) => comp.modelName === vehicleFormData.model
    );

    if (!selectedModel) {
      console.error("Selected model not found");
      return;
    }

    const transformedModel = {
      model_name: newModel.modelName,
      company_company_id: companyId || selectedModel.companyId,
    };

    updateProductMutation.mutate(
      {
        id: selectedModel.modelId,
        data: transformedModel,
      },
      {
        onSuccess: (data) => {
          if (data.data.status === "success") {
            showNotification("Model updated successfully!", "success");
            setVehicleFormData((prev) => ({ ...prev, model: "" }));
            setNewModel({ modelName: "" });
            modelQuery.refetch();
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification(
            "Failed to update model. Please try again.",
            "error"
          );
          console.error("Update error:", error);
        },
      }
    );
  };

  const handleEditCompany = () => {
    const selectedCompany = company.find(
      (comp) => comp.supCompanyName === vehicleFormData.brand
    );

    const transformedCompany = {
      company_id: selectedCompany ? selectedCompany.companyId : null,
      company_name: newCompany.supCompanyName,
      company_type_id: 2,
    };

    updateBrandMutation.mutate(
      {
        data: transformedCompany,
      },
      {
        onSuccess: (data) => {
          if (data.data.status === "success") {
            showNotification("Brand updated successfully!", "success");
            setVehicleFormData((prev) => ({ ...prev, brand: "" }));
            setNewCompany({ supCompanyName: 0 });
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification(
            "Failed to update brand. Please try again.",
            "error"
          );
          console.error("Update error:", error);
        },
      }
    );
  };

  const handleAddCompany = () => {
    const transformedCompany = {
      company_name: newCompany.supCompanyName,
      company_type_id: 2,
    };

    addBrandMutation.mutate(transformedCompany, {
      onSuccess: (data) => {
        if (data.data.status == "success") {
          showNotification("Brand added successfully!", "success");
          setNewCompany(null);
        } else {
          showNotification(data.data.message, "error");
        }
      },
      onError: (error) => {
        showNotification("Failed to add brand. Please try again.", "error");
        console.error("Add error:", error);
      },
    });
  };

  // To edit customer:
  const handleEditCustomer = (customer) => {
    setCustomerFormData(customer);
    setIsEditMode(true);
    setShowCustomerForm(true);
  };

  // To add customer:
  const handleAddCustomer = () => {
    setCustomerFormData({ name: "", phone: "", email: "", description: "" });
    setIsEditMode(false);
    setShowCustomerForm(true);
  };

  // To edit vehicle:
  const handleEditVehicle = (vehical) => {
    setVehicleFormData(vehical);
    setIsEditMode(true);
    setShowVehicleForm(true);
  };

  const resetDate = () => {
    setStartDate("");
    setEndDate("");
  };

  //Reset data
  const resetForm = () => {
    setSearchQuery("");
    setShowCustomerForm(false);
    setIsEditMode(false);
    setCustomerFormData({
      name: "",
      phone: "",
      email: "",
      description: "",
    });
    setSelectedCustomer(null);
    setBalanceType("All");
    setShowVehicleDetailsForm(null);
    setVehicleInvoices([]);
  };

  // To add vehicle:
  const handleAddVehicle = () => {
    setVehicleFormData({
      brand: "",
      model: "",
      year: "",
      plate: "",
      description: "",
    });
    setIsEditMode(false);
    setShowVehicleForm(true);
  };

  // customer add/update
  const handleSaveCustomer = () => {
    if (isEditMode) {
      const transformedCustomer = {
        cus_id: customerFormData.id,
        cus_name: customerFormData.name,
        cus_email: customerFormData.email,
        cus_mobile: customerFormData.phone,
        cus_note: customerFormData.description,
      };

      updateCustomerMutation.mutate(
        {
          data: transformedCustomer,
        },
        {
          onSuccess: (data) => {
            if (data.data.status === "success") {
              showNotification("Customer updated successfully!", "success");
              resetForm();
            } else {
              showNotification(data.data.message, "error");
            }
          },
          onError: (error) => {
            showNotification(
              "Failed to update customer. Please try again.",
              "error"
            );
            console.error("Update error:", error);
          },
        }
      );
    } else {
      addCustomerMutation.mutate(customerFormData, {
        onSuccess: (data) => {
          if (data.data.status == "success") {
            showNotification("Customer added successfully!", "success");
            setShowCustomerForm(false);
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification(
            "Failed to add customer. Please try again.",
            "error"
          );
          console.error("Add error:", error);
        },
      });
    }
  };

  // add vehical
  const handleAddVehical = () => {
    if (isEditMode) {
      const selectedModel = model.find(
        (comp) => comp.modelName === vehicleFormData.model
      );

      const transformedVehical = {
        vehi_id: vehicleFormData.vehi_id,
        model_model_id: selectedModel.modelId,
        vehi_model_nb: vehicleFormData.plate,
        vehi_year: vehicleFormData.year,
        customer_cus_id: selectedCustomer.id,
        vehi_desc: vehicleFormData.description,
      };

      updateVehicalMutation.mutate(
        {
          data: transformedVehical,
        },
        {
          onSuccess: (data) => {
            if (data.data.status === "success") {
              showNotification("Vehical updated successfully!", "success");
              setShowVehicleForm(false);
              setSelectedCustomer(null);
              customerQuery.refetch();
            } else {
              showNotification(data.data.message, "error");
            }
          },
          onError: (error) => {
            showNotification(
              "Failed to update vehical. Please try again.",
              "error"
            );
            console.error("Update error:", error);
          },
        }
      );
    } else {
      const selectedModel = model.find(
        (comp) => comp.modelName === vehicleFormData.model
      );

      if (!selectedModel) {
        showNotification("Please select model", "error");
        console.error("Selected model not found");
        return;
      }

      const transformedVehical = {
        model_model_id: selectedModel.modelId,
        vehi_model_nb: vehicleFormData.plate,
        vehi_year: vehicleFormData.year,
        customer_cus_id: selectedCustomer.id,
        vehi_desc: vehicleFormData.description,
      };

      addVehicalMutation.mutate(transformedVehical, {
        onSuccess: (data) => {
          if (data.data.status == "success") {
            showNotification("Vehical added successfully!", "success");
            setShowVehicleForm(null);
            setSelectedCustomer(null);
            customerQuery.refetch();
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification("Failed to add vehical. Please try again.", "error");
          console.error("Add error:", error);
        },
      });
    }
  };

  // Shortcut keys
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "F1") {
        e.preventDefault();
        handleAddCustomer();
      } else if (e.key === "Escape") {
        resetForm();
      } else if (e.key === "Enter") {
        if (showCustomerForm) {
          handleSaveCustomer();
        } else if (showVehicleForm) {
          // handleAddVehical();
        }
      }
    },
    [isEditMode, customerFormData]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <MainLayout title="Customer Management">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-4">
          {/* Heading Section */}
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold">Customer Management</h1>
            <p className="text-gray-600">Manage customers and their vehicles</p>
            <p className="text-sm text-gray-500 mt-1">
              Shortcuts: F1 (Add), Esc (Reset), Ctrl+Enter (Save)
            </p>
          </div>

          {/* Controls Section */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2">
            {/* Search Input */}
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                className="w-full sm:w-[200px] pl-9 pr-3 py-2 border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search customers..."
                value={searchQuery}
                onChange={handleSearchChange}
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

            {/* Balance Type Select */}
            <Select onValueChange={handleBalanceChange}>
              <SelectTrigger className="w-full sm:w-[200px] shadow-lg">
                <SelectValue placeholder="Select Payment Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Not-Paid">Not-Paid</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            {/* Add Customer Button */}
            <button
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700"
              onClick={handleAddCustomer}
            >
              <Plus size={16} /> Add Customer
            </button>
            <button
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg shadow-lg hover:bg-gray-700"
              onClick={resetForm}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex justify-end gap-2 pb-4">
          <button
            className="flex items-center gap-1 px-3 py-2 text-sm border rounded-lg shadow-lg bg-green-700 hover:bg-green-800 text-white cursor-pointer"
            onClick={handleExportToExcel}
          >
            <FileSpreadsheet size={16} /> Excel
          </button>
          <button
            className="flex items-center gap-1 px-3 py-2 text-sm border rounded-lg shadow-lg bg-red-700 hover:bg-red-800 text-white cursor-pointer"
            onClick={handleExportToPDF}
          >
            <FileTextIcon size={16} /> PDF
          </button>
        </div>

        {/* Customer Table */}
        <div className="overflow-x-auto borde rounded-lg shadow-lg">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-blue-10 text-gray-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Register Date</th>
                <th className="px-4 py-3">Vehicles</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-t hover:bg-gray-50 cursor-pointer"
                  >
                    <td
                      className="px-4 py-3 font-medium"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      {customer.name}
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <div>{customer.phone}</div>
                      <div className="text-xs text-gray-500">
                        {customer.email}
                      </div>
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      {new Date(customer.registerDate).toLocaleDateString()}
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      {Object.keys(customer.vehicles || {}).length === 0
                        ? "No"
                        : Object.keys(customer.vehicles || {}).length}
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      {customer.balance > 0 ? (
                        <span className="text-red-600">
                          Rs. {customer.balance}
                        </span>
                      ) : (
                        <span className="text-green-600">Paid</span>
                      )}
                    </td>
                    <td
                      className="px-4 py-3 max-w-1 truncate"
                      onClick={() => setSelectedCustomer(customer)}
                      title={customer.description}
                    >
                      {customer.description || "N/A"}
                    </td>

                    <td className="px-4 py-3 text-right space-x-2">
                      {customer.status}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-gray-500">
                    {searchQuery
                      ? "No customer found matching your search."
                      : "No customer found. Add your first customer!"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Customer Details Modal */}
        {selectedCustomer && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-2xl p-6 rounded-lg shadow-lg overflow-y-auto max-h-[90vh] mx-1 md:mx-0">
              <h2 className="text-lg font-bold mb-4">Customer Details</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong className="text-blue-500">Name:</strong>{" "}
                  {selectedCustomer.name}
                </div>
                <div>
                  <strong className="text-blue-500">Phone:</strong>{" "}
                  {selectedCustomer.phone}
                </div>
                <div>
                  <strong className="text-blue-500">Email:</strong>{" "}
                  {selectedCustomer.email}
                </div>
                <div>
                  <strong className="text-blue-500">Registered Date:</strong>{" "}
                  {selectedCustomer.registerDate}
                </div>
                <div>
                  <strong className="text-blue-500">Balance:</strong> Rs.{" "}
                  {selectedCustomer.balance ? selectedCustomer.balance : "0.00"}
                </div>
                <div className="col-span-2">
                  <strong className="text-blue-500">Description:</strong>{" "}
                  <p className="break-words">
                    {" "}
                    {selectedCustomer.description || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  className="flex items-center gap-2 px-4 py-1 mt-3 border border-green-600 text-white bg-green-600 rounded hover:bg-green-700 cursor-pointer"
                  onClick={() => handleEditCustomer(selectedCustomer)}
                >
                  <Edit size={16} /> Update
                </button>
              </div>

              {/* load vehicals */}
              <div className="mt-6">
                <h3 className="text-md font-bold mb-2">Vehicles</h3>
                {selectedCustomer.vehicles &&
                Object.keys(selectedCustomer.vehicles).length > 0 ? (
                  Object.values(selectedCustomer.vehicles).map((v, index) => (
                    <div
                      key={index}
                      className="flex justify-between border rounded p-3 mb-2 bg-blue-50 hover:bg-blue-100 cursor-pointer"
                      onClick={() => setShowVehicleDetailsForm(v)}
                    >
                      <div>
                        <p>
                          <strong>
                            {v.brand} {v.model}
                          </strong>{" "}
                          ({v.year})
                        </p>
                        <p>Plate: {v.plate}</p>
                      </div>
                      <Edit
                        size={16}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditVehicle(v);
                        }}
                        className="hover:text-blue-600 hover:scale-125"
                      />
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No vehicles found.</p>
                )}
              </div>
              <div className="flex justify-between items-center">
                <button
                  className="mt-6 px-4 py-1 bg-gray-400 rounded hover:bg-gray-500 text-white"
                  onClick={() => setSelectedCustomer(null)}
                >
                  Close
                </button>
                <button
                  className="flex items-center gap-2 px-2 py-1 mt-6 border border-blue-600 text-blue-600 rounded hover:bg-blue-100 cursor-pointer"
                  onClick={() => handleAddVehicle()}
                >
                  <Plus size={16} /> Add Vehicle
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Vehicle History Details Modal */}
        {showVehicleDetailsForm && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-5xl p-6 pb-10 pt-3 rounded-lg shadow-lg overflow-y-auto max-h-[90vh] mx-1 md:mx-0">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Vehicle Reports</h2>
                <button
                  className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                  onClick={() => {
                    setShowVehicleDetailsForm(null);
                    setVehicleInvoices([]);
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Vehicle Information */}
              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <strong>Customer:</strong> {selectedCustomer.name}
                </div>
                <div>
                  <strong>Phone:</strong> {selectedCustomer.phone}
                </div>
                <div>
                  <strong>Vehicle:</strong> {showVehicleDetailsForm.brand}{" "}
                  {showVehicleDetailsForm.model}
                </div>
                <div>
                  <strong>Plate:</strong> {showVehicleDetailsForm.plate}
                </div>
              </div>

              {/* date filter */}
              <div className="flex gap-3 mb-4">
                <input
                  className="w-full sm:w-[200px] pl-3 pr-3 py-2 border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <input
                  className="w-full sm:w-[200px] pl-3 pr-3 py-2 border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                <button
                  className="bg-gray-600 hover:bg-gray-500 px-5 rounded-lg shadow-lg text-white cursor-pointer"
                  onClick={resetDate}
                >
                  Reset
                </button>
              </div>

              {/* Export Buttons for vehicle history */}
              <div className="flex justify-end gap-2 pb-4">
                <button
                  className="flex items-center gap-1 px-2 py-1 text-[12px] border rounded-lg shadow-lg bg-green-700 hover:bg-green-800 text-white cursor-pointer"
                  onClick={handleExportToExcelVehical}
                >
                  <FileSpreadsheet size={14} /> Excel
                </button>
                <button
                  className="flex items-center gap-1 px-2 py-1 text-[12px] border rounded-lg shadow-lg bg-red-700 hover:bg-red-800 text-white cursor-pointer"
                  onClick={handleExportToPDFVehical}
                >
                  <FileTextIcon size={14} /> PDF
                </button>
              </div>

              {/* load vehical invoices */}
              <div className="overflow-x-auto borde rounded-lg shadow-lg">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-blue-100 text-gray-600">
                    <tr>
                      <th className="px-4 py-3">Invoice Number</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Total Amount (LKR)</th>
                      <th className="px-4 py-3">Balance Due</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.length > 0 ? (
                      filteredInvoices.map((invoice, index) => (
                        <tr key={index} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium">
                            {invoice.inv_number}
                          </td>
                          <td className="px-4 py-3">
                            {new Date(invoice.inv_date).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            {formatCurrency(invoice.total_amount || 0)}
                          </td>
                          <td className="px-4 py-3">
                            {formatCurrency(invoice.inv_to_be_paid || 0)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                invoice.inv_to_be_paid === 0 ||
                                invoice.inv_to_be_paid === null
                                  ? "bg-green-100 text-green-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {invoice.inv_to_be_paid === 0 ||
                              invoice.inv_to_be_paid === null
                                ? "Paid"
                                : "Pending"}
                            </span>
                          </td>
                          <td className="px-4 py-3 flex gap-2">
                            <button
                              className="bg-blue-500 hover:bg-blue-600 px-3 py-1 text-white rounded flex items-center gap-1"
                              onClick={() => handleViewInvoice(invoice)}
                            >
                              <Eye size={14} /> View
                            </button>
                            <button
                              className="bg-gray-500 hover:bg-gray-600 px-3 py-1 text-white rounded flex items-center gap-1"
                              onClick={() => handlePrintInvoice(invoice)}
                            >
                              <Printer size={14} /> Print
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="py-8 text-center text-gray-500"
                        >
                          {invoiceQuery.isLoading
                            ? "Loading invoices..."
                            : "No invoices found for this vehicle."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Invoice Detail Modal */}
        {showInvoiceModal && selectedInvoice && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-4xl p-6 rounded-lg shadow-lg overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">
                  Invoice Details - {selectedInvoice.inv_number}
                </h2>
                <button
                  className="p-2 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowInvoiceModal(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p>
                    <strong>Invoice Number:</strong>{" "}
                    {selectedInvoice.inv_number}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(selectedInvoice.inv_date).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Service KM:</strong>{" "}
                    {selectedInvoice.inv_serviced_km}
                  </p>
                </div>
                <div>
                  <p>
                    <strong>Customer:</strong> {selectedCustomer.name}
                  </p>
                  <p>
                    <strong>Vehicle:</strong> {showVehicleDetailsForm.brand}{" "}
                    {showVehicleDetailsForm.model}
                  </p>
                  <p>
                    <strong>Next Service KM:</strong>{" "}
                    {selectedInvoice.inv_serviced_next_km}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold mb-2">Invoice Items</h3>
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 p-2">Type</th>
                      <th className="border border-gray-300 p-2">
                        Description
                      </th>
                      <th className="border border-gray-300 p-2 text-right">
                        Unit Price
                      </th>
                      <th className="border border-gray-300 p-2 text-center">
                        Qty
                      </th>
                      <th className="border border-gray-300 p-2 text-right">
                        Discount %
                      </th>
                      <th className="border border-gray-300 p-2 text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item, index) => (
                      <tr key={index}>
                        <td className="border border-gray-300 p-2">
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              item.type === "product"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {item.type === "product" ? "Product" : "Service"}
                          </span>
                        </td>
                        <td className="border border-gray-300 p-2">
                          {item.description}
                        </td>
                        <td className="border border-gray-300 p-2 text-right">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="border border-gray-300 p-2 text-center">
                          {item.quantity}
                        </td>
                        <td className="border border-gray-300 p-2 text-right">
                          {item.discount}%
                        </td>
                        <td className="border border-gray-300 p-2 text-right">
                          {formatCurrency(item.total)}
                        </td>
                      </tr>
                    ))}
                    {invoiceItems.length === 0 && (
                      <tr>
                        <td
                          colSpan="6"
                          className="border border-gray-300 p-4 text-center text-gray-500"
                        >
                          No items found for this invoice
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-50">
                      <td
                        colSpan="5"
                        className="border border-gray-300 p-2 text-right font-semibold"
                      >
                        Total Amount:
                      </td>
                      <td className="border border-gray-300 p-2 text-right font-semibold">
                        {formatCurrency(selectedInvoice.total_amount || 0)}
                      </td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td
                        colSpan="5"
                        className="border border-gray-300 p-2 text-right font-semibold"
                      >
                        Balance Due:
                      </td>
                      <td className="border border-gray-300 p-2 text-right font-semibold">
                        {formatCurrency(selectedInvoice.inv_to_be_paid || 0)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                  onClick={() => setShowInvoiceModal(false)}
                >
                  Close
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                  onClick={() => handlePrintInvoice(selectedInvoice)}
                >
                  <Printer size={16} /> Print Invoice
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add/edit Customer Modal */}
        {showCustomerForm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-md p-6 rounded-lg space-y-4">
              <h2 className="text-lg font-semibold">
                {isEditMode ? "Edit" : "Add"} Customer
              </h2>

              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter Name"
                value={customerFormData.name}
                onChange={(e) =>
                  setCustomerFormData({
                    ...customerFormData,
                    name: e.target.value,
                  })
                }
              />

              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter Phone"
                value={customerFormData.phone}
                onChange={(e) =>
                  setCustomerFormData({
                    ...customerFormData,
                    phone: e.target.value,
                  })
                }
              />

              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter Email"
                value={customerFormData.email ?? ""}
                onChange={(e) =>
                  setCustomerFormData({
                    ...customerFormData,
                    email: e.target.value,
                  })
                }
              />

              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                className="w-full border rounded p-2"
                placeholder="Enter service description (optional)"
                value={customerFormData.description}
                onChange={(e) =>
                  setCustomerFormData({
                    ...customerFormData,
                    description: e.target.value,
                  })
                }
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCustomerForm(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                  onClick={() => handleSaveCustomer()}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add/edit Vehicle Modal */}
        {showVehicleForm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-md p-6 rounded-lg space-y-4">
              <h2 className="text-lg font-semibold">
                {isEditMode ? "Edit" : "Add"} Vehicle
              </h2>

              {/* brand selecter */}
              <Select
                value={vehicleFormData.brand}
                onValueChange={(value) => {
                  setVehicleFormData({ ...vehicleFormData, brand: value });
                  setNewCompany({ ...newCompany, supCompanyName: value });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Brand" />
                </SelectTrigger>
                <SelectContent>
                  {company?.map((company, index) => (
                    <SelectItem key={index} value={company.supCompanyName}>
                      {company.supCompanyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Add New Brand */}
              <div className="flex gap-2">
                <input
                  className="w-full border rounded p-2"
                  placeholder="New brand"
                  value={newCompany?.supCompanyName || ""}
                  onChange={(e) =>
                    setNewCompany({
                      ...newCompany,
                      supCompanyName: e.target.value,
                    })
                  }
                />

                {vehicleFormData.brand ? (
                  <button
                    className="bg-blue-500 text-white px-3 rounded"
                    onClick={handleEditCompany}
                  >
                    <Edit size={16} />
                  </button>
                ) : (
                  <button
                    className="bg-blue-500 text-white px-3 rounded"
                    onClick={handleAddCompany}
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>

              {/* model selecter */}
              <Select
                value={vehicleFormData.model}
                onValueChange={(value) => {
                  setVehicleFormData({ ...vehicleFormData, model: value });
                  setNewModel({ ...newModel, modelName: value });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Model" />
                </SelectTrigger>
                <SelectContent>
                  {model?.map((model, index) => (
                    <SelectItem key={index} value={model.modelName}>
                      {model.modelName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Add New model */}
              <div className="flex gap-2">
                <input
                  className="w-full border rounded p-2"
                  placeholder="New model"
                  value={newModel?.modelName || ""}
                  onChange={(e) =>
                    setNewModel({
                      ...newModel,
                      modelName: e.target.value,
                    })
                  }
                />

                {vehicleFormData.model ? (
                  <button
                    className="bg-blue-500 text-white px-3 rounded"
                    onClick={handleEditModel}
                  >
                    <Edit size={16} />
                  </button>
                ) : (
                  <button
                    className="bg-blue-500 text-white px-3 rounded"
                    onClick={handleAddModel}
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>

              <input
                className="w-full border rounded p-2"
                placeholder="Year"
                value={vehicleFormData.year}
                onChange={(e) =>
                  setVehicleFormData({
                    ...vehicleFormData,
                    year: e.target.value,
                  })
                }
              />
              <input
                className="w-full border rounded p-2"
                placeholder="Plate"
                value={vehicleFormData.plate}
                onChange={(e) =>
                  setVehicleFormData({
                    ...vehicleFormData,
                    plate: e.target.value,
                  })
                }
              />
              <textarea
                className="w-full border rounded p-2"
                placeholder="Description"
                value={vehicleFormData.description}
                onChange={(e) =>
                  setVehicleFormData({
                    ...vehicleFormData,
                    description: e.target.value,
                  })
                }
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowVehicleForm(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer"
                  onClick={handleAddVehical}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Notification */}
      <Notification notification={notification} onClose={hideNotification} />
    </MainLayout>
  );
}

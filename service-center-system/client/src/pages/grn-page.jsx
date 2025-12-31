import CustomInput from "@/components/CustomComponent/CustomInput";
import { exportToExcel, exportToPDF } from "@/components/CustomComponent/ExportComponents";
import GrnHistoryModal from "@/components/CustomComponent/GrnHistoryModal";
import LoadingOverlay from "@/components/CustomComponent/LoadingOverlay";
import Notification from "@/components/CustomComponent/Notification";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBrand } from "@/hooks/useBrand";
import { useGrn } from "@/hooks/useGrn";
import { useNotification } from "@/hooks/useNotification";
import { useProduct } from "@/hooks/useProduct";
import { useSupplier } from "@/hooks/useSupplier";

import { MainLayout } from "@/layouts/main-layout";
import { formatCurrency, loadFromStorage, saveToStorage } from "@/utils/helper";

import {
  Edit,
  FileText,
  Package,
  Plus,
  Save,
  Search,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";


// Constants
const INITIAL_GRN_DATA = {
  grnNumber: "",
  date: new Date().toISOString().split("T")[0],
  supplierCompany: "",
  supplierName: "",
  discount: 0,
  description: "",
};

const INITIAL_PRD_DATA = {
  prdNum: "",
  prdName: "",
  brand: "",
  buyingPrice: "",
  sellingPrice: "",
  productDiscount: "",
  quantity: "",
  productDescription: "",
};

const INITIAL_SUPPLIER_DATA = {
  supId: "",
  supCompany: "",
  supCompanyId: "",
  supNum: "",
  supName: "",
  supMobile: "",
  supDescription: "",
};

const STORAGE_KEYS = {
  GRN_DATA: "grn_form_data",
  PRODUCT_DATA: "grn_product_data",
  TABLE_DATA: "grn_table_data",
};

export default function GRN() {
  // State management
  const [formGRNData, setFormGRNData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.GRN_DATA, INITIAL_GRN_DATA)
  );
  const [productData, setProductData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PRODUCT_DATA, INITIAL_PRD_DATA)
  );
  const [tableData, setTableData] = useState(() =>
    loadFromStorage(STORAGE_KEYS.TABLE_DATA, [])
  );

  const [supplierFormData, setSupplierFormData] = useState(INITIAL_SUPPLIER_DATA);
  const [showProductSection, setShowProductSection] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showRepDetails, setShowRepDetails] = useState(false);
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [grnHistory, setGrnHistory] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [company, setCompany] = useState([]);
  const [newCompany, setNewCompany] = useState({ supCompanyName: "" });
  const [products, setProducts] = useState([]);

  const { notification, showNotification, hideNotification } = useNotification();

  // Hooks
  const { brandProductQuery, addBrandMutation } = useBrand();
  const { supplierQuery, addSupplierMutation, updateSupplierMutation } = useSupplier();
  const { grnQuery, addGrnMutation } = useGrn();
  const { productQuery } = useProduct();

  // Data transformation effects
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
      }));
      setProducts(convertedProducts);
    }
  }, [productQuery.isSuccess, productQuery.data]);

  useEffect(() => {
    if (grnQuery.isSuccess && grnQuery.data?.grn_details) {
      const grnList = Object.values(grnQuery.data.grn_details).map((item) => ({
        grnNumber: item.grn_nb,
        date: item.grn_date,
        supplierCompany: item.company_name,
        supplierName: item.rep_name,
        description: item.grn_disc || "",
        grn_discount: item.grn_discount || "",
        products: item.products || [],
      }));
      setGrnHistory(grnList);
    }
  }, [grnQuery.isSuccess, grnQuery.data]);

  useEffect(() => {
    if (supplierQuery.isSuccess && supplierQuery.data?.rep_details) {
      const convertedServices = supplierQuery.data.rep_details.map((item) => ({
        supId: item.rep_id,
        supNum: item.rep_index,
        supCompany: item.company_name,
        supCompanyId: item.company_id,
        supName: item.rep_name,
        supMobile: item.rep_mobile,
        supDescription: item.rep_desc,
      }));
      setSuppliers(convertedServices);
    }
  }, [supplierQuery.isSuccess, supplierQuery.data]);

  useEffect(() => {
    if (brandProductQuery.isSuccess && brandProductQuery.data?.company_details) {
      const convertedCompanyDetails = brandProductQuery.data.company_details.map((item) => ({
        companyId: item.company_id,
        supCompanyName: item.company_name,
      }));
      setCompany(convertedCompanyDetails);
    }
  }, [brandProductQuery.isSuccess, brandProductQuery.data]);

  // Auto-save to storage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.GRN_DATA, formGRNData);
  }, [formGRNData]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PRODUCT_DATA, productData);
  }, [productData]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TABLE_DATA, tableData);
  }, [tableData]);

  // Filtered data
  const filteredProducts = useMemo(() => 
    products.filter((product) =>
      product.prdName.toLowerCase().includes(searchQuery.toLowerCase())
    ), [products, searchQuery]
  );

  const filteredSupplier = useMemo(() => 
    suppliers.filter((supplier) =>
      supplier.supCompany.toLowerCase().includes(searchQuery.toLowerCase())
    ), [suppliers, searchQuery]
  );

  const filteredGrn = useMemo(() => 
    grnHistory?.filter((grn) => {
      const grnDate = new Date(grn.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && end) return grnDate >= start && grnDate <= end;
      if (start) return grnDate >= start;
      if (end) return grnDate <= end;
      return true;
    }) || [], [grnHistory, startDate, endDate]
  );

  // Event handlers
  const handleGRNFormChange = (e) => {
    const { name, value } = e.target;
    setFormGRNData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearchChange = (e) => setSearchQuery(e.target.value);

  const handleFormChange = useCallback((e) => {
    const { name, value } = e.target;
    if (INITIAL_GRN_DATA.hasOwnProperty(name)) {
      setFormGRNData((prev) => ({ ...prev, [name]: value }));
    } else if (INITIAL_PRD_DATA.hasOwnProperty(name)) {
      setProductData((prev) => ({ ...prev, [name]: value }));
    }
  }, []);

  const handleSelectedProductToGrn = (product) => {
    setProductData((prev) => ({
      ...prev,
      prdId: product.prdId,
      prdNum: product.prdNum,
      prdName: product.prdName,
      brand: product.prdBrand,
    }));
    setShowNewProduct(false);
  };

  const handleAddProduct = () => {
    if (!productData.prdName || !productData.buyingPrice || !productData.sellingPrice || !productData.quantity) {
      alert("Please fill in all required fields");
      return;
    }

    const quantity = parseFloat(productData.quantity) || 0;
    const buyingPrice = parseFloat(productData.buyingPrice) || 0;
    const discount = parseFloat(productData.productDiscount) || 0;
    const total = (buyingPrice - (buyingPrice * discount) / 100) * quantity;
    const sellingPrice = parseFloat(productData.sellingPrice) || 0;

 

    setTableData((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.prdName?.toLowerCase() === productData.prdName.toLowerCase() &&  item.sellingPrice === sellingPrice &&
          item.buyingPrice === buyingPrice && item.productDiscount === discount
      );

      if (existingIndex !== -1) {
        const updatedProduct = { ...prev[existingIndex] };
        updatedProduct.quantity += quantity;
        updatedProduct.total += total;
        const updatedData = [...prev];
        updatedData[existingIndex] = updatedProduct;
        return updatedData;
      } else {
        return [
          ...prev,
          {
            index:Date.now(),
            id: productData.prdId,
            prdNum: productData.prdNum || `PRD-${Date.now()}`,
            prdName: productData.prdName,
            brand: productData.brand,
            buyingPrice: buyingPrice,
            sellingPrice: sellingPrice,
            productDiscount: discount,
            quantity: quantity,
            description: productData.productDescription,
            grn_item_img: "",
            total: total,
          },
        ];
      }
    });

    setProductData(INITIAL_PRD_DATA);
  };

  const removeTableItem = (id) => {
    setTableData((prev) => prev.filter((item) => item.index !== id));
  };

  const saveGRN = async () => {
    if (!formGRNData.grnNumber || !formGRNData.supplierName || tableData.length === 0) {
      showNotification(
        "Please fill in GRN number, representative name, and add at least one product",
        "info"
      );
      return;
    }

    setLoading(true);
    try {
      const grnDataToSend = {
        ...formGRNData,
        products: tableData,
      };


      addGrnMutation.mutate(grnDataToSend, {
        onSuccess: (data) => {
          if (data.data.status == "success") {
            showNotification("Grn added successfully!", "success");
            resetForm();
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification("Failed to add grn. Please try again.", "error");
          console.error("Add error:", error);
        },
      });
    } catch (error) {
      showNotification("Failed to save GRN", "error");
    } finally {
      setLoading(false);
    }
  };

  const resetDate = () => {
    setStartDate("");
    setEndDate("");
  };

  const handleEditSupplier = (supplier) => {
    setSupplierFormData(supplier);
    setIsEditMode(true);
    setShowSupplierForm(true);
  };

  const handleAddSupplier = () => {
    setSupplierFormData({ supId: "", supCompany: "", supNum: "", supName: "" });
    setIsEditMode(false);
    setShowSupplierForm(true);
  };

  const handleAddGrnSupplier = (supplier) => {
    setFormGRNData((prev) => ({
      ...prev,
      supId: supplier.supId,
      supplierCompany: supplier.supCompany,
      supplierName: supplier.supName,
    }));
    setShowRepDetails(false);
  };

 const handleProductNameScan = useCallback(
  (prdName) => {
    if (!prdName.trim()) {
      setProductData((prev) => ({
        ...prev,
        prdNum: "",
        brand: "",
      }));
      return;
    }

    const foundProduct = products.find(
      (product) => product.prdName.toLowerCase() === prdName.toLowerCase()
    );

    if (foundProduct) {
      setProductData((prev) => ({
        ...prev,
        prdId: foundProduct.prdId,
        prdNum: foundProduct.prdNum,
        prdName: foundProduct.prdName,
        brand: foundProduct.prdBrand,
      }));
    } else {
      setProductData((prev) => ({
        ...prev,
        prdNum: "",
        brand: "Not found",
      }));
    }
  },
  [products]
);

const handleProductNameEnter = useCallback(
  (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleProductNameScan(productData.prdName);
    }
  },
  [productData.prdName, handleProductNameScan]
);

const handleProductNumScan = useCallback(
  (prdNum) => {
    if (!prdNum.trim()) {
      setProductData((prev) => ({
        ...prev,
        prdName: "",
        brand: "",
      }));
      return;
    }

    const foundProduct = products.find(
      (product) => product.prdNum.toLowerCase() === prdNum.toLowerCase()
    );

    if (foundProduct) {
      setProductData((prev) => ({
        ...prev,
        prdId: foundProduct.prdId,
        prdNum: foundProduct.prdNum,
        prdName: foundProduct.prdName,
        brand: foundProduct.prdBrand,
      }));
    } else {
      setProductData((prev) => ({
        ...prev,
        prdName: "",
        brand: "Not found",
      }));
    }
  },
  [products]
);

const handleProductNumEnter = useCallback(
  (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleProductNumScan(productData.prdNum);
    }
  },
  [productData.prdNum, handleProductNumScan]
);

  const handleEditCompany = () => {}
  
  const handleAddCompany = () => {
    const transformedCompany = {
      company_name: newCompany.supCompanyName,
      company_type_id: 1,
    };

    addBrandMutation.mutate(transformedCompany, {
      onSuccess: (data) => {
        if (data.data.status == "success") {
          showNotification("Company added successfully!", "success");
          setNewCompany({ supCompanyName: "" });
        } else {
          showNotification(data.data.message, "error");
        }
      },
      onError: (error) => {
        showNotification("Failed to add company. Please try again.", "error");
        console.error("Add error:", error);
      },
    });
  };

  const handleSaveSupplier = () => {
    if (isEditMode) {
      const selectedCompany = company.find(
        (c) => c.supCompanyName === supplierFormData.supCompany
      );
      const companyId = selectedCompany?.companyId ?? null;
      const updatedData = {
        ...supplierFormData,
        supCompanyId: companyId,
      };

      updateSupplierMutation.mutate(
        { id: supplierFormData.supId, data: updatedData },
        {
          onSuccess: (data) => {
            console.log(data);
            showNotification("Supplier updated successfully!", "success");
            setShowSupplierForm(false);
          },
          onError: (error) => {
            showNotification("Failed to update supplier. Please try again.", "error");
            console.error("Update error:", error);
          },
        }
      );
    } else {
      const selectedCompany = company.find(
        (c) => c.supCompanyName === supplierFormData.supCompany
      );
      const companyId = selectedCompany?.companyId ?? null;
      const transformedSupplier = {
        rep_index: supplierFormData.supNum,
        rep_name: supplierFormData.supName,
        rep_company_id: companyId,
        rep_mobile: supplierFormData.supMobile,
        rep_desc: supplierFormData.supDescription,
      };

      addSupplierMutation.mutate(transformedSupplier, {
        onSuccess: (data) => {
          if (data.data.status == "success") {
            showNotification("Supplier added successfully!", "success");
            setShowSupplierForm(false);
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification("Failed to add service. Please try again.", "error");
          console.error("Add error:", error);
        },
      });
    }
  };

  // Calculations
  const calculateTotals = () => {
    const subtotal = tableData.reduce((sum, item) => sum + item.total, 0);
    const grnDiscount = parseFloat(formGRNData.discount) || 0;
    const finalTotal = subtotal - (subtotal * grnDiscount) / 100;
    return { subtotal, grnDiscount, finalTotal };
  };

  const totals = calculateTotals();

  const resetForm = () => {
    setFormGRNData(INITIAL_GRN_DATA);
    setProductData(INITIAL_PRD_DATA);
    setTableData([]);
  };

  // Export handlers
  const handleExportPDF = (grnData) => {
    exportToPDF(grnData, startDate, endDate, setLoading, showNotification);
  };

  const handleExportExcel = (grnData) => {
    exportToExcel(grnData, startDate, endDate, setLoading, showNotification);
  };

  return (
    <MainLayout title="GRN Management">
      <div className="flex flex-col gap-4 mb-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold">GRN Management</h1>
            <p className="text-gray-600">Goods Received Note (GRN)</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center justify-center gap-2 md:text-sm px-3 md:px-4 py-2 bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700 transition-colors"
            >
              <FileText size={16} />
              GRN History
            </button>
            <button
              onClick={() => setShowRepDetails(!showRepDetails)}
              className="flex items-center justify-center gap-2 px-3 md:px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
            >
              <User size={16} />
              Supplier Details
            </button>
            <button
              onClick={() => setShowNewProduct(!showNewProduct)}
              className="flex items-center justify-center gap-2 px-3 md:px-4 py-2 bg-yellow-600 text-white rounded-lg shadow-lg hover:bg-yellow-700 transition-colors"
            >
              <Package size={16} />
              Products
            </button>
          </div>
        </div>

        {/* GRN Details Section */}
        <div className="bg-white pt-3 rounded-lg">
          <div className="flex flex-wrap gap-3">
            {Object.entries(formGRNData)
              .filter(([key]) => key !== "supId")
              .map(([key, val]) => (
                <CustomInput
                  key={key}
                  name={key}
                  placeholder={key.replace(/([A-Z])/g, " $1").replace(/\b\w/g, (char) => char.toUpperCase())}
                  label={key.replace(/([A-Z])/g, " $1").replace(/\b\w/g, (char) => char.toUpperCase())}
                  value={val}
                  onChange={handleGRNFormChange}
                  type={key === "date" ? "date" : "text"}
                  className={key === "description" ? "w-[410px]" : "w-full sm:w-[200px]"}
                />
              ))}

            <div className="flex justify-center items-end">
              <a
                className="flex justify-center items-center gap-2 px-4 py-2 text-red-300 hover:text-red-500 hover:font-semibold hover:underline cursor-pointer"
                onClick={resetForm}
                disabled={loading}
              >
                <XCircle size={16} />
                {loading ? "Loading..." : "Clear Details"}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Rest of your JSX remains the same */}
      {/* Product Section, Products Table, Summary Section, Action Buttons, Modals */}

       {/* Product add */}
      <div className="rounded-lg shadow-lg">
        <button
          className="w-full text-left px-4 py-2 bg-gray-100 font-semibold flex justify-between items-center"
          onClick={() => setShowProductSection(!showProductSection)}
        >
          <span>Product Section</span>
          <span>{showProductSection ? "−" : "+"}</span>
        </button>
        {showProductSection && (
          <div className="p-4 space-y-6">
            <div className="flex flex-wrap gap-3">
              {Object.entries(productData)
                .filter(([key]) => key !== "prdId")
                .map(([key, val]) => (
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
                    onKeyDown={(e) => {
                      if (key === "prdName") {
                        handleProductNameEnter(e);
                      } else if (key === "prdNum") {
                        handleProductNumEnter(e);
                      }
                    }}
                    type={
                      key.includes("Price") ||
                      key === "quantity" ||
                      key === "productDiscount"
                        ? "number"
                        : "text"
                    }
                    autoFocus={key === "prdNum"}
                  />
                ))}
            </div>

            <div className="flex justify-end gap-3">
              <button
                className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                onClick={handleAddProduct}
                disabled={
                  !productData.prdName ||
                  !productData.buyingPrice ||
                  !productData.sellingPrice ||
                  !productData.quantity
                }
              >
                Add Product
              </button>
              <button
                className="px-6 py-2 bg-gray-600 text-white rounded-lg shadow-lg hover:bg-gray-700 transition-colors"
                onClick={() => setProductData(INITIAL_PRD_DATA)}
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Products Table */}
      <div className="bg-white rounded mt-5">
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 px-3 py-2 text-left">
                  Product Num
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Product Name
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Brand
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Buying Price
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Selling Price
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Discount
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Quantity
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Total
                </th>
                <th className="border border-gray-300 px-3 py-2 text-center">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-3 py-2">
                    {item.prdNum}
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    {item.prdName}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {item.brand || "N/A"}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-right">
                    {formatCurrency(item.buyingPrice)}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-right">
                    {formatCurrency(item.sellingPrice)}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-right">
                    {item.productDiscount}%
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {item.quantity}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-right font-medium">
                    {formatCurrency(item.total)}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    <button
                      onClick={() => removeTableItem(item.index)}
                      className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                      title="Remove item"
                    >
                      <X size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {tableData.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center text-gray-500 py-8">
                    No products added yet. Add products above to see them here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Section */}
      {tableData.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Summary</h2>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="text-sm text-gray-600">
              <p>Total Items: {tableData.length}</p>
              <p>
                Total Quantity:{" "}
                {tableData.reduce((sum, item) => sum + item.quantity, 0)}
              </p>
            </div>
            <div className="text-right">
              <div className="space-y-2">
                <div className="flex justify-between items-center min-w-[200px]">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">GRN Discount:</span>
                  <span className="font-medium">{totals.grnDiscount}%</span>
                </div>
                <hr />
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-green-600">
                    {formatCurrency(totals.finalTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 justify-end">
        <button
          className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50 transition-colors"
          onClick={resetForm}
          disabled={loading}
        >
          Reset All
        </button>
        <button
          className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          onClick={saveGRN}
          disabled={loading || tableData.length === 0}
        >
          <Save size={16} />
          {loading ? "Saving..." : "Save GRN"}
        </button>
      </div>

      {/* supplier details popup */}
      {showRepDetails && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-4xl w-full mx-4">
            <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-7">
              <div>
                <h3 className="text-xl font-bold mb-4">Supplier Details</h3>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2">
                {/* Search Input */}
                <div className="relative w-full sm:w-auto">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    className="w-full sm:w-[200px] pl-9 pr-3 py-2 border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Search supplier ...."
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

                {/* Add Customer Button */}
                <button
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700"
                  onClick={handleAddSupplier}
                >
                  <Plus size={16} /> Add Supplier
                </button>
                <button
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg shadow-lg hover:bg-gray-700"
                  onClick={() => {
                    setSearchQuery("");
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* supplier details table*/}
            <div>
              <table className="min-w-full borde border-gray-300 text-sm rounded-lg shadow-lg">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border border-gray-300 px-3 py-2 text-left">
                      Company
                    </th>
                    <th className="border border-gray-300 px-3 py-2 text-center">
                      Supplier No
                    </th>
                    <th className="border border-gray-300 px-3 py-2 text-center">
                      Supplier Name
                    </th>
                    <th className="border border-gray-300 px-3 py-2 text-center">
                      Description
                    </th>
                    <th className="border border-gray-300 px-3 py-2 text-center">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSupplier.map((supplier, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td
                        className="border border-gray-300 px-3 py-2"
                        onClick={() => handleAddGrnSupplier(supplier)}
                      >
                        {supplier.supCompany}
                      </td>
                      <td
                        className="border border-gray-300 px-3 py-2"
                        onClick={() => handleAddGrnSupplier(supplier)}
                      >
                        {supplier.supNum || "N/A"}
                      </td>
                      <td
                        className="border border-gray-300 px-3 py-2 text-center"
                        onClick={() => handleAddGrnSupplier(supplier)}
                      >
                        {supplier.supName || "N/A"}
                      </td>
                      <td
                        className="border border-gray-300 px-3 py-2 text-center"
                        onClick={() => handleAddGrnSupplier(supplier)}
                      >
                        {supplier.supDescription || "N/A"}
                      </td>
                      <td
                        className="border border-gray-300 px-6 py-2 text-center"
                        onClick={() => handleEditSupplier(supplier)}
                      >
                        <Edit size={16} />
                      </td>
                    </tr>
                  ))}
                  {filteredSupplier.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="text-center text-gray-500 py-8"
                      >
                        No supplier added yet. Add supplier above to see them
                        here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <button
              onClick={() => setShowRepDetails(false)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg shadow-lg hover:bg-gray-700 mt-4"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* product list */}
      {showNewProduct && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-5xl w-full mx-4">
            <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-4">
              <div className="text-center md:text-left">
                <h3 className="text-xl font-bold mb-4">Product List</h3>
              </div>

              {/* Filter data */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    className="w-full sm:w-[250px] pl-9 pr-3 py-2 border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Search product..."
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

                <button
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700"
                  onClick={handleAddProduct}
                >
                  <Plus size={16} /> Add Product
                </button>

                {/* <button
                  className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  onClick={resetProductLit}
                >
                  Reset
                </button> */}
              </div>
            </div>
            <div className="overflow-x-auto borde rounded-lg shadow-lg mt-7">
              <table className="min-w-full text-sm text-left">
                <thead className="bg-blue-100 text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Product Code</th>
                    <th className="px-4 py-3">Brand</th>
                    <th className="px-4 py-3">Product Name</th>
                    <th className="px-4 py-3">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product, index) => (
                      <tr
                        key={index}
                        className="border-t hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleSelectedProductToGrn(product)}
                      >
                        <td className="px-4 py-3">{product.prdNum}</td>
                        <td className="px-4 py-3">{product.prdBrand}</td>
                        <td className="px-4 py-3">{product.prdName}</td>
                        <td className="px-4 py-3 truncate">
                          {product.prdDescription}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-8 text-center text-gray-500"
                      >
                        No product found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="d-flex justify-items-end place-items-end w-full">
              <button
                onClick={() => setShowNewProduct(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg shadow-lg hover:bg-gray-700 mt-5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* add/edit supplier details */}
      {showSupplierForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md p-6 rounded-lg space-y-4">
            <h2 className="text-lg font-semibold">
              {isEditMode ? "Edit" : "Add"} Supplier
            </h2>

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Supplier Number <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter Supplier Number"
              value={supplierFormData.supNum}
              onChange={(e) =>
                setSupplierFormData({
                  ...supplierFormData,
                  supNum: e.target.value,
                })
              }
            />

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company <span className="text-red-500">*</span>
            </label>
            <Select
              value={supplierFormData.supCompany}
              onValueChange={(value) => {
                setSupplierFormData({ ...supplierFormData, supCompany: value });
                setNewCompany({ supCompanyName: value });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Company" />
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
                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="New Company"
                value={
                  supplierFormData.supCompany
                    ? supplierFormData.supCompany
                    : company.supCompanyName
                }
                onChange={(e) =>
                  setNewCompany({
                    ...newCompany,
                    supCompanyName: e.target.value,
                  })
                }
              />

              {supplierFormData.supCompany ? (
                <button
                  className="bg-blue-500 text-white px-3 rounded-lg shadow-lg"
                  onClick={handleEditCompany}
                >
                  <Edit size={16} />
                </button>
              ) : (
                <button
                  className="bg-blue-500 text-white px-3 rounded-lg shadow-lg"
                  onClick={handleAddCompany}
                >
                  <Plus size={16} />
                </button>
              )}
            </div>

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Supplier Name <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter Supplier Name"
              value={supplierFormData.supName}
              onChange={(e) =>
                setSupplierFormData({
                  ...supplierFormData,
                  supName: e.target.value,
                })
              }
            />

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Supplier Mobile
            </label>
            <input
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter Supplier Mobile"
              value={supplierFormData.supMobile}
              onChange={(e) =>
                setSupplierFormData({
                  ...supplierFormData,
                  supMobile: e.target.value,
                })
              }
            />

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className="w-full border rounded p-2"
              placeholder="Enter service description (optional)"
              value={supplierFormData.supDescription}
              onChange={(e) =>
                setSupplierFormData({
                  ...supplierFormData,
                  supDescription: e.target.value,
                })
              }
            />
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 border rounded-lg shadow-lg"
                onClick={() => {
                  setShowSupplierForm(false);
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSupplier}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GRN History Modal */}
      {showHistory && (
        <GrnHistoryModal
          showHistory={showHistory}
          setShowHistory={setShowHistory}
          filteredGrn={filteredGrn}
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          resetDate={resetDate}
          exportToPDF={handleExportPDF}
          exportToExcel={handleExportExcel}
        />
      )}

      {/* Notification */}
      <Notification notification={notification} onClose={hideNotification} />
    </MainLayout>
  );
}
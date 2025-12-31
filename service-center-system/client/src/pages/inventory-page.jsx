import Notification from "@/components/CustomComponent/Notification";
import { exportToExcel } from "@/components/export/ExportToExcel";
import { exportToPDF } from "@/components/export/ExportToPDF";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CONFIG from "@/config";
import { useBrand } from "@/hooks/useBrand";
import { useInvoice } from "@/hooks/useInvoice";
import { useNotification } from "@/hooks/useNotification";
import { useProduct } from "@/hooks/useProduct";
import { MainLayout } from "@/layouts/main-layout";

import {
  Edit,
  FileSpreadsheet,
  FileTextIcon,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";

export default function Inventory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [newBrand, setNewBrand] = useState("");
  const [products, setProducts] = useState([]);

  const [productFormData, setProductFormData] = useState({
    prdNum: "",
    prdBrand: "",
    prdName: "",
    prdDescription: "",
  });
  const [company, setCompany] = useState([]);
  const [newCompany, setNewCompany] = useState({ supCompanyName: "" });

  const { notification, showNotification, hideNotification } =
    useNotification();

  const filteredProducts = products.filter((product) =>
    product.prdName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStock =
    selectedProduct?.stocks?.filter((stock) => {
      return true;
    }) || [];

  const {
    brandQuery,
    brandProductQuery,
    brandVehicalQuery,
    addBrandMutation,
    updateBrandMutation,
    deleteBrandMutation,
  } = useBrand();

  const {
    invoiceQuery,
    addInvoiceMutation,
    updatInvoicedMutation,
    deleteInvoiceMutation,
  } = useInvoice();

  const {
    productQuery,
    addProductMutation,
    updateProductMutation,
    deleteProductMutation,
  } = useProduct();

  console.log(productQuery)

  // Transform and set product data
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

  // supplier companies
  useEffect(() => {
    if (
      brandProductQuery.isSuccess &&
      brandProductQuery.data?.company_details
    ) {
      const convertedCompanyDetails =
        brandProductQuery.data.company_details.map((item) => ({
          companyId: item.company_id,
          supCompanyName: item.company_name,
        }));
      setCompany(convertedCompanyDetails);
    }
  }, [brandProductQuery.isSuccess, brandProductQuery.data]);

  const handleSearchChange = (e) => setSearchQuery(e.target.value);

  const handleAddBrand = () => {
    if (newBrand.trim() === "") return;
    createBrandMutation.mutate(
      { brand: newBrand },
      {
        onSuccess: () => {
          toast.success("Brand added");
          setNewBrand("");
        },
        onError: () => toast.error("Failed to add brand"),
      }
    );
  };

  // To edit company
  const handleEditCompany = () => {
    const selectedCompany = company.find(
      (comp) => comp.supCompanyName === productFormData.prdBrand
    );

    const transformedCompany = {
      company_id: selectedCompany ? selectedCompany.companyId : null,
      company_name: newCompany.supCompanyName,
      company_type_id: 1,
    };

    updateBrandMutation.mutate(
      {
        data: transformedCompany,
      },
      {
        onSuccess: (data) => {
          if (data.data.status === "success") {
            showNotification("Brand updated successfully!", "success");
            setProductFormData({
              ...productFormData,
              prdBrand: newCompany.supCompanyName,
            });
            setNewCompany({ supCompanyName: "" });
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
    // Add your update logic here
  };

  const handleAddCompany = () => {
    const transformedCompany = {
      company_name: newCompany.supCompanyName,
      company_type_id: 1,
    };

    addBrandMutation.mutate(transformedCompany, {
      onSuccess: (data) => {
        if (data.data.status == "success") {
          showNotification("Brand added successfully!", "success");
          // Update the product form with the new brand
          setProductFormData({
            ...productFormData,
            prdBrand: newCompany.supCompanyName,
          });
          setNewCompany({ supCompanyName: "" });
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

  const handleUpdateBrand = (brandId, brandName) => {
    updateBrandMutation.mutate(
      { brandId, brand: brandName },
      {
        onSuccess: () => toast.success("Brand updated"),
        onError: () => toast.error("Failed"),
      }
    );
  };

  const handleAddProduct = () => {
    setProductFormData({
      prdNum: "",
      prdBrand: "",
      prdName: "",
      prdDescription: "",
    });
    setNewCompany({ supCompanyName: "" });
    setIsEditMode(false);
    setShowProductForm(true);
  };

  const handleEditProduct = (product) => {
    setProductFormData(product);
    setNewCompany({ supCompanyName: product.prdBrand });
    setIsEditMode(true);
    setShowProductForm(true);
  };

  // export xl file product details
  const handleExportToExcel = () => {
    const excelData = filteredProducts.map((c) => ({
      "Product Code": c.prdNum,
      Brand: c.prdBrand,
      "Product Name": c.prdName,
      Description: c.prdDescription || "N/A",
    }));

    exportToExcel(excelData, "ProductList", "Product List");
  };

  // export pdf file product details
  const handleExportToPDF = () => {
    const columns = ["Product Code", "Brand", "Product Name", "Description"];
    const pdfData = filteredProducts.map((c) => [
      c.prdNum,
      c.prdBrand,
      c.prdName,
      c.prdDescription || "N/A",
    ]);

    exportToPDF(
      columns,
      pdfData,
      CONFIG.APP_NAME,
      "Product List",
      "product_list",
      ""
    );
  };

  // export xl file user vehicla
  const handleExportToExcelStock = () => {
    const excelData = filteredStock.map((s) => ({
      "Stock ID": s.stockId,
      "Buying Price": "Rs." + s.stkBuyPrice,
      "Selling Price": "Rs." + s.stkSellPrice,
      Quantity: s.stkQuantity,
      "Discount %": s.stkDiscount,
      Description: s.stkDescription || "N/A",
    }));

    exportToExcel(
      excelData,
      "StockList",
      selectedProduct.prdName + " Stock Details"
    );
  };

  // export pdf file user details
  const handleExportToPDFStock = () => {
    const columns = [
      "Stock ID",
      "Buying Price",
      "Selling Price",
      "Quantity",
      "Discount %",
      "Description",
    ];
    const pdfData = filteredStock.map((s) => [
      s.stockId,
      "Rs." + s.stkBuyPrice,
      "Rs." + s.stkSellPrice,
      s.stkQuantity,
      s.stkDiscount,
      s.stkDescription || "N/A",
    ]);

    exportToPDF(
      columns,
      pdfData,
      CONFIG.APP_NAME,
      "stock_list",
      selectedProduct.prdName + " Stock Details"
    );
  };

  //Reset data
  const resetForm = () => {
    setSearchQuery("");
    setShowProductForm(false);
    setIsEditMode(false);
    setProductFormData({
      prdNum: "",
      prdBrand: "",
      prdName: "",
      prdDescription: "",
    });
    setNewCompany({ supCompanyName: "" });
    setSelectedProduct(null);
  };

  // For adding/updating
  const handleSaveProduct = () => {
    console.log(productFormData);

    // filter selected company id
    const selectedCompany = company.find(
      (c) => c.supCompanyName === productFormData.prdBrand
    );

    const companyId = selectedCompany?.companyId ?? null;

    if (isEditMode) {
      const transformedProduct = {
        model_nb: productFormData.prdNum,
        model_name: productFormData.prdName,
        company_company_id: companyId,
        model_desc: productFormData.prdDescription,
      };

      updateProductMutation.mutate(
        {
          id: productFormData.prdId,
          data: transformedProduct,
        },
        {
          onSuccess: (data) => {
            console.log(data);
            showNotification("Product updated successfully!", "success");
            setShowProductForm(false);
            resetForm();
          },
          onError: (error) => {
            showNotification(
              "Failed to update product. Please try again.",
              "error"
            );
            console.error("Update error:", error);
          },
        }
      );
    } else {
      const transformedProduct = {
        model_nb: productFormData.prdNum,
        model_name: productFormData.prdName,
        company_company_id: companyId,
        model_desc: productFormData.prdDescription,
      };

      addProductMutation.mutate(transformedProduct, {
        onSuccess: (data) => {
          console.log(data);
          if (data.data.status == "success") {
            showNotification("Product added successfully!", "success");
            setShowProductForm(false);
            resetForm();
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification("Failed to add product. Please try again.", "error");
          console.error("Add error:", error);
        },
      });
    }
  };

  // Shortcut keys
  const handleKeyDown = useCallback(
    (e) => {
      if (showProductForm) {
        if (e.key === "Escape") {
          e.preventDefault();
          resetForm();
        } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          handleSaveProduct();
        }
      } else {
        if (e.key === "F1") {
          e.preventDefault();
          handleAddProduct();
        } else if (e.key === "Escape") {
          e.preventDefault();
          resetForm();
        }
      }
    },
    [showProductForm, isEditMode, productFormData]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <MainLayout title="Service Management">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-4">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold">Inventory Management</h1>
            <p className="text-gray-600">
              Manage Product Details and their stocks
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Shortcuts: F1 (Add), Esc (Reset), Ctrl+Enter (Save)
            </p>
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
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="text-sm text-gray-600">
            Showing {filteredProducts.length} of {products.length} products
          </div>

          <div className="flex gap-2">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-green-700 hover:bg-green-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToExcel}
              disabled={filteredProducts.length === 0}
            >
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToPDF}
              disabled={filteredProducts.length === 0}
            >
              <FileTextIcon size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* Product Table */}
        <div className="overflow-x-auto borde rounded-lg shadow-lg">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-blue-10 text-gray-600">
              <tr>
                <th className="px-4 py-3">Product Code</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product, index) => (
                  <tr
                    key={index}
                    className="border-t hover:bg-gray-50 cursor-pointer"
                  >
                    <td
                      className="px-4 py-3"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.prdNum}
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.prdBrand}
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.prdName}
                    </td>
                    <td
                      className="px-4 py-3 truncate"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.prdDescription}
                    </td>
                    <td className="px-4 py-3 flex gap-4">
                      <button
                        className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                        onClick={() => {
                          handleEditProduct(product);
                        }}
                        title="Edit Product"
                      >
                        <Edit
                          className="hover:scale-110 hover:cursor-pointer"
                          size={16}
                        />
                      </button>

                      {/* <button
                        className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                        title="Delete Product"
                      > 
                        <Trash2 size={16} />
                      </button> */}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-gray-500">
                    {searchQuery
                      ? "No product found matching your search."
                      : "No product found. Add your first product!"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Stock Detail Modal */}
        {selectedProduct && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-5xl p-6 pb-10 rounded-xl shadow-lg overflow-y-auto max-h-[90vh] mx-1 md:mx-0">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">
                  {selectedProduct.prdName} Stock Details
                </h2>
                <button
                  className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
                  onClick={() => setSelectedProduct(null)}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Export Buttons */}
              <div className="flex justify-end gap-2 pb-4">
                <button
                  className="flex items-center gap-1 px-3 py-2 text-sm bg-green-700 hover:bg-green-800 text-white rounded-lg shadow-lg"
                  onClick={handleExportToExcelStock}
                >
                  <FileSpreadsheet size={14} /> Excel
                </button>
                <button
                  className="flex items-center gap-1 px-3 py-2 text-sm bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-lg"
                  onClick={handleExportToPDFStock}
                >
                  <FileTextIcon size={14} /> PDF
                </button>
              </div>

              <div className="overflow-x-auto borde rounded-lg shadow-lg">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-blue-100 text-gray-600">
                    <tr>
                      <th className="px-4 py-3">Stock Id</th>
                      <th className="px-4 py-3">Buying Price</th>
                      <th className="px-4 py-3">Selling Price</th>
                      <th className="px-4 py-3">Quantity</th>
                      <th className="px-4 py-3">Discount %</th>
                      <th className="px-4 py-3">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStock.length > 0 ? (
                      filteredStock?.map((stock, index) => (
                        <tr key={index} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium">
                            #{stock.stockId}
                          </td>
                          <td className="px-4 py-3">Rs.{stock.stkBuyPrice}</td>
                          <td className="px-4 py-3">Rs.{stock.stkSellPrice}</td>
                          <td className="px-4 py-3">{stock.stkQuantity}</td>
                          <td className="px-4 py-3">{stock.stkDiscount}</td>
                          <td className="px-4 py-3">
                            {stock.stkDescription || "N/A"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="py-8 text-center text-gray-500"
                        >
                          {searchQuery
                            ? "No Stock found matching your search."
                            : "No Stock found. Add your first stock!"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Product Modal */}
        {showProductForm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-md p-6 rounded-lg space-y-4">
              <h2 className="text-lg font-semibold">
                {isEditMode ? "Edit" : "Add"} Product
              </h2>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product No <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter Product No"
                value={productFormData.prdNum}
                onChange={(e) =>
                  setProductFormData({
                    ...productFormData,
                    prdNum: e.target.value,
                  })
                }
              />

              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand <span className="text-red-500">*</span>
              </label>
              <Select
                value={productFormData.prdBrand}
                onValueChange={(value) => {
                  setProductFormData({ ...productFormData, prdBrand: value });
                  setNewCompany({ supCompanyName: value });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Brand" />
                </SelectTrigger>
                <SelectContent>
                  {company?.map((comp, index) => (
                    <SelectItem key={index} value={comp.supCompanyName}>
                      {comp.supCompanyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Add/Edit Brand */}
              <div className="flex gap-2">
                <input
                  className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter New brand"
                  value={newCompany.supCompanyName}
                  onChange={(e) =>
                    setNewCompany({
                      ...newCompany,
                      supCompanyName: e.target.value,
                    })
                  }
                />

                {productFormData.prdBrand ? (
                  <button
                    className="bg-blue-500 text-white px-3 rounded hover:bg-blue-600"
                    onClick={handleEditCompany}
                  >
                    <Edit size={16} />
                  </button>
                ) : (
                  <button
                    className="bg-blue-500 text-white px-3 rounded hover:bg-blue-600"
                    onClick={handleAddCompany}
                    disabled={!newCompany.supCompanyName.trim()}
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>

              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter Product Name"
                value={productFormData.prdName}
                onChange={(e) =>
                  setProductFormData({
                    ...productFormData,
                    prdName: e.target.value,
                  })
                }
              />

              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                className="w-full border rounded p-2"
                placeholder="Enter service description (optional)"
                value={productFormData.prdDescription}
                onChange={(e) =>
                  setProductFormData({
                    ...productFormData,
                    prdDescription: e.target.value,
                  })
                }
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={resetForm}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProduct}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  disabled={
                    !productFormData.prdNum ||
                    !productFormData.prdBrand ||
                    !productFormData.prdName
                  }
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

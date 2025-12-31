import LoadingOverlay from "@/components/CustomComponent/LoadingOverlay";
import Notification from "@/components/CustomComponent/Notification";
import { exportToExcel } from "@/components/export/ExportToExcel";
import { exportToPDF } from "@/components/export/ExportToPDF";
import CONFIG from "@/config";

import { useNotification } from "@/hooks/useNotification";
import { useServices } from "@/hooks/useServices";
import { MainLayout } from "@/layouts/main-layout";
import {
  Edit,
  FileSpreadsheet,
  FileTextIcon,
  Plus,
  Search,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Trash,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState, useMemo } from "react";

// Constants
const INITIAL_FORM_DATA = {
  serviceName: "",
  servicePrice: "",
  serviceDescription: "",
};

const KEYBOARD_SHORTCUTS = {
  ADD_SERVICE: "F1",
  CANCEL: "Escape",
  SAVE: "Enter",
};

// Custom hook for form management
const useServiceForm = (initialData = INITIAL_FORM_DATA) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});

  const updateField = useCallback(
    (field, value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      // Clear error when user starts typing
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: null }));
      }
    },
    [errors]
  );

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!formData.serviceName.trim()) {
      newErrors.serviceName = "Service name is required";
    }

    if (!formData.servicePrice.trim()) {
      newErrors.servicePrice = "Service price is required";
    } else if (
      isNaN(formData.servicePrice) ||
      parseFloat(formData.servicePrice) <= 0
    ) {
      newErrors.servicePrice = "Please enter a valid price";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const resetForm = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
  }, []);

  return {
    formData,
    errors,
    updateField,
    validateForm,
    resetForm,
    setFormData,
    isValid:
      Object.keys(errors).length === 0 &&
      formData.serviceName &&
      formData.servicePrice,
  };
};

// Service form modal component
const ServiceFormModal = ({
  isVisible,
  isEditMode,
  formData,
  errors,
  onFieldChange,
  onSave,
  onCancel,
  isLoading,
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-md rounded-lg shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">
            {isEditMode ? "Edit Service" : "Add New Service"}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
            disabled={isLoading}
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Service Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.serviceName ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter service name"
              value={formData.serviceName}
              onChange={(e) => onFieldChange("serviceName", e.target.value)}
              disabled={isLoading}
            />
            {errors.serviceName && (
              <p className="text-red-500 text-xs mt-1">{errors.serviceName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price (LKR) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.servicePrice ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter price"
              value={formData.servicePrice}
              onChange={(e) => onFieldChange("servicePrice", e.target.value)}
              disabled={isLoading}
            />
            {errors.servicePrice && (
              <p className="text-red-500 text-xs mt-1">{errors.servicePrice}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Enter service description (optional)"
              value={formData.serviceDescription}
              onChange={(e) =>
                onFieldChange("serviceDescription", e.target.value)
              }
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 p-4 border-t bg-gray-50">
          <button
            onClick={onCancel}
            className="px-4 py-2 borde border-gray-300 rounded-lg shadow-lg hover:bg-gray-200 disabled:opacity-50"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="animate-spin" size={16} />}
            {isEditMode ? "Update" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main component
export default function Service() {
  const [searchQuery, setSearchQuery] = useState("");
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    formData,
    errors,
    updateField,
    validateForm,
    resetForm: resetFormData,
    setFormData,
    isValid,
  } = useServiceForm();

  const {
    notification,
    showNotification,
    hideNotification,
    showConfirm,
    getConfirmHandler,
    getCancelHandler,
  } = useNotification();

  const {
    servicesQuery,
    addServiceMutation,
    updateServiceMutation,
    deleteServiceMutation,
  } = useServices();

  // Transform and set data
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

  // Memoized filtered services for better performance
  const filteredServices = useMemo(() => {
    if (!searchQuery.trim()) return services;
    return services.filter(
      (service) =>
        service.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.serviceDescription
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
    );
  }, [services, searchQuery]);

  // Event handlers
  const handleAddService = useCallback(() => {
    resetFormData();
    setIsEditMode(false);
    setSelectedService(null);
    setShowServiceForm(true);
  }, [resetFormData]);

  const handleEditService = useCallback(
    (service) => {
      setFormData(service);
      setIsEditMode(true);
      setSelectedService(service);
      setShowServiceForm(true);
    },
    [setFormData]
  );

  const handleDeleteService = (service) => {

    showConfirm(
      `Are you sure you want to deactivate "${service.serviceName}"? This action cannot be undo.`,
      // Confirm callback - this will be stored in notification.onConfirm
      async () => {
  
        try {
          const result = await deleteServiceMutation.mutateAsync({
            ser_type_id: service.serviceID,
            status_status_id: 2, // Deactivate
          });
          console.log("Delete success:", result);
          showNotification(
            `Service "${service.serviceName}" deactivated successfully!`,
            "success",
            { title: "Success", duration: 5000 }
          );
        } catch (error) {

          showNotification(
            `Failed to deactivate service "${service.serviceName}"`,
            "error",
            { title: "Error" }
          );
        }
      },
      // Cancel callback - this will be stored in notification.onCancel
      () => {
    
        showNotification("Deactivation cancelled", "info", {
          title: "Cancelled",
          duration: 3000,
        });
      },
      // Options for confirmation dialog
      {
        type: "warning",
        title: "Deactivate Service?",
        confirmText: "Yes, Deactivate",
        cancelText: "Cancel",
      }
    );
  };

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const resetAll = useCallback(() => {
    setSearchQuery("");
    setShowServiceForm(false);
    setIsEditMode(false);
    resetFormData();
    setSelectedService(null);
  }, [resetFormData]);

  const handleCloseModal = useCallback(() => {
    setShowServiceForm(false);
    resetFormData();
    setSelectedService(null);
  }, [resetFormData]);

  // Export functions
  const handleExportToExcel = useCallback(() => {
    try {
      const excelData = filteredServices.map((service) => ({
        Service: service.serviceName,
        "Price (LKR)": service.servicePrice,
        Description: service.serviceDescription || "N/A",
      }));

      exportToExcel(excelData, "ServiceList", "Service List");
      showNotification("Services exported to Excel successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to Excel. Please try again.", "error");
    }
  }, [filteredServices, showNotification]);

  const handleExportToPDF = useCallback(() => {
    try {
      const columns = ["Service", "Price (LKR)", "Description"];
      const pdfData = filteredServices.map((service) => [
        service.serviceName,
        service.servicePrice,
        service.serviceDescription || "N/A",
      ]);

      exportToPDF(
        columns,
        pdfData,
        CONFIG.APP_NAME,
        "Service List",
        "service_list",
        ""
      );
      showNotification("Services exported to PDF successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to PDF. Please try again.", "error");
    }
  }, [filteredServices, showNotification]);

  // Save service function
  const handleSaveService = useCallback(() => {
    if (!validateForm()) return;

    setIsLoading(true);
    // console.log(selectedService.serviceID )
    // console.log("Sending update", selectedService.serviceID, formData);

    if (isEditMode) {
      updateServiceMutation.mutate(
        {
          id: selectedService.serviceID,
          data: formData,
        },
        {
          onSuccess: (data) => {
            console.log(data);
            showNotification("Service updated successfully!", "success");
            handleCloseModal();
          },
          onError: (error) => {
            showNotification(
              "Failed to update service. Please try again.",
              "error"
            );
            console.error("Update error:", error);
          },
          onSettled: () => setIsLoading(false),
        }
      );
    } else {
      addServiceMutation.mutate(formData, {
        onSuccess: (data) => {
          if (data.data.status === "success") {
            showNotification("Service added successfully!", "success");
            handleCloseModal();
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification("Failed to add service. Please try again.", "error");
          console.error("Add error:", error);
        },
        onSettled: () => setIsLoading(false),
      });
    }
  }, [
    validateForm,
    isEditMode,
    formData,
    selectedService,
    updateServiceMutation,
    addServiceMutation,
    showNotification,
    handleCloseModal,
  ]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      // Only handle shortcuts when modal is not open or when focusing on modal
      if (showServiceForm) {
        if (e.key === KEYBOARD_SHORTCUTS.CANCEL) {
          e.preventDefault();
          handleCloseModal();
        } else if (
          e.key === KEYBOARD_SHORTCUTS.SAVE
          // (e.ctrlKey || e.metaKey)
        ) {
          e.preventDefault();
          handleSaveService();
        }
      } else {
        if (e.key === KEYBOARD_SHORTCUTS.ADD_SERVICE) {
          e.preventDefault();
          handleAddService();
        } else if (e.key === KEYBOARD_SHORTCUTS.CANCEL) {
          e.preventDefault();
          resetAll();
        }
      }
    },
    [
      showServiceForm,
      handleCloseModal,
      handleSaveService,
      handleAddService,
      resetAll,
    ]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <MainLayout title="Service Management">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-6">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-900">
              Service Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage service details and their prices
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Shortcuts: F1 (Add), Esc (Reset), Ctrl+Enter (Save)
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                className="w-full sm:w-[250px] pl-9 pr-3 py-2 border border-gray-300 rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Search services..."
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
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-lg transition-colors"
              onClick={handleAddService}
            >
              <Plus size={16} /> Add Service
            </button>

            {/* <button
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 shadow-sm transition-colors"
              onClick={resetAll}
            >
              <RefreshCw size={16} /> Reset
            </button> */}
          </div>
        </div>

        {/* Stats and Export Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="text-sm text-gray-600">
            Showing {filteredServices.length} of {services.length} services
          </div>

          <div className="flex gap-2">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-green-700 hover:bg-green-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToExcel}
              disabled={filteredServices.length === 0}
            >
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToPDF}
              disabled={filteredServices.length === 0}
            >
              <FileTextIcon size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* Services Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Price (LKR)
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Description
                  </th>
                  <th className="px-6 py-3 text-center font-medium text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {servicesQuery.isLoading ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-500">
                      <Loader2
                        className="animate-spin mx-auto mb-2"
                        size={24}
                      />
                      Loading services...
                    </td>
                  </tr>
                ) : filteredServices.length > 0 ? (
                  filteredServices.map((service, index) => (
                    <tr
                      key={service.serviceID || index}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {service.serviceName}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        LKR {parseFloat(service.servicePrice).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {service.serviceDescription || "No description"}
                      </td>
                      <td className="px-6 py-4 flex justify-center gap-4">
                        <button
                          onClick={() => handleEditService(service)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                          title="Edit service"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteService(service)}
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                          title="Delete service"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-500">
                      {searchQuery
                        ? "No services found matching your search."
                        : "No services found. Add your first service!"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Service Form Modal */}
        <ServiceFormModal
          isVisible={showServiceForm}
          isEditMode={isEditMode}
          formData={formData}
          errors={errors}
          onFieldChange={updateField}
          onSave={handleSaveService}
          onCancel={handleCloseModal}
          isLoading={isLoading}
        />

        {/* Loading Overlay */}
        <LoadingOverlay
          isVisible={servicesQuery.isLoading && services.length === 0}
          message="Loading services..."
        />

        {/* Notification */}
        <Notification
          notification={notification}
          onClose={hideNotification}
          onConfirm={getConfirmHandler()} // Execute the stored function
          onCancel={getCancelHandler()} // Execute the stored function
        />
      </div>
    </MainLayout>
  );
}

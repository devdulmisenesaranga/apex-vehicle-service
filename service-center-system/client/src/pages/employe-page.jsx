import LoadingOverlay from "@/components/CustomComponent/LoadingOverlay";
import Notification from "@/components/CustomComponent/Notification";
import { exportToExcel } from "@/components/export/ExportToExcel";
import { exportToPDF } from "@/components/export/ExportToPDF";
import CONFIG from "@/config";
import { useEmployee } from "@/hooks/useEmployee";
import { useNotification } from "@/hooks/useNotification";
import { MainLayout } from "@/layouts/main-layout";
import {
  Edit,
  FileSpreadsheet,
  FileTextIcon,
  Plus,
  Search,
  X,
  Loader2,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState, useMemo } from "react";

// Constants
const INITIAL_FORM_DATA = {
  empId: "",
  empName: "",
  empNic: "",
  empEmail: "",
  empMobile: "",
  empAddress: "",
  empRegisterDate: "",
  empStatus: "",
  empDescription: "",
};

const KEYBOARD_SHORTCUTS = {
  ADD_EMPLOYE: "F1",
  CANCEL: "Escape",
  SAVE: "Enter",
};

// Custom hook for form management
const useEmployeForm = (initialData = INITIAL_FORM_DATA) => {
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

    if (!formData.empName.trim()) {
      newErrors.empName = "Employee name is required";
    }

    if (!formData.empNic.trim()) {
      newErrors.empNic = "Employee nic is required";
    }

    if (!formData.empMobile.trim()) {
      newErrors.empMobile = "Employee mobile is required";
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
      formData.empName &&
      formData.empEmail &&
      formData.empNic,
  };
};

// Employee form modal component
const EmployeFormModal = ({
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
            {isEditMode ? "Edit Employee" : "Add New Employee"}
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
              Employee Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.empName ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter employee name"
              value={formData.empName}
              onChange={(e) => onFieldChange("empName", e.target.value)}
              disabled={isLoading}
            />
            {errors.empName && (
              <p className="text-red-500 text-xs mt-1">{errors.empName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee NIC <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.empNic ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter employee nic"
              value={formData.empNic}
              onChange={(e) => onFieldChange("empNic", e.target.value)}
              disabled={isLoading}
            />
            {errors.empNic && (
              <p className="text-red-500 text-xs mt-1">{errors.empNic}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee mobile <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.empMobile ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter employee mobile"
              value={formData.empMobile}
              onChange={(e) => onFieldChange("empMobile", e.target.value)}
              disabled={isLoading}
            />
            {errors.empMobile && (
              <p className="text-red-500 text-xs mt-1">{errors.empMobile}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee Email
            </label>
            <input
              type="email"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.empEmail ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter employee email"
              value={formData.empEmail}
              onChange={(e) => onFieldChange("empEmail", e.target.value)}
              disabled={isLoading}
            />
            {errors.empEmail && (
              <p className="text-red-500 text-xs mt-1">{errors.empEmail}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee Address
            </label>
            <input
              type="text"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.empAddress ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter employee address"
              value={formData.empAddress}
              onChange={(e) => onFieldChange("empAddress", e.target.value)}
              disabled={isLoading}
            />
            {errors.empAddress && (
              <p className="text-red-500 text-xs mt-1">{errors.empAddress}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Enter employee description (optional)"
              value={formData.empDescription}
              onChange={(e) => onFieldChange("empDescription", e.target.value)}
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
export default function Employe() {
  const [searchQuery, setSearchQuery] = useState("");
  const [employee, setEmployee] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    formData,
    errors,
    updateField,
    validateForm,
    resetForm: resetFormData,
    setFormData,
    isValid,
  } = useEmployeForm();

  const {
    notification,
    showNotification,
    hideNotification,
    showConfirm,
    getConfirmHandler,
    getCancelHandler,
  } = useNotification();

  const {
    employeQuery,
    addEmployeMutation,
    updateEmployeMutation,
    deleteEmployeeMutation,
  } = useEmployee();


  // Transform and set data
  useEffect(() => {
    if (employeQuery.isSuccess && employeQuery.data?.employee_details) {
      const convertedEmployee = employeQuery.data.employee_details.map(
        (emp) => ({
          empId: emp.emp_id,
          empName: emp.emp_name,
          empMobile: emp.emp_mobile,
          empNic: emp.emp_nic,
          empEmail: emp.emp_email,
          empAddress: emp.emp_address,
          empRegisterDate: emp.emp_reg_date,
          empDescription: emp.emp_description || "",
        })
      );
      setEmployee(convertedEmployee);
    }
  }, [employeQuery.isSuccess, employeQuery.data]);

  // Memoized filtered employee for better performance
  const filteredEmployee = useMemo(() => {
    if (!searchQuery.trim()) return employee;
    return employee.filter(
      (emp) =>
        emp.empName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.empDescription.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [employee, searchQuery]);

  // Event handlers
  const handleAddEmployee = useCallback(() => {
    resetFormData();
    setIsEditMode(false);
    setSelectedEmployee(null);
    setShowEmployeeForm(true);
  }, [resetFormData]);

  const handleEditEmployee = useCallback(
    (emp) => {
      setFormData(emp);
      setIsEditMode(true);
      setSelectedEmployee(emp);
      setShowEmployeeForm(true);
    },
    [setFormData]
  );

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const resetAll = useCallback(() => {
    setSearchQuery("");
    setShowEmployeeForm(false);
    setIsEditMode(false);
    resetFormData();
    setSelectedEmployee(null);
  }, [resetFormData]);

  const handleCloseModal = useCallback(() => {
    setShowEmployeeForm(false);
    resetFormData();
    setSelectedEmployee(null);
  }, [resetFormData]);

  // Export functions
  const handleExportToExcel = useCallback(() => {
    try {
      const excelData = filteredEmployee.map((emp) => ({
        Name: emp.empName,
        NIC: emp.empNic,
        Mobile: emp.empMobile,
        Email: emp.empEmail,
        Address: emp.empAddress,
        "Registered Date": emp.empRegisterDate,
        Description: emp.empDescription || "N/A",
      }));

      exportToExcel(excelData, "EmployeList", "Employe List");
      showNotification("Employe exported to Excel successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to Excel. Please try again.", "error");
    }
  }, [filteredEmployee, showNotification]);

  const handleExportToPDF = useCallback(() => {
    try {
      const columns = [
        "Name",
        "NIC",
        "Mobile",
        "Email",
        "Address",
        "Description",
      ];
      const pdfData = filteredEmployee.map((emp) => [
        emp.empName,
        emp.empNic,
        emp.empMobile,
        emp.empEmail,
        emp.empAddress,
        emp.empDescription || "N/A",
      ]);

      exportToPDF(
        columns,
        pdfData,
        CONFIG.APP_NAME,
        "Employee List",
        "employee_list",
        ""
      );
      showNotification("Employee exported to PDF successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to PDF. Please try again.", "error");
    }
  }, [filteredEmployee, showNotification]);


  const handleDeleteEmployee = (emp) => {

    showConfirm(
      `Are you sure you want to deactivate "${emp.empName}"? This action cannot be undo.`,
      async () => {
        try {
          const result = await deleteEmployeeMutation.mutateAsync({
            emp_id: emp.empId,
            status_status_id: 2, // Deactivate
          });
          console.log("Delete success:", result);
          showNotification(
            `Employee "${emp.empName}" deactivated successfully!`,
            "success",
            { title: "Success", duration: 5000 }
          );
        } catch (error) {
          showNotification(
            `Failed to deactivate employee "${emp.empName}"`,
            "error",
            { title: "Error" }
          );
        }
      },
  
      () => {
        showNotification("Deactivation cancelled", "info", {
          title: "Cancelled",
          duration: 3000,
        });
      },
      // Options for confirmation dialog
      {
        type: "warning",
        title: "Deactivate Employee?",
        confirmText: "Yes, Deactivate",
        cancelText: "Cancel",
      }
    );
  };

  // Save employee function
  const handleSaveEmployee = useCallback(() => {
    if (!validateForm()) return;

    setIsLoading(true);

    if (isEditMode) {

      updateEmployeMutation.mutate(
        {
          data: formData,
        },
        {
          onSuccess: (data) => {
            if (data.data.status === "success") {
              showNotification("Employee updated successfully!", "success");
              handleCloseModal();
            } else {
              showNotification(data.data.message, "error");
            }
          },
          onError: (error) => {
            showNotification(
              "Failed to update employee. Please try again.",
              "error"
            );
            console.error("Update error:", error);
          },
          onSettled: () => setIsLoading(false),
        }
      );
    } else {
      addEmployeMutation.mutate(formData, {
        onSuccess: (data) => {
          if (data.data.status === "success") {
            showNotification("Employee added successfully!", "success");
            handleCloseModal();
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification(
            "Failed to add employee. Please try again.",
            "error"
          );
          console.error("Add error:", error);
        },
        onSettled: () => setIsLoading(false),
      });
    }
  }, [
    validateForm,
    isEditMode,
    formData,
    selectedEmployee,
    updateEmployeMutation,
    addEmployeMutation,
    showNotification,
    handleCloseModal,
  ]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      // Only handle shortcuts when modal is not open or when focusing on modal
      if (showEmployeeForm) {
        if (e.key === KEYBOARD_SHORTCUTS.CANCEL) {
          e.preventDefault();
          handleCloseModal();
        } else if (
          e.key === KEYBOARD_SHORTCUTS.SAVE
          // (e.ctrlKey || e.metaKey)
        ) {
          e.preventDefault();
          handleSaveEmployee();
        }
      } else {
        if (e.key === KEYBOARD_SHORTCUTS.ADD_EMPLOYE) {
          e.preventDefault();
          handleAddEmployee();
        } else if (e.key === KEYBOARD_SHORTCUTS.CANCEL) {
          e.preventDefault();
          resetAll();
        }
      }
    },
    [
      showEmployeeForm,
      handleCloseModal,
      handleSaveEmployee,
      handleAddEmployee,
      resetAll,
    ]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <MainLayout title="Employee Management">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-6">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-900">
              Employe Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage employe details and their rolls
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
                placeholder="Search employe..."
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
              onClick={handleAddEmployee}
            >
              <Plus size={16} /> Add Employe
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
            Showing {filteredEmployee.length} of {employee.length} employes
          </div>

          <div className="flex gap-2">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-green-700 hover:bg-green-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToExcel}
              disabled={filteredEmployee.length === 0}
            >
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToPDF}
              disabled={filteredEmployee.length === 0}
            >
              <FileTextIcon size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* Employee Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    NIC
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Mobile
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Address
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Registerd date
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
                {employeQuery.isLoading ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-500">
                      <Loader2
                        className="animate-spin mx-auto mb-2"
                        size={24}
                      />
                      Loading employee...
                    </td>
                  </tr>
                ) : filteredEmployee.length > 0 ? (
                  filteredEmployee.map((emp, index) => (
                    <tr
                      key={emp.empId || index}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-gray-700">{emp.empName}</td>
                      <td className="px-6 py-4 text-gray-700">{emp.empNic}</td>
                      <td className="px-6 py-4 text-gray-700">
                        {emp.empMobile}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {emp.empEmail}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {emp.empAddress}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {emp.empRegisterDate}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {emp.empDescription || "No description"}
                      </td>
                      <td className="px-6 py-4 flex justify-center gap-4">
                        <button
                          onClick={() => handleEditEmployee(emp)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                          title="Edit employee"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp)}
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                          title="Delete employee"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-gray-500">
                      {searchQuery
                        ? "No employee found matching your search."
                        : "No employee found. Add your first employee !"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Employee Form Modal */}
        <EmployeFormModal
          isVisible={showEmployeeForm}
          isEditMode={isEditMode}
          formData={formData}
          errors={errors}
          onFieldChange={updateField}
          onSave={handleSaveEmployee}
          onCancel={handleCloseModal}
          isLoading={isLoading}
        />

        {/* Loading Overlay */}
        <LoadingOverlay
          isVisible={employeQuery.isLoading && employee.length === 0}
          message="Loading emloyies..."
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

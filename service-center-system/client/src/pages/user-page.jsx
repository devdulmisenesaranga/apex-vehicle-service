import LoadingOverlay from "@/components/CustomComponent/LoadingOverlay";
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
import { useAuth } from "@/hooks/use-auth";
import { useNotification } from "@/hooks/useNotification";
import { useUser } from "@/hooks/useUser";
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
  userId: "",
  userName: "",
  userNic: "",
  userEmail: "",
  userAddress: "",
  userRegisterDate: "",
  userStatusId: "",
  userDescription: "",
  userPassword: "",
  userRollId: "",
};

const KEYBOARD_SHORTCUTS = {
  ADD_USER: "F1",
  CANCEL: "Escape",
  SAVE: "Enter",
};

const rollTypes = [
  { id: "1", roll: "Administrator" },
  { id: "2", roll: "Admin" },
  { id: "3", roll: "Manager" },
];

const statusTypes = [
  { id: "1", status: "Active" },
  { id: "2", status: "Deactive" },
  // { id: "3", status: "Delete" },
];

// Custom hook for form management
const useUserForm = (initialData = INITIAL_FORM_DATA) => {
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

    if (!formData.userName.trim()) {
      newErrors.userName = "User name is required";
    }

    if (!formData.userNic.trim()) {
      newErrors.userNic = "User nic is required";
    }

    if (!formData.userEmail.trim()) {
      newErrors.userEmail = "User email is required";
    }

    // if (!formData.userPassword.trim()) {
    //   newErrors.userPassword = "Password is required";
    // }

    if (!formData.userRollId) {
      newErrors.userRollId = "Roll is required";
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
      formData.userName &&
      formData.userEmail &&
      formData.userNic &&
      formData.userRollId,
  };
};

// User form modal component
const UserFormModal = ({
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
            {isEditMode ? "Edit User" : "Add New User"}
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
          {/* <div className="flex flex-col md:flex-row gap-4"> */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              User Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.userName ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter first name"
              value={formData.userName}
              onChange={(e) => onFieldChange("userName", e.target.value)}
              disabled={isLoading}
            />
            {errors.userName && (
              <p className="text-red-500 text-xs mt-1">{errors.userName}</p>
            )}
          </div>

          {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.userLname ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter last name"
                value={formData.userLname}
                onChange={(e) => onFieldChange("userLname", e.target.value)}
                disabled={isLoading}
              />
              {errors.userLname && (
                <p className="text-red-500 text-xs mt-1">{errors.userLname}</p>
              )}
            </div> */}
          {/* </div> */}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              NIC <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.userNic ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter user nic"
              value={formData.userNic}
              onChange={(e) => onFieldChange("userNic", e.target.value)}
              disabled={isLoading}
            />
            {errors.userNic && (
              <p className="text-red-500 text-xs mt-1">{errors.userNic}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.userEmail ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter user email"
              value={formData.userEmail}
              onChange={(e) => onFieldChange("userEmail", e.target.value)}
              disabled={isLoading}
            />
            {errors.userEmail && (
              <p className="text-red-500 text-xs mt-1">{errors.userEmail}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="text"
              className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.userEmail ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter user password"
              value={formData.userPassword}
              onChange={(e) => onFieldChange("userPassword", e.target.value)}
              disabled={isLoading}
            />
            {errors.userPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.userPassword}</p>
            )}
          </div>

          <div className="flex gap-3">
            <div className="w-full md:w-1/2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Roll <span className="text-red-500">*</span>
              </label>
              <Select
                value={formData.userRollId}
                onValueChange={(value) => onFieldChange("userRollId", value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select roll" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {rollTypes.map((roll) => (
                      <SelectItem key={roll.id} value={roll.id}>
                        {roll.roll}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {isEditMode && (
              <div className="w-full md:w-1/2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.userStatusId}
                  onValueChange={(value) =>
                    onFieldChange("userStatusId", value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {statusTypes.map((status) => (
                        <SelectItem key={status.id} value={status.id}>
                          {status.status}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Enter description (optional)"
              value={formData.userDescription}
              onChange={(e) => onFieldChange("userDescription", e.target.value)}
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
export default function User() {
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    formData,
    errors,
    updateField,
    validateForm,
    resetForm: resetFormData,
    setFormData,
    isValid,
  } = useUserForm();

  const { notification, showNotification, hideNotification } =
    useNotification();

  const { userQuery, addUserMutation, updateUserMutation, deleteUserMutation } =
    useUser();

  const parsedUserId = JSON.parse(sessionStorage.getItem("user")).id;

  useEffect(() => {
    if (userQuery.isSuccess && userQuery.data?.user_details) {
      const filteredUsers = userQuery.data.user_details
        .filter((user) => user.user_id !== parsedUserId) // remove logged user
        .map((user) => ({
          userId: user.user_id,
          userName: user.user_name,
          userNic: user.user_nic,
          userEmail: user.user_email,
          userRegisterDate: user.user_reg_date,
          userDescription: user.user_description || "",
          userRollId: user.user_type_id ? user.user_type_id.toString() : "",
          userStatusId: user.status_id ? user.status_id.toString() : "",
          userStatus: user.status_name,
          userType: user.user_type_name,
        }));

      setUser(filteredUsers);
    }
  }, [userQuery.isSuccess, userQuery.data, parsedUserId]);

  // Memoized filtered user for better performance
  const filteredUser = useMemo(() => {
    if (!searchQuery.trim()) return user;
    return user.filter(
      (user) =>
        user.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.userNic.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [user, searchQuery]);

  // Event handlers
  const handleAddUser = useCallback(() => {
    resetFormData();
    setIsEditMode(false);
    setSelectedUser(null);
    setShowUserForm(true);
  }, [resetFormData]);

  const handleEditUser = useCallback(
    (user) => {
      setFormData(user);
      setIsEditMode(true);
      setSelectedUser(user);
      setShowUserForm(true);
    },
    [setFormData]
  );

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const resetAll = useCallback(() => {
    setSearchQuery("");
    setShowUserForm(false);
    setIsEditMode(false);
    resetFormData();
    setSelectedUser(null);
  }, [resetFormData]);

  const handleCloseModal = useCallback(() => {
    setShowUserForm(false);
    resetFormData();
    setSelectedUser(null);
  }, [resetFormData]);

  // Export functions
  const handleExportToExcel = useCallback(() => {
    try {
      const excelData = filteredUser.map((user) => ({
        Name: user.userName,
        NIC: user.userNic,
        Email: user.userEmail,
        "Registered Date": user.userRegisterDate,
        Roll: user.userType,
        Status: user.userStatus,
        Description: user.userDescription || "N/A",
      }));

      exportToExcel(excelData, "UserList", "User List");
      showNotification("User exported to Excel successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to Excel. Please try again.", "error");
    }
  }, [filteredUser, showNotification]);

  const handleExportToPDF = useCallback(() => {
    try {
      const columns = [
        "Name",
        "NIC",
        "Email",
        "Registered Date",
        "Roll",
        "Status",
        "Description",
      ];
      const pdfData = filteredUser.map((user) => [
        user.userName,
        user.userNic,
        user.userEmail,
        user.userRegisterDate,
        user.userType,
        user.userStatus,
        user.userDescription || "N/A",
      ]);

      exportToPDF(
        columns,
        pdfData,
        CONFIG.APP_NAME,
        "User List",
        "user_list",
        ""
      );
      showNotification("User exported to PDF successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to PDF. Please try again.", "error");
    }
  }, [filteredUser, showNotification]);

  // Save user function
  const handleSaveUser = useCallback(() => {
    if (!validateForm()) return;

    setIsLoading(true);

    console.log(formData);

    if (isEditMode) {
      updateUserMutation.mutate(
        {
          data: formData,
        },
        {
          onSuccess: (data) => {
            console.log(data);
            if (data.data.status === "success") {
              showNotification("User updated successfully!", "success");
              handleCloseModal();
            } else {
              showNotification(data.data.message, "error");
            }
          },
          onError: (error) => {
            showNotification(
              "Failed to update user. Please try again.",
              "error"
            );
            console.error("Update error:", error);
          },
          onSettled: () => setIsLoading(false),
        }
      );
    } else {
      addUserMutation.mutate(formData, {
        onSuccess: (data) => {
          if (data.data.status === "success") {
            showNotification("User added successfully!", "success");
            handleCloseModal();
          } else {
            showNotification(data.data.message, "error");
          }
        },
        onError: (error) => {
          showNotification("Failed to add user. Please try again.", "error");
          console.error("Add error:", error);
        },
        onSettled: () => setIsLoading(false),
      });
    }
  }, [
    validateForm,
    isEditMode,
    formData,
    selectedUser,
    updateUserMutation,
    addUserMutation,
    showNotification,
    handleCloseModal,
  ]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      // Only handle shortcuts when modal is not open or when focusing on modal
      if (showUserForm) {
        if (e.key === KEYBOARD_SHORTCUTS.CANCEL) {
          e.preventDefault();
          handleCloseModal();
        } else if (
          e.key === KEYBOARD_SHORTCUTS.SAVE
          // (e.ctrlKey || e.metaKey)
        ) {
          e.preventDefault();
          handleSaveUser();
        }
      } else {
        if (e.key === KEYBOARD_SHORTCUTS.ADD_USER) {
          e.preventDefault();
          handleAddUser();
        } else if (e.key === KEYBOARD_SHORTCUTS.CANCEL) {
          e.preventDefault();
          resetAll();
        }
      }
    },
    [showUserForm, handleCloseModal, handleSaveUser, handleAddUser, resetAll]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <MainLayout title="User Management">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-6">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-900">
              User Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage user details and their rolls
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
                placeholder="Search user..."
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
              onClick={handleAddUser}
            >
              <Plus size={16} /> Add User
            </button>
          </div>
        </div>

        {/* Stats and Export Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="text-sm text-gray-600">
            Showing {filteredUser.length} of {user.length} users
          </div>

          <div className="flex gap-2">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-green-700 hover:bg-green-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToExcel}
              disabled={filteredUser.length === 0}
            >
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToPDF}
              disabled={filteredUser.length === 0}
            >
              <FileTextIcon size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* User Table */}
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
                  {/* <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Email
                  </th> */}
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Registerd date
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Roll
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Status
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
                {userQuery.isLoading ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-500">
                      <Loader2
                        className="animate-spin mx-auto mb-2"
                        size={24}
                      />
                      Loading user...
                    </td>
                  </tr>
                ) : filteredUser.length > 0 ? (
                  filteredUser.map((user, index) => (
                    <tr
                      key={user.userId || index}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-gray-700 capitalize">
                        {user.userName}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {user.userNic}
                      </td>
                      {/* <td className="px-6 py-4 text-gray-700">
                        {user.userEmail}
                      </td> */}
                      <td className="px-6 py-4 text-gray-700">
                        {user.userRegisterDate}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {user.userType}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {}
                        {user.userStatus}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {user.userDescription || "No description"}
                      </td>
                      <td className="px-6 py-4 flex justify-center gap-4">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                          title="Edit user"
                        >
                          <Edit size={16} />
                        </button>
                        {/* <button
                          // onClick={() => handleEditService(service)}
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                          title="Delete user"
                        >
                          <Trash2 size={16} />
                        </button> */}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-gray-500">
                      {searchQuery
                        ? "No user found matching your search."
                        : "No user found. Add your first user !"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Form Modal */}
        <UserFormModal
          isVisible={showUserForm}
          isEditMode={isEditMode}
          formData={formData}
          errors={errors}
          onFieldChange={updateField}
          onSave={handleSaveUser}
          onCancel={handleCloseModal}
          isLoading={isLoading}
        />

        {/* Loading Overlay */}
        <LoadingOverlay
          isVisible={userQuery.isLoading && user.length === 0}
          message="Loading users..."
        />

        {/* Notification */}
        <Notification notification={notification} onClose={hideNotification} />
      </div>
    </MainLayout>
  );
}

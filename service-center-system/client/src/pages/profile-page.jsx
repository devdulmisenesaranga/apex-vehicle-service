import { useEffect, useState, useCallback, useRef } from "react";
import { MainLayout } from "../layouts/main-layout";
import {
  Camera,
  Eye,
  EyeOff,
  User,
  Shield,
  Save,
  RefreshCw,
  Bell,
  Monitor,
  Globe,
  Lock,
  Key,
  Activity,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import Notification from "@/components/CustomComponent/Notification";
import { useNotification } from "@/hooks/useNotification";
import { useUser } from "@/hooks/useUser";

const KEYBOARD_SHORTCUTS = {
  SAVE_PROFILE: "F1",
  SAVE_PASSWORD: "F2",
  TOGGLE_NOTIFICATIONS: "F3",
  REFRESH: "F5",
  RESET: "Escape",
};

// Security Activity Component
const SecurityActivity = ({ activities }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      Recent Security Activity
    </h3>
    <div className="space-y-3">
      {activities.map((activity, index) => (
        <div
          key={index}
          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div className="flex items-center">
            <div
              className={`p-2 rounded-full ${
                activity.type === "login"
                  ? "bg-green-100 text-green-600"
                  : activity.type === "password"
                  ? "bg-orange-100 text-orange-600"
                  : "bg-blue-100 text-blue-600"
              }`}
            >
              {activity.type === "login" ? (
                <Shield size={16} />
              ) : activity.type === "password" ? (
                <Key size={16} />
              ) : (
                <Activity size={16} />
              )}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                {activity.action}
              </p>
              <p className="text-xs text-gray-500">
                {activity.device} • {activity.location}
              </p>
            </div>
          </div>
          <span className="text-xs text-gray-500">{activity.time}</span>
        </div>
      ))}
    </div>
  </div>
);

// Notification Settings Component
const NotificationSettings = ({ settings, onSettingChange, loading }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      Notification Preferences
    </h3>
    <div className="space-y-4">
      {Object.entries(settings).map(([key, value]) => (
        <div key={key} className="flex items-center justify-between">
          <div className="flex items-center">
            <Bell className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-900 capitalize">
                {key.replace(/([A-Z])/g, " $1").trim()}
              </p>
              <p className="text-xs text-gray-500">
                {key === "emailNotifications" &&
                  "Receive notifications via email"}
                {key === "smsNotifications" && "Receive notifications via SMS"}
                {key === "pushNotifications" && "Receive push notifications"}
                {key === "systemAlerts" && "System maintenance and alerts"}
              </p>
            </div>
          </div>
          <button
            onClick={() => onSettingChange(key, !value)}
            disabled={loading}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              value ? "bg-blue-600" : "bg-gray-200"
            } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                value ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      ))}
    </div>
  </div>
);

// Theme Settings Component
const ThemeSettings = ({ theme, onThemeChange, loading }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      Appearance Settings
    </h3>
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Theme
        </label>
        <div className="grid grid-cols-3 gap-3">
          {["light", "dark", "auto"].map((themeOption) => (
            <button
              key={themeOption}
              onClick={() => onThemeChange(themeOption)}
              disabled={loading}
              className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                theme === themeOption
                  ? "border-blue-500 bg-blue-50 text-blue-600"
                  : "border-gray-300 hover:bg-gray-50"
              } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="flex items-center justify-center mb-2">
                {themeOption === "light" && <Monitor className="h-5 w-5" />}
                {themeOption === "dark" && <Monitor className="h-5 w-5" />}
                {themeOption === "auto" && <Globe className="h-5 w-5" />}
              </div>
              {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Password Change Confirmation Modal
const PasswordChangeConfirmModal = ({ onConfirm, onCancel, loading }) => (
  <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 max-w-md mx-4">
      <div className="flex items-center mb-4">
        <Shield className="h-6 w-6 text-blue-600 mr-3" />
        <h3 className="text-lg font-semibold text-gray-900">Confirm Password Change</h3>
      </div>
      
      <p className="text-gray-600 mb-2">
        For security reasons, you will be logged out after changing your password.
      </p>
      <p className="text-gray-600 mb-4">
        You will need to log in again with your new password.
      </p>
      
      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Updating...
            </>
          ) : (
            <>
              <Key size={16} />
              Change Password
            </>
          )}
        </button>
      </div>
    </div>
  </div>
);

// Password Input Component - Fixed with useRef for stable reference
const PasswordInput = ({
  label,
  value,
  onChange,
  show,
  toggleShow,
  placeholder = "••••••••",
  error,
  name,
}) => {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          ref={inputRef}
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error ? "border-red-500" : "border-gray-300"
          }`}
        />
        <button
          type="button"
          onClick={toggleShow}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          {show ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  );
};

export default function Profile() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const { user, updateMutation, logoutMutation } = useAuth();
  const { updateUserPasswordMutation } = useUser();
  const { notification, showNotification, hideNotification } = useNotification();

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    nic: "",
    phone: "",
    description: "",
    department: "",
    role: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    systemAlerts: true,
  });

  const [themeSettings, setThemeSettings] = useState("light");

  const [securityActivities] = useState([
    {
      type: "login",
      action: "Successful login",
      device: "Chrome on Windows",
      location: "Colombo, Sri Lanka",
      time: "2 hours ago",
    },
    {
      type: "password",
      action: "Password changed",
      device: "Mobile App",
      location: "Colombo, Sri Lanka",
      time: "1 day ago",
    },
    {
      type: "activity",
      action: "Profile updated",
      device: "Chrome on Windows",
      location: "Colombo, Sri Lanka",
      time: "3 days ago",
    },
  ]);

  const [errors, setErrors] = useState({});
  const passwordDataRef = useRef(passwordData);

  // Update ref when passwordData changes
  useEffect(() => {
    passwordDataRef.current = passwordData;
  }, [passwordData]);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.username || "",
        email: user.email || "",
        nic: user.nic || "",
        phone: user.phone || "",
        description: user.description || "",
        department: user.department || "Service Department",
        role: user.role || "Manager",
      });
    }
  }, [user]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      switch (e.key) {
        case "F1":
          e.preventDefault();
          if (activeTab === "profile") handleProfileUpdate();
          break;
        case "F2":
          e.preventDefault();
          if (activeTab === "security") handlePasswordUpdateInit();
          break;
        case "F3":
          e.preventDefault();
          setActiveTab("notifications");
          break;
        case "F5":
          e.preventDefault();
          window.location.reload();
          break;
        case "Escape":
          e.preventDefault();
          resetForms();
          break;
      }
    },
    [activeTab]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleProfileChange = (field, value) => {
    setProfileData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  // Fixed password change handler - no error clearing during typing
  const handlePasswordChange = useCallback((field, value) => {
    setPasswordData((prev) => {
      const newData = {
        ...prev,
        [field]: value,
      };
      return newData;
    });
  }, []);

  const validateProfileForm = () => {
    const newErrors = {};

    if (!profileData.name.trim()) {
      newErrors.name = "User name is required";
    }

    if (!profileData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!profileData.nic.trim()) {
      newErrors.nic = "NIC is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePasswordForm = () => {
    const newErrors = {};

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = "Current password is required";
    }

    if (!passwordData.newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (passwordData.newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
    }

    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileUpdate = async () => {
    if (!validateProfileForm()) return;

    setLoading(true);

    console.log(user);
    try {
      // Prepare data for backend
      const updateData = {
        userId: user.id,
        userName: profileData.name,
        userEmail: profileData.email,
        userNic: profileData.nic,
        user_phone: profileData.phone,
        userDescription: profileData.description,
        userRollId: user.userTypeId,
        admin_user_id: user.id,
        userStatusId: "1",
      };

      // Call the update mutation from AuthContext
      const response = await updateMutation.mutateAsync(updateData);

      showNotification("Profile updated successfully!", "success");
    } catch (error) {
      console.error("Profile update error:", error);
      showNotification(
        error.message || "Failed to update profile. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdateInit = () => {
    if (!validatePasswordForm()) return;
    setShowPasswordConfirm(true);
  };

  const handlePasswordUpdate = async () => {
    setShowPasswordConfirm(false);
    setPasswordLoading(true);
    
    try {
      // Prepare password update data for backend
      const passwordUpdateData = {
        userId: user.id,
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
        confirm_password: passwordData.confirmPassword,
      };

      // Use updateUserPasswordMutation for password update
      updateUserPasswordMutation.mutate(
        {
          data: passwordUpdateData,
        },
        {
          onSuccess: (data) => {
            console.log(data);
            if (data.data.status === "success") {
              showNotification("Password updated successfully! You will be logged out in 3 seconds...", "success");
              
              setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
              });
              setErrors({});

              // Auto logout after successful password change
              setTimeout(() => {
                if (logoutMutation) {
                  logoutMutation.mutate();
                } else {
                  // Fallback: redirect to login page
                  window.location.href = '/login?message=password_changed';
                }
              }, 3000);

            } else {
              showNotification(data.data.message || "Failed to update password", "error");
            }
          },
          onError: (error) => {
            showNotification(
              "Failed to update password. Please try again.",
              "error"
            );
            console.error("Password update error:", error);
          },
          onSettled: () => setPasswordLoading(false),
        }
      );

    } catch (error) {
      console.error("Password update error:", error);
      showNotification(
        error.message || "Failed to update password. Please try again.",
        "error"
      );
      setPasswordLoading(false);
    }
  };

  const handleNotificationSettingChange = (setting, value) => {
    setNotificationSettings((prev) => ({ ...prev, [setting]: value }));
    showNotification(
      `${setting.replace(/([A-Z])/g, " $1").trim()} ${
        value ? "enabled" : "disabled"
      }`,
      "success"
    );
  };

  const handleThemeChange = (theme) => {
    setThemeSettings(theme);
    showNotification(`Theme changed to ${theme}`, "success");
  };

  const resetForms = () => {
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setErrors({});
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Shield },
    // { id: "notifications", label: "Notifications", icon: Bell },
    // { id: "appearance", label: "Appearance", icon: Monitor },
  ];

  return (
    <MainLayout title="Profile">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Profile Settings
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your account settings and preferences
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Shortcuts: F1 (Save Profile), F2 (Save Password)
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <>
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-semibold text-gray-800 mb-6">
                    Personal Information
                  </h2>

                  {/* Profile Picture */}
                  <div className="flex justify-center mb-6">
                    <div className="relative">
                      <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold">
                        {profileData.name.charAt(0).toUpperCase()}
                      </div>
                      <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-colors shadow-lg">
                        <Camera size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 mt-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="fname"
                          className="block text-sm font-medium text-gray-700 mb-2"
                        >
                          User Name *
                        </label>
                        <input
                          id="fname"
                          type="text"
                          value={profileData.name}
                          onChange={(e) =>
                            handleProfileChange("name", e.target.value)
                          }
                          className={`w-full px-4 py-3 border rounded-lg capitalize focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            errors.name ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="Enter user name"
                        />
                        {errors.name && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="block text-sm font-medium text-gray-700 mb-2"
                        >
                          Email Address *
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={profileData.email}
                          onChange={(e) =>
                            handleProfileChange("email", e.target.value)
                          }
                          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            errors.email ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="Enter email address"
                        />
                        {errors.email && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="nic"
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        NIC *
                      </label>
                      <input
                        id="nic"
                        type="text"
                        value={profileData.nic}
                        onChange={(e) =>
                          handleProfileChange("nic", e.target.value)
                        }
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.nic ? "border-red-500" : "border-gray-300"
                        }`}
                        placeholder="Enter NIC"
                      />
                      {errors.nic && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.nic}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="description"
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        Note
                      </label>
                      <textarea
                        id="description"
                        rows={3}
                        value={profileData.description}
                        onChange={(e) =>
                          handleProfileChange("description", e.target.value)
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        placeholder="Enter your description"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Department
                        </label>
                        <input
                          type="text"
                          disabled={true}
                          value={profileData.department}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                          placeholder="Enter department"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Role
                        </label>
                        <input
                          type="text"
                          disabled={true}
                          value={profileData.role}
                          className="w-full px-4 py-3 capitalize border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                          placeholder="Enter role"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleProfileUpdate}
                    disabled={loading || updateMutation.isPending}
                    className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {loading || updateMutation.isPending ? (
                      <>
                        <Loader2 className="animate-spin mr-2" size={20} />
                        Updating Profile...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2" size={20} />
                        Update Profile
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Account Status
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        Account Status
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle2 size={12} className="mr-1" />
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        Email Verified
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle2 size={12} className="mr-1" />
                        Verified
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        Two-Factor Auth
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                        <AlertTriangle size={12} className="mr-1" />
                        Not Enabled
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Quick Stats
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Last Login</span>
                      <span className="text-sm font-medium">2 hours ago</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        Profile Views
                      </span>
                      <span className="text-sm font-medium">24 this month</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        Member Since
                      </span>
                      <span className="text-sm font-medium">
                        {user?.registrationDate
                          ? new Date(user.registrationDate).toLocaleDateString()
                          : "Jan 2024"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <>
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-semibold text-gray-800 mb-6">
                    Change Password
                  </h2>

                  <div className="space-y-4">
                    <PasswordInput
                      label="Current Password *"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={(value) =>
                        handlePasswordChange("currentPassword", value)
                      }
                      show={showCurrentPassword}
                      toggleShow={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      error={errors.currentPassword}
                    />

                    <PasswordInput
                      label="New Password *"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={(value) =>
                        handlePasswordChange("newPassword", value)
                      }
                      show={showNewPassword}
                      toggleShow={() => setShowNewPassword(!showNewPassword)}
                      error={errors.newPassword}
                    />

                    <PasswordInput
                      label="Confirm New Password *"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={(value) =>
                        handlePasswordChange("confirmPassword", value)
                      }
                      show={showConfirmPassword}
                      toggleShow={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      error={errors.confirmPassword}
                    />

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex">
                        <Lock className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-medium text-blue-800">
                            Password Requirements
                          </h4>
                          <ul className="text-xs text-blue-700 mt-1 space-y-1">
                            <li>• At least 8 characters long</li>
                            <li>• Include uppercase and lowercase letters</li>
                            <li>• Include at least one number</li>
                            <li>• Include at least one special character</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handlePasswordUpdateInit}
                    disabled={passwordLoading || updateUserPasswordMutation.isPending}
                    className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {passwordLoading || updateUserPasswordMutation.isPending ? (
                      <>
                        <Loader2 className="animate-spin mr-2" size={20} />
                        Updating Password...
                      </>
                    ) : (
                      <>
                        <Key className="mr-2" size={20} />
                        Update Password
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <SecurityActivity activities={securityActivities} />
              </div>
            </>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <div className="lg:col-span-3">
              <NotificationSettings
                settings={notificationSettings}
                onSettingChange={handleNotificationSettingChange}
                loading={loading}
              />
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === "appearance" && (
            <div className="lg:col-span-3">
              <ThemeSettings
                theme={themeSettings}
                onThemeChange={handleThemeChange}
                loading={loading}
              />
            </div>
          )}
        </div>

        {/* Password Change Confirmation Modal */}
        {showPasswordConfirm && (
          <PasswordChangeConfirmModal
            onConfirm={handlePasswordUpdate}
            onCancel={() => setShowPasswordConfirm(false)}
            loading={passwordLoading}
          />
        )}

        {/* Notification */}
        <Notification notification={notification} onClose={hideNotification} />
      </div>
    </MainLayout>
  );
}
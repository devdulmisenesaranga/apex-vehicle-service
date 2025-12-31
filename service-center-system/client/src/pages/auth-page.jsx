import { useAuth } from "@/hooks/use-auth";
import {
  WrenchIcon,
  Eye,
  EyeOff,
  Shield,
  Zap,
  BarChart3,
  Users,
  Loader2,
} from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";

const KEYBOARD_SHORTCUTS = {
  TOGGLE_PASSWORD: "F1",
  SUBMIT: "Enter",
  FOCUS_USERNAME: "F2",
  FOCUS_PASSWORD: "F3",
};

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { loginMutation, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      switch (e.key) {
        case "F1":
          e.preventDefault();
          setShowPassword(!showPassword);
          break;
        case "F2":
          e.preventDefault();
          document.getElementById("username")?.focus();
          break;
        case "F3":
          e.preventDefault();
          document.getElementById("password")?.focus();
          break;
        case "Enter":
          if (e.target.tagName !== "BUTTON") {
            e.preventDefault();
            handleSubmit(e);
          }
          break;
      }
    },
    [showPassword]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    //validation
    if (!formData.username.trim() || !formData.password.trim()) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    try {
      const result = await loginMutation.mutateAsync(formData);

      console.log(result)

      if (result.token || result.accessToken) {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("accessToken", result.token || result.accessToken);
      }

      setLocation("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
  
      if (error.message.includes("401")) {
        setError("Invalid username or password");
      } else if (
        error.message.includes("network") ||
        error.message.includes("fetch")
      ) {
        setError("Network error. Please check your connection.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: Users,
      title: "Customer Management",
      description:
        "Comprehensive customer profiles with service history and vehicle tracking",
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description:
        "Real-time insights into business performance and revenue tracking",
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description:
        "Enterprise-grade security with automated backups and data protection",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description:
        "Optimized performance with intelligent caching and real-time updates",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative flex flex-col lg:flex-row w-full max-w-6xl bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl overflow-hidden border border-white/20">
        {/* Left Section - Login Form */}
        <div className="flex flex-col justify-between w-full lg:w-1/2 p-8 lg:p-12 z-10">
          <div>
            {/* Logo and branding */}
            <div className="flex items-center mb-8">
              <div className="p-3 bg-blue-600 rounded-xl mr-3">
                <WrenchIcon className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ServicePro</h1>
                <p className="text-sm text-gray-600">
                  Professional Service Management
                </p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome Back
              </h2>
              <p className="text-gray-600 mb-1">
                Sign in to access your service center dashboard
              </p>
              {/* <p className="text-xs text-gray-500">
                Shortcuts: F1 (Toggle Password), F2 (Username), F3 (Password)
              </p> */}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200"
                  placeholder="Enter your username"
                  required
                  autoComplete="username"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200"
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    disabled={isLoading}
                  />
                  <span className="ml-2 text-sm text-gray-600">
                    Remember me
                  </span>
                </label>

                <button
                  type="button"
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  onClick={() => {
                    alert(
                      "Please contact your administrator for password reset."
                    );
                  }}
                >
                  Forgot password?
                </button>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate-shake">
                  <div className="flex items-center">
                    <Shield className="h-4 w-4 mr-2" />
                    {error}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center font-medium shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>
          </div>

          {/* <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-500">
              Powered by{" "}
              <span className="font-semibold text-blue-600">OPHEX</span> •
              Secure & Reliable Service Management
            </p>
          </div> */}
        </div>

        {/* Right Section - Features Showcase */}
        <div className="w-full lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-8 lg:p-12 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24"></div>

          <div className="relative z-10">
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-4">
                Complete Service Center Solution
              </h2>
              <p className="text-blue-100 text-lg leading-relaxed">
                Streamline your operations with our comprehensive management
                system designed specifically for modern service centers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20 hover:bg-white/15 transition-all duration-300 group"
                >
                  <feature.icon className="h-8 w-8 mb-4 text-blue-200 group-hover:text-white transition-colors" />
                  <h3 className="font-semibold mb-2 text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-blue-100 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>

            {/* <div className="mt-8 p-6 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
              <h3 className="font-semibold mb-3 text-white">Quick Stats</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-200">500+</div>
                  <div className="text-xs text-blue-100">Active Users</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-200">99.9%</div>
                  <div className="text-xs text-blue-100">Uptime</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-200">24/7</div>
                  <div className="text-xs text-blue-100">Support</div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-2px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(2px);
          }
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default Login;

{/* <div className="grid grid-cols-2 gap-4">
  <div className="bg-blue-900 p-4 rounded-md">
    <h3 className="font-semibold">Customer Management</h3>
    <p className="text-sm">Track all your customers and their vehicles</p>
  </div>
  <div className="bg-blue-900 p-4 rounded-md">
    <h3 className="font-semibold">Inventory Control</h3>
    <p className="text-sm">Monitor stock levels and get low stock alerts</p>
  </div>
  <div className="bg-blue-900 p-4 rounded-md">
    <h3 className="font-semibold">Invoice Generation</h3>
    <p className="text-sm">Automated invoicing for seamless operations</p>
  </div>
  <div className="bg-blue-900 p-4 rounded-md">
    <h3 className="font-semibold">Service Scheduling</h3>
    <p className="text-sm">Schedule and manage service appointments</p>
  </div>
</div>; */}

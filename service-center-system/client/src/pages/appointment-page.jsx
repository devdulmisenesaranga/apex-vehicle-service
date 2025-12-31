import LoadingOverlay from "@/components/CustomComponent/LoadingOverlay";
import Notification from "@/components/CustomComponent/Notification";
import { exportToExcel } from "@/components/export/ExportToExcel";
import { exportToPDF } from "@/components/export/ExportToPDF";
import CONFIG from "@/config";
import { useAppointment } from "@/hooks/useAppointment";
import { useNotification } from "@/hooks/useNotification";
import { MainLayout } from "@/layouts/main-layout";
import { convertToArray } from "@/utils/helper";
import {
  FileSpreadsheet,
  FileTextIcon,
  Search,
  X,
  Loader2,
  Filter,
  Calendar,
} from "lucide-react";
import { useCallback, useEffect, useState, useMemo } from "react";

// Status options
const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "Pending", label: "Pending" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
  { value: "Completed", label: "Completed" },
];

// Main component
export default function Appointment() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showTodayOnly, setShowTodayOnly] = useState(false);
  const [appointment, setAppointment] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null);

  const { notification, showNotification, hideNotification } =
    useNotification();

  const {
    appointmentQuery,
    addAppointmentMutation,
    updateAppointmentMutation,
  } = useAppointment();

  console.log(appointmentQuery);

  // Transform and set appointment data
  useEffect(() => {
    if (
      appointmentQuery.isSuccess &&
      appointmentQuery.data?.appointments_details
    ) {
      try {
        const appointmentsData = convertToArray(
          appointmentQuery.data.appointments_details
        );

        const convertedAppointments = appointmentsData.map((appt) => ({
          appointmentId: appt.appointment_id,
          customerName: appt.customer_name,
          customerMobile: appt.customer_mobile,
          vehiclePlate: appt.vehicle_nb,
          vehicleType: appt.vehicle_type,
          appointmentDate: appt.appointment_req_date,
          appointmentTime: appt.appointment_req_time,
          registerDate: appt.appointment_req_at,
          status: appt.appointment_status || "Pending",
          services: convertToArray(appt.service_types) || [],
          description: appt.appointment_description || "",
        }));

        setAppointment(convertedAppointments);
      } catch (error) {
        console.error("Error transforming appointment data:", error);
        setAppointment([]);
      }
    } else {
      setAppointment([]);
    }
  }, [appointmentQuery.isSuccess, appointmentQuery.data]);

  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  // Memoized filtered appointments for better performance
  const filteredAppointments = useMemo(() => {
    let filtered = appointment;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (appt) =>
          appt.customerName?.toLowerCase().includes(query) ||
          appt.vehiclePlate?.toLowerCase().includes(query) ||
          appt.customerMobile?.includes(searchQuery) ||
          appt.appointmentId?.toString().includes(searchQuery)
      );
    }

    // Apply status filter
    if (statusFilter) {
      filtered = filtered.filter((appt) => appt.status === statusFilter);
    }

    // Apply today's filter
    if (showTodayOnly) {
      const today = getTodayDate();
      filtered = filtered.filter((appt) => appt.appointmentDate === today);
    }

    return filtered;
  }, [appointment, searchQuery, statusFilter, showTodayOnly]);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const handleStatusFilterChange = useCallback((e) => {
    setStatusFilter(e.target.value);
  }, []);

  const handleTodayFilterToggle = useCallback(() => {
    setShowTodayOnly((prev) => !prev);
  }, []);

  const handleStatusUpdate = useCallback(
    (appointmentId, newStatus) => {
      setUpdatingAppointmentId(appointmentId);

      updateAppointmentMutation.mutate(
        {
          data: {
            appointment_id: appointmentId,
            appointment_status: newStatus,
          },
        },
        {
          onSuccess: (data) => {
            if (data.data.status === "success") {
              showNotification(
                `Appointment status updated to ${newStatus} successfully!`,
                "success"
              );
              // Update local state
              setAppointment((prev) =>
                prev.map((appt) =>
                  appt.appointmentId === appointmentId
                    ? { ...appt, status: newStatus }
                    : appt
                )
              );
            } else {
              showNotification(data.data.message, "error");
            }
          },
          onError: (error) => {
            showNotification(
              "Failed to update appointment status. Please try again.",
              "error"
            );
            console.error("Update status error:", error);
          },
          onSettled: () => {
            setUpdatingAppointmentId(null);
          },
        }
      );
    },
    [updateAppointmentMutation, showNotification]
  );

  // Export functions
  const handleExportToExcel = useCallback(() => {
    try {
      const excelData = filteredAppointments.map((appt) => ({
        "Appointment ID": appt.appointmentId,
        "Customer Name": appt.customerName,
        "Customer Mobile": appt.customerMobile,
        "Vehicle Type": appt.vehicleType,
        "Vehicle Plate": appt.vehiclePlate,
        "Appointment Date": appt.appointmentDate,
        "Appointment Time": appt.appointmentTime,
        "Registered Date": appt.registerDate,
        Status: appt.status,
        "Service Count": appt.services.length,
        Services: appt.services
          .map((service) => service.ser_type_name)
          .join(", "),
        Description: appt.description || "N/A",
      }));

      exportToExcel(excelData, "AppointmentList", "Appointment List");
      showNotification(
        "Appointments exported to Excel successfully!",
        "success"
      );
    } catch (error) {
      console.error("Export to Excel error:", error);
      showNotification("Failed to export to Excel. Please try again.", "error");
    }
  }, [filteredAppointments, showNotification]);

  const handleExportToPDF = useCallback(() => {
    try {
      const columns = [
        "Appointment ID",
        "Customer Name",
        "Customer Mobile",
        "Vehicle Type",
        "Vehicle Plate",
        "Appointment Date/Time",
        "Status",
        "Services",
      ];

      const pdfData = filteredAppointments.map((appt) => [
        appt.appointmentId,
        appt.customerName,
        appt.customerMobile,
        appt.vehicleType,
        appt.vehiclePlate,
        appt.appointmentDate +"/"+appt.appointmentTime,
        appt.status,
        appt.services.map((service) => service.ser_type_name).join(", "),
      ]);

      exportToPDF(
        columns,
        pdfData,
        CONFIG.APP_NAME,
        "Appointment List",
        "appointment_list",
        ""
      );
      showNotification("Appointments exported to PDF successfully!", "success");
    } catch (error) {
      console.error("Export to PDF error:", error);
      showNotification("Failed to export to PDF. Please try again.", "error");
    }
  }, [filteredAppointments, showNotification]);

  // Format service names for display
  const formatServices = useCallback((services) => {
    if (!services || services.length === 0) return "No services";
    return services.map((service) => service.ser_type_name).join(", ");
  }, []);

  // Get status badge color
  const getStatusColor = useCallback((status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  }, []);

  return (
    <MainLayout title="Appointment Management">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-6">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-900">
              Appointment Management
            </h1>
            <p className="text-gray-600 mt-1">
              See the appointment status of the customers
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex flex-col sm:flex-row gap-2">
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  className="w-full sm:w-[250px] pl-9 pr-3 py-2 border border-gray-300 rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search appointments..."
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

              {/* Status Filter Dropdown */}
              <div className="relative">
                <Filter className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <select
                  className="w-full sm:w-[180px] pl-9 pr-3 py-2 border border-gray-300 rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Today's Appointments Toggle */}
              <button
                className={`flex items-center gap-2 px-3 py-2 border rounded-lg shadow-lg transition-colors ${
                  showTodayOnly
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
                onClick={handleTodayFilterToggle}
              >
                <Calendar size={16} />
                Today
              </button>
            </div>
          </div>
        </div>

        {/* Stats and Export Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="text-sm text-gray-600">
            Showing {filteredAppointments.length} of {appointment.length}{" "}
            appointments
            {statusFilter && ` • Filtered by: ${statusFilter}`}
            {showTodayOnly && ` • Today's appointments only`}
          </div>

          <div className="flex gap-2">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-green-700 hover:bg-green-800 text-white rounded-lg shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleExportToExcel}
              disabled={filteredAppointments.length === 0}
            >
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleExportToPDF}
              disabled={filteredAppointments.length === 0}
            >
              <FileTextIcon size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* Appointment Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Customer
                  </th>
                  {/* <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Mobile
                  </th> */}
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Vehicle
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Services
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {appointmentQuery.isLoading ? (
                  <tr>
                    <td colSpan="10" className="py-8 text-center text-gray-500">
                      <Loader2
                        className="animate-spin mx-auto mb-2"
                        size={24}
                      />
                      Loading appointments...
                    </td>
                  </tr>
                ) : appointmentQuery.isError ? (
                  <tr>
                    <td colSpan="10" className="py-8 text-center text-gray-500">
                      Error loading appointments. Please try again.
                    </td>
                  </tr>
                ) : filteredAppointments.length > 0 ? (
                  filteredAppointments.map((appt, index) => (
                    <tr
                      key={appt.appointmentId || index}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-gray-700 font-mono">
                        #{appt.appointmentId}
                      </td>
                      <td className="px-6 py-4 text-gray-700 font-medium">
                        {appt.customerName || "N/A"}
                        <br />
                        {appt.customerMobile || "N/A"}
                      </td>
                      {/* <td className="px-6 py-4 text-gray-700">
                        {appt.customerMobile || "N/A"}
                      </td> */}
                      <td className="px-6 py-4 text-gray-700">
                        <div>
                          <div className="font-medium">
                            {appt.vehiclePlate || "N/A"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {appt.vehicleType || "N/A"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {appt.appointmentDate || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {appt.appointmentTime || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-gray-700 max-w-xs">
                        <div className="text-sm">
                          {formatServices(appt.services)}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {appt.services?.length || 0} service(s)
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700 max-w-xs">
                        {appt.description || "No description"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            appt.status
                          )}`}
                        >
                          {appt.status || "Pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <select
                            className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={appt.status}
                            onChange={(e) =>
                              handleStatusUpdate(
                                appt.appointmentId,
                                e.target.value
                              )
                            }
                            disabled={
                              updatingAppointmentId === appt.appointmentId
                            }
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Completed">Completed</option>
                          </select>
                          {updatingAppointmentId === appt.appointmentId && (
                            <Loader2 className="animate-spin h-3 w-3 mx-auto" />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" className="py-8 text-center text-gray-500">
                      {searchQuery || statusFilter || showTodayOnly
                        ? "No appointments found matching your filters."
                        : "No appointments found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Loading Overlay */}
        <LoadingOverlay
          isVisible={appointmentQuery.isLoading && appointment.length === 0}
          message="Loading appointments..."
        />

        {/* Notification */}
        <Notification notification={notification} onClose={hideNotification} />
      </div>
    </MainLayout>
  );
}

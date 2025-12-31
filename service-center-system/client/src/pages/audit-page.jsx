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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import CONFIG from "@/config";
import { useAudit } from "@/hooks/useAudit";
import { useNotification } from "@/hooks/useNotification";
import { MainLayout } from "@/layouts/main-layout";
import { FileSpreadsheet, FileTextIcon, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState, useMemo } from "react";

// Constants
const INITIAL_FORM_DATA = {
  auditId: "",
  auditActionType: "",
  auditSection: "",
  auditDate: "",
  auditUser: "",
  auditOldValue: "",
  auditNewValue: "",
};

const KEYBOARD_SHORTCUTS = {
  ADD_EMPLOYE: "F1",
  CANCEL: "Escape",
  SAVE: "Enter",
};

// Main component
export default function Audit() {
  const [searchQuery, setSearchQuery] = useState("");
  const [audit, setAudit] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { notification, showNotification, hideNotification } =
    useNotification();

  const { auditQuery } = useAudit();

  // Transform and set data
  useEffect(() => {
    if (auditQuery.isSuccess && auditQuery.data?.audit_details) {
      const convertedAudit = auditQuery.data.audit_details.map((item) => ({
        auditId: item.audit_id,
        auditRecordID: item.audit_record_id,
        auditActionType: item.audit_action_type,
        auditSection: item.audit_table_name,
        auditDate: item.audit_changed_date,
        auditUser: item.user_name + " " + "(" + item.user_type_name + ")",
        auditOldValue: item.audit_old_value,
        auditNewValue: item.audit_new_value,
      }));
      setAudit(convertedAudit);
    }
  }, [auditQuery.isSuccess, auditQuery.data]);

  const handleStatusFilterChange = useCallback((value) => {
    setStatusFilter(value);
  }, []);

  const handleStartDateChange = useCallback((e) => {
    setStartDate(e.target.value);
  }, []);

  const handleEndDateChange = useCallback((e) => {
    setEndDate(e.target.value);
  }, []);

  const filteredAudit = useMemo(() => {
    if (!searchQuery.trim() && !statusFilter && !startDate && !endDate)
      return audit;

    let filtered = audit;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.auditActionType.toLowerCase().includes(query) ||
          item.auditSection.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (statusFilter && statusFilter !== "All") {
      filtered = filtered.filter(
        (item) => item.auditActionType === statusFilter
      );
    }

    // Apply date range filter
    if (startDate || endDate) {
      filtered = filtered.filter((item) => {
        // Parse the audit date (assuming format: YYYY-MM-DD or similar)
        const auditDate = new Date(item.auditDate);

        // Check start date
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          if (auditDate < start) return false;
        }

        // Check end date
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          if (auditDate > end) return false;
        }

        return true;
      });
    }

    return filtered;
  }, [audit, searchQuery, statusFilter, startDate, endDate]);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const resetFormData = useCallback(() => {}, []);

  const resetAll = useCallback(() => {
    setSearchQuery("");
    setStartDate("");
    setEndDate("");
    setStatusFilter("");
    resetFormData();
  }, [resetFormData]);

  // Export functions
  const handleExportToExcel = useCallback(() => {
    try {
      const excelData = filteredAudit.map((audit, index) => ({
        "Audit Id": index + 1,
        "Record Id": audit.auditRecordID,
        Action: audit.auditActionType,
        Section: audit.auditSection,
        Date: audit.auditDate,
        User: audit.auditUser,
        "Previous Value": audit.auditOldValue,
        "New Value": audit.auditNewValue,
      }));

      let filename = "Audit List";
      if (startDate || endDate) {
        const dateRange = [];
        if (startDate) dateRange.push(`from_${startDate}`);
        if (endDate) dateRange.push(`to_${endDate}`);
        filename += `_${dateRange.join("_")}`;
      }

      exportToExcel(excelData, "AuditList", filename);
      showNotification("Audit exported to Excel successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to Excel. Please try again.", "error");
    }
  }, [filteredAudit, showNotification]);

  const handleExportToPDF = useCallback(() => {
    try {
      const columns = [
        "Audit Id",
        "Record Id",
        "Action",
        "Section",
        "Date",
        "User",
        "Previous Value",
        "New Value",
      ];
      const pdfData = filteredAudit.map((audit, index) => [
        index + 1,
        audit.auditRecordID,
        audit.auditActionType,
        audit.auditSection,
        audit.auditDate,
        audit.auditUser,
        audit.auditOldValue,
        audit.auditNewValue,
      ]);

      // Build filename with date range if applicable
      let filename = "audit_list";
      if (startDate || endDate) {
        const dateRange = [];
        if (startDate) dateRange.push(`from_${startDate}`);
        if (endDate) dateRange.push(`to_${endDate}`);
        filename += `_${dateRange.join("_")}`;
      }

      exportToPDF(
        columns,
        pdfData,
        CONFIG.APP_NAME,
        "Audit List",
        filename,
        ""
      );
      showNotification("Audits exported to PDF successfully!", "success");
    } catch (error) {
      showNotification("Failed to export to PDF. Please try again.", "error");
    }
  }, [filteredAudit, showNotification, startDate, endDate]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === KEYBOARD_SHORTCUTS.CANCEL) {
        e.preventDefault();
        resetAll();
      }
    },
    [resetAll]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <MainLayout title="Audit Management">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-6">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-900">
              Audit Management
            </h1>
            <p className="text-gray-600 mt-1">
              Show the recently action of users
            </p>
            <p className="text-sm text-gray-500 mt-1">Esc (Reset)</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="date"
              placeholder="Start Date"
              className="w-full sm:w-[200px] pl-2 pr-3 py-2 border border-gray-300 rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={startDate}
              onChange={handleStartDateChange}
            />
            <input
              type="date"
              placeholder="End Date"
              className="w-full sm:w-[200px] pl-2 pr-3 py-2 border border-gray-300 rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={endDate}
              onChange={handleEndDateChange}
            />

            <Select
              value={statusFilter}
              onValueChange={handleStatusFilterChange}
            >
              <SelectTrigger className="w-full sm:w-[200px] shadow-lg">
                <SelectValue placeholder="Select Action" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="ADD">Add</SelectItem>
                  <SelectItem value="UPDATE">Update</SelectItem>
                  <SelectItem value="DELETE">Delete</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <button
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg shadow-lg hover:bg-gray-700"
              onClick={resetAll}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Stats and Export Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="text-sm text-gray-600">
            Showing {filteredAudit.length} of {audit.length} logs
            {(startDate || endDate) && (
              <span className="ml-2 text-blue-600">
                ({startDate && `From: ${startDate}`}
                {startDate && endDate && " "}
                {endDate && `To: ${endDate}`})
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-green-700 hover:bg-green-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToExcel}
              disabled={filteredAudit.length === 0}
            >
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-lg transition-colors"
              onClick={handleExportToPDF}
              disabled={filteredAudit.length === 0}
            >
              <FileTextIcon size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-lg shadow-lg w-full overflow-hidden">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm table-auto">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left min-w-[80px]">ID</th>
                  <th className="px-4 py-3 text-left min-w-[120px]">
                    Record ID
                  </th>
                  <th className="px-4 py-3 text-left min-w-[120px]">
                    Audit Action
                  </th>
                  <th className="px-4 py-3 text-left min-w-[150px]">
                    Audit Section
                  </th>
                  <th className="px-4 py-3 text-left min-w-[150px]">Date</th>
                  <th className="px-4 py-3 text-left min-w-[150px]">User</th>
                  <th className="px-4 py-3 text-center min-w-[200px]">
                    Previous Value
                  </th>
                  <th className="px-4 py-3 text-center min-w-[200px]">
                    New Value
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {auditQuery.isLoading ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-gray-500">
                      <Loader2
                        className="animate-spin mx-auto mb-2"
                        size={24}
                      />
                      Loading logs...
                    </td>
                  </tr>
                ) : filteredAudit.length > 0 ? (
                  filteredAudit.map((audit, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-4">##{index + 1}</td>
                      <td className="px-4 py-4">{audit.auditRecordID}</td>
                      <td className="px-4 py-4">{audit.auditActionType}</td>
                      <td className="px-4 py-4">{audit.auditSection}</td>
                      <td className="px-4 py-4">{audit.auditDate}</td>
                      <td className="px-4 py-4 capitalize whitespace-normal break-words max-w-[150px]">
                        {audit.auditUser}
                      </td>
                      <td className="px-4 py-4 whitespace-normal break-words max-w-[200px]">
                        {audit.auditOldValue || "-"}
                      </td>
                      <td className="px-4 py-4 whitespace-normal break-words max-w-[200px]">
                        {audit.auditNewValue || "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="py-6 text-center text-gray-500">
                      No audit found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Loading Overlay */}
        <LoadingOverlay
          isVisible={auditQuery.isLoading && audit.length === 0}
          message="Loading logs..."
        />

        {/* Notification */}
        <Notification notification={notification} onClose={hideNotification} />
      </div>
    </MainLayout>
  );
}

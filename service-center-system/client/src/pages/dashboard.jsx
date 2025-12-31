import {
  Box,
  Car,
  FileText,
  User,
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Activity,
  RefreshCw,
  Filter,
  Download,
  Zap,
  Shield,
  Target,
  Loader2,
  Timer,
  Wrench,
  Phone,
  Plus,
  Users,
  Package,
  Printer,
} from "lucide-react";
import { MainLayout } from "../layouts/main-layout";
import { ChartBar } from "@/components/CustomComponent/ChartBar";
import { ChartArea } from "@/components/CustomComponent/AreaChart";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useAppointment } from "@/hooks/useAppointment";
import { convertToArray } from "@/utils/helper";
import { useNotification } from "@/hooks/useNotification";
import Notification from "@/components/CustomComponent/Notification";
import { useCustomer } from "@/hooks/useCustomer";
import { useProduct } from "@/hooks/useProduct";
import { useInvoice } from "@/hooks/useInvoice";

const KEYBOARD_SHORTCUTS = {
  REFRESH: "F5",
  FILTER: "F2",
  EXPORT: "F3",
  NEW_INVOICE: "F1",
  RESET: "Escape",
};

// Mock data - replace with real API calls
const mockData = {
  stats: {
    customers: 45,
    products: 27,
    vehicles: 89,
    todayInvoices: 8,
    revenue: 85750,
    pendingPayments: 12350,
  },
  recentActivities: [
    {
      id: 1,
      type: "invoice",
      customer: "John Doe",
      amount: 2500,
      time: "2 hours ago",
    },
    {
      id: 2,
      type: "customer",
      customer: "Jane Smith",
      action: "registered",
      time: "3 hours ago",
    },
    {
      id: 3,
      type: "payment",
      customer: "Mike Johnson",
      amount: 1800,
      time: "5 hours ago",
    },
    {
      id: 4,
      type: "service",
      customer: "Sarah Wilson",
      service: "Oil Change",
      time: "1 day ago",
    },
  ],
};

const StatCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  color = "blue",
  loading = false,
}) => {
  const colorClasses = {
    blue: "border-blue-500 bg-blue-50 shadow-lg",
    green: "border-green-500 bg-green-50 shadow-lg",
    orange: "border-orange-500 bg-orange-50 shadow-lg",
    purple: "border-purple-500 bg-purple-50 shadow-lg",
    red: "border-red-500 bg-red-50 shadow-lg",
  };

  const iconColorClasses = {
    blue: "text-blue-600",
    green: "text-green-600",
    orange: "text-orange-600",
    purple: "text-purple-600",
    red: "text-red-600",
  };

  return (
    <div
      className={`rounded-xl shadow-lg border-l-4 ${colorClasses[color]} p-6 hover:shadow-xl hover:scale-105 transition-all duration-200 group`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          {loading ? (
            <div className="flex items-center">
              <Loader2 className="animate-spin h-6 w-6 text-gray-400 mr-2" />
              <span className="text-gray-400">Loading...</span>
            </div>
          ) : (
            <div className="flex items-baseline">
              <h3 className="text-3xl font-bold text-gray-900">
                {typeof value === 'number' ? value.toLocaleString() : value}
              </h3>
              {trendValue && (
                <div
                  className={`ml-3 flex items-center text-sm ${
                    trend === "up" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {trend === "up" ? (
                    <TrendingUp size={16} />
                  ) : (
                    <TrendingDown size={16} />
                  )}
                  <span className="ml-1">{trendValue}%</span>
                </div>
              )}
            </div>
          )}
        </div>
        <div
          className={`p-3 rounded-lg ${colorClasses[color]} group-hover:scale-110 transition-transform duration-200`}
        >
          <Icon className={`h-6 w-6 ${iconColorClasses[color]}`} />
        </div>
      </div>
      {trendValue && <div className="text-xs text-gray-500">vs last month</div>}
    </div>
  );
};

const QuickActionCard = ({ title, icon: Icon, color, count, onClick, href }) => {
  const colorClasses = {
    blue: "bg-blue-600 hover:bg-blue-700",
    green: "bg-green-600 hover:bg-green-700",
    orange: "bg-orange-600 hover:bg-orange-700",
    purple: "bg-purple-600 hover:bg-purple-700",
  };

  const content = (
    <div className={`${colorClasses[color]} text-white rounded-2xl shadow-lg hover:shadow-md transition-all duration-200 transform hover:scale-105 group`}>
      <div className="flex items-center justify-between p-6 rounded-xl border border-white/20 hover:bg-white/15 transition-all duration-300">
        <div className="text-left">
          <p className="font-medium text-sm opacity-90">{title}</p>
          <p className="text-2xl font-bold">{count}</p>
        </div>
        <Icon className="h-8 w-8 opacity-80 group-hover:opacity-100 transition-opacity" />
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block">
        {content}
      </a>
    );
  }

  return (
    <button onClick={onClick} className="w-full">
      {content}
    </button>
  );
};

// Income Analytics Chart Component
const IncomeAnalyticsChart = ({ invoiceData }) => {
  const [timeRange, setTimeRange] = useState('7d');
  
  const chartData = useMemo(() => {
    if (!invoiceData?.invoice_details) return null;

    const invoices = Object.values(invoiceData.invoice_details);
    const today = new Date().toISOString().split('T')[0];
    
    // Filter invoices based on time range
    const filteredInvoices = invoices.filter(invoice => {
      const invoiceDate = invoice.inv_date || invoice.inv_date_auto;
      const invoiceDateObj = new Date(invoiceDate);
      const cutoffDate = new Date();
      
      switch (timeRange) {
        case '7d':
          cutoffDate.setDate(cutoffDate.getDate() - 7);
          break;
        case '30d':
          cutoffDate.setDate(cutoffDate.getDate() - 30);
          break;
        case '90d':
          cutoffDate.setDate(cutoffDate.getDate() - 90);
          break;
        default:
          cutoffDate.setDate(cutoffDate.getDate() - 7);
      }
      
      return invoiceDateObj >= cutoffDate;
    });

    // Group by date and calculate daily totals
    const dailyData = {};
    filteredInvoices.forEach(invoice => {
      const date = invoice.inv_date || invoice.inv_date_auto;
      const totalPaid = parseFloat(invoice.inv_total_paid) || 0;
      const toBePaid = parseFloat(invoice.inv_to_be_paid) || 0;
      
      // Only count invoices where customer has paid at least something
      const actualPaid = totalPaid - toBePaid;
      
      if (actualPaid > 0) {
        if (!dailyData[date]) {
          dailyData[date] = {
            total: 0,
            count: 0
          };
        }
        
        dailyData[date].total += actualPaid;
        dailyData[date].count += 1;
      }
    });

    // Convert to array for chart
    const labels = Object.keys(dailyData).sort();
    const data = labels.map(date => dailyData[date].total);
    const counts = labels.map(date => dailyData[date].count);

    return {
      labels,
      datasets: [
        {
          label: 'Daily Income (LKR)',
          data,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true
        }
      ],
      counts
    };
  }, [invoiceData, timeRange]);

  if (!chartData) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 h-80 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500">Loading chart data...</p>
        </div>
      </div>
    );
  }

  // Simple SVG-based chart since we can't use the original ChartArea
  const maxValue = Math.max(...chartData.datasets[0].data, 1);
  const chartHeight = 200;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Income Analytics</h3>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      {chartData.labels.length === 0 ? (
        <div className="h-60 flex items-center justify-center">
          <p className="text-gray-500">No data available for the selected period</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Simple Bar Chart */}
          <div className="h-60">
            <div className="flex items-end justify-between h-48 gap-1">
              {chartData.labels.map((label, index) => {
                const value = chartData.datasets[0].data[index];
                const height = maxValue > 0 ? (value / maxValue) * chartHeight : 0;
                return (
                  <div key={label} className="flex flex-col items-center flex-1">
                    <div
                      className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-colors relative group"
                      style={{ height: `${height}px` }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        LKR {value.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-2 truncate w-full text-center">
                      {new Date(label).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                LKR {chartData.datasets[0].data.reduce((a, b) => a + b, 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Total Income</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {chartData.labels.length}
              </p>
              <p className="text-xs text-gray-500">Days with Income</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                LKR {Math.max(...chartData.datasets[0].data).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Peak Day</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Daily Report Component
const DailyReport = ({ invoiceData, productData, customerData }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  
  const calculateDailyReport = useMemo(() => {
    if (!invoiceData?.invoice_details || !productData?.stock_details) return null;

    const invoices = Object.values(invoiceData.invoice_details);
    const todayInvoices = invoices.filter(invoice => {
      const invoiceDate = invoice.inv_date || invoice.inv_date_auto;
      return invoiceDate === selectedDate;
    });

    // Calculate totals by payment method - ONLY for invoices with actual payments
    const paymentMethodTotals = {};
    let totalInvoiceAmount = 0;
    let totalDuePayments = 0;
    let totalCollected = 0;
    let paidInvoicesCount = 0;

    todayInvoices.forEach(invoice => {
      const totalPaid = parseFloat(invoice.inv_total_paid) || 0;
      const toBePaid = parseFloat(invoice.inv_to_be_paid) || 0;
      
      // Calculate actual collected amount (invoice price - due amount)
      const actualCollected = totalPaid - toBePaid;
      
      // Only include in payment method breakdown if customer actually paid something
      if (actualCollected > 0) {
        const paymentMethod = invoice.pm_type || 'Unknown';
        
        if (!paymentMethodTotals[paymentMethod]) {
          paymentMethodTotals[paymentMethod] = {
            total: 0,
            count: 0
          };
        }

        paymentMethodTotals[paymentMethod].total += actualCollected;
        paymentMethodTotals[paymentMethod].count += 1;
        paidInvoicesCount += 1;
      }
      
      totalInvoiceAmount += totalPaid;
      totalDuePayments += toBePaid;
      totalCollected += actualCollected;
    });

    // Get low stock items - stock less than 10
    const lowStockItems = productData.stock_details.filter(item => {
      const currentStock = parseInt(item.stock_qty) || 0;
      return currentStock < 10; // Show items with stock less than 10
    });

    // Calculate service statistics
    const serviceStats = {};
    todayInvoices.forEach(invoice => {
      const services = invoice.ser_type_names || [];
      services.forEach(service => {
        const serviceName = service.ser_type_name || 'Unknown Service';
        if (!serviceStats[serviceName]) {
          serviceStats[serviceName] = 0;
        }
        serviceStats[serviceName]++;
      });
    });

    return {
      date: selectedDate,
      totalInvoices: todayInvoices.length,
      paidInvoicesCount,
      totalInvoiceAmount,
      totalDuePayments,
      totalCollected,
      paymentMethodTotals,
      lowStockItems,
      serviceStats,
      invoices: todayInvoices
    };
  }, [invoiceData, productData, selectedDate]);

  const exportToPDF = () => {
    setIsGeneratingPDF(true);
    
    // Simulate PDF generation
    setTimeout(() => {
      const printWindow = window.open('', '_blank');
      const report = calculateDailyReport;

      console.log(report)
      
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Daily Report - ${report.date}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            .section { margin-bottom: 20px; }
            .section-title { background: #f5f5f5; padding: 10px; font-weight: bold; border-left: 4px solid #007bff; }
            .summary-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 15px 0; }
            .card { border: 1px solid #ddd; padding: 15px; text-align: center; border-radius: 5px; }
            .card.income { border-color: #28a745; background: #f8fff9; }
            .card.due { border-color: #ffc107; background: #fffef0; }
            .card.collected { border-color: #007bff; background: #f0f8ff; }
            table { width: 100%; border-collapse: collapse; margin: 10px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background: #f5f5f5; }
            .low-stock { color: #dc3545; font-weight: bold; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Service Center Daily Report</h1>
            <h2>${report.date}</h2>
            <p>Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          </div>

          <div class="section">
            <div class="section-title">Financial Summary</div>
            <div class="summary-cards">
              <div class="card income">
                <h3>Total Invoice Amount</h3>
                <h2>LKR ${report.totalInvoiceAmount.toLocaleString()}</h2>
                <p>${report.totalInvoices} invoices</p>
              </div>
              <div class="card due">
                <h3>Due Payments</h3>
                <h2>LKR ${report.totalDuePayments.toLocaleString()}</h2>
                <p>To be collected</p>
              </div>
              <div class="card collected">
                <h3>Amount Collected</h3>
                <h2>LKR ${report.totalCollected.toLocaleString()}</h2>
                <p>${report.paidInvoicesCount} paid invoices</p>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Payment Method Breakdown</div>
            ${Object.keys(report.paymentMethodTotals).length > 0 ? `
              <table>
                <thead>
                  <tr>
                    <th>Payment Method</th>
                    <th>Paid Invoices</th>
                    <th class="text-right">Amount Collected</th>
                  </tr>
                </thead>
                <tbody>
                  ${Object.entries(report.paymentMethodTotals).map(([method, data]) => `
                    <tr>
                      <td>${method}</td>
                      <td class="text-center">${data.count}</td>
                      <td class="text-right">LKR ${data.total.toLocaleString()}</td>
                    </tr>
                  `).join('')}
                  <tr>
                    <td><strong>Total</strong></td>
                    <td class="text-center"><strong>${report.paidInvoicesCount}</strong></td>
                    <td class="text-right"><strong>LKR ${report.totalCollected.toLocaleString()}</strong></td>
                  </tr>
                </tbody>
              </table>
            ` : '<p>No payments received today</p>'}
          </div>

          <div class="section">
            <div class="section-title">Service Statistics</div>
            ${Object.keys(report.serviceStats).length > 0 ? `
              <table>
                <thead>
                  <tr>
                    <th>Service Type</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  ${Object.entries(report.serviceStats).map(([service, count]) => `
                    <tr>
                      <td>${service}</td>
                      <td class="text-center">${count}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : '<p>No services recorded today</p>'}
          </div>

          <div class="section">
            <div class="section-title">Low Stock Alerts (Stock < 10)</div>
            ${report.lowStockItems.length > 0 ? `
              <table>
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Current Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${report.lowStockItems.map(item => `
                    <tr>
                      <td>${item.model_name || 'N/A'}</td>
                      <td class="text-center">${item.stock_qty}</td>
                      <td class="low-stock">LOW STOCK</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : '<p>No low stock items</p>'}
          </div>

          <div class="section">
            <div class="section-title">Today's Invoices (${report.totalInvoices})</div>
            <table>
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Payment Method</th>
                  <th class="text-right">Invoice Amount</th>
                  <th class="text-right">Due Amount</th>
                  <th class="text-right">Collected</th>
                </tr>
              </thead>
              <tbody>
                ${report.invoices.map(invoice => {
                  const totalPaid = parseFloat(invoice.inv_total_paid || 0);
                  const toBePaid = parseFloat(invoice.inv_to_be_paid || 0);
                  const collected = totalPaid - toBePaid;
                  return `
                    <tr>
                      <td>${invoice.inv_number}</td>
                      <td>${invoice.cus_name}</td>
                      <td>${invoice.vehi_plate_nb} (${invoice.company_name})</td>
                      <td>${collected > 0 ? invoice.pm_type : 'Not Paid'}</td>
                      <td class="text-right">LKR ${totalPaid.toLocaleString()}</td>
                      <td class="text-right">LKR ${toBePaid.toLocaleString()}</td>
                      <td class="text-right">LKR ${collected.toLocaleString()}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </body>
        </html>
      `);
      
      printWindow.document.close();
      printWindow.print();
      setIsGeneratingPDF(false);
    }, 1000);
  };

  const exportToCSV = () => {
    if (!calculateDailyReport) return;

    const headers = ['Invoice No', 'Customer', 'Vehicle', 'Payment Method', 'Invoice Amount', 'Due Amount', 'Collected Amount', 'Date'];
    const csvData = calculateDailyReport.invoices.map(invoice => {
      const totalPaid = parseFloat(invoice.inv_total_paid || 0);
      const toBePaid = parseFloat(invoice.inv_to_be_paid || 0);
      const collected = totalPaid - toBePaid;
      
      return [
        invoice.inv_number,
        invoice.cus_name,
        `${invoice.company_name} ${invoice.model_name} (${invoice.vehi_plate_nb})`,
        collected > 0 ? invoice.pm_type : 'Not Paid',
        totalPaid,
        toBePaid,
        collected,
        invoice.inv_date || invoice.inv_date_auto
      ];
    });

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-report-${selectedDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (!calculateDailyReport) {
    return (
      <div className="bg-white rounded-xl shadow-xl p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Daily Report</h2>
          <Loader2 className="animate-spin h-5 w-5 text-gray-400" />
        </div>
        <p className="text-gray-500">Loading report data...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-xl p-6 border border-gray-200">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h2 className="text-lg font-semibold text-gray-900">Daily Report</h2>
        <div className="flex gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={exportToPDF}
            disabled={isGeneratingPDF}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {isGeneratingPDF ? (
              <Loader2 className="animate-spin h-4 w-4" />
            ) : (
              <Printer size={16} />
            )}
            Export PDF
          </button>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Total Invoice Amount</p>
              <p className="text-2xl font-bold text-green-900">
                LKR {calculateDailyReport.totalInvoiceAmount.toLocaleString()}
              </p>
              <p className="text-xs text-green-600 mt-1">
                {calculateDailyReport.totalInvoices} invoices
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-400" />
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Due Payments</p>
              <p className="text-2xl font-bold text-orange-900">
                LKR {calculateDailyReport.totalDuePayments.toLocaleString()}
              </p>
              <p className="text-xs text-orange-600 mt-1">To be collected</p>
            </div>
            <Clock className="h-8 w-8 text-orange-400" />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Amount Collected</p>
              <p className="text-2xl font-bold text-blue-900">
                LKR {calculateDailyReport.totalCollected.toLocaleString()}
              </p>
              <p className="text-xs text-blue-600 mt-1">
                {calculateDailyReport.paidInvoicesCount} paid invoices
              </p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-blue-400" />
          </div>
        </div>
      </div>

      {/* Payment Method Breakdown */}
      <div className="mb-6">
        <h3 className="text-md font-semibold text-gray-900 mb-4">Payment Method Breakdown</h3>
        {Object.keys(calculateDailyReport.paymentMethodTotals).length > 0 ? (
          <div className="space-y-3">
            {Object.entries(calculateDailyReport.paymentMethodTotals).map(([method, data]) => (
              <div key={method} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="font-medium text-gray-700">{method}</span>
                  <span className="text-sm text-gray-500">({data.count} invoices)</span>
                </div>
                <span className="font-bold text-gray-900">
                  LKR {data.total.toLocaleString()}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-700 rounded-full"></div>
                <span className="font-bold text-blue-900">Total Collected</span>
                <span className="text-sm text-blue-700">({calculateDailyReport.paidInvoicesCount} paid invoices)</span>
              </div>
              <span className="font-bold text-blue-900">
                LKR {calculateDailyReport.totalCollected.toLocaleString()}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center p-6 bg-gray-50 rounded-lg">
            <p className="text-gray-500">No payments received today</p>
          </div>
        )}
      </div>

      {/* Service Statistics */}
      <div className="mb-6">
        <h3 className="text-md font-semibold text-gray-900 mb-4">Service Statistics</h3>
        {Object.keys(calculateDailyReport.serviceStats).length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(calculateDailyReport.serviceStats).map(([service, count]) => (
              <div key={service} className="flex items-center justify-between p-2 bg-purple-50 rounded">
                <span className="text-sm font-medium text-purple-700">{service}</span>
                <span className="text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                  {count}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-500">No services recorded today</p>
          </div>
        )}
      </div>

      {/* Low Stock Alerts */}
      {calculateDailyReport.lowStockItems.length > 0 && (
        <div className="mb-6">
          <h3 className="text-md font-semibold text-gray-900 mb-4">
            Low Stock Alerts (Stock &lt; 10)
          </h3>
          <div className="space-y-2">
            {calculateDailyReport.lowStockItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                <div>
                  <p className="font-medium text-red-800">{item.model_name || 'Unknown Product'}</p>
                  <p className="text-sm text-red-600">
                    Current Stock: {item.stock_qty}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-red-600 font-bold">LOW STOCK</span>
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invoice Details */}
      <div>
        <h3 className="text-md font-semibold text-gray-900 mb-4">Invoice Details</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 font-medium text-gray-700">Invoice No</th>
                <th className="px-4 py-2 font-medium text-gray-700">Customer</th>
                <th className="px-4 py-2 font-medium text-gray-700">Vehicle</th>
                <th className="px-4 py-2 font-medium text-gray-700">Payment Method</th>
                <th className="px-4 py-2 font-medium text-gray-700 text-right">Invoice Amount</th>
                <th className="px-4 py-2 font-medium text-gray-700 text-right">Due Amount</th>
                <th className="px-4 py-2 font-medium text-gray-700 text-right">Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {calculateDailyReport.invoices.map((invoice) => {
                const totalPaid = parseFloat(invoice.inv_total_paid || 0);
                const toBePaid = parseFloat(invoice.inv_to_be_paid || 0);
                const collected = totalPaid - toBePaid;
                
                return (
                  <tr key={invoice.inv_id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-900">{invoice.inv_number}</td>
                    <td className="px-4 py-2">{invoice.cus_name}</td>
                    <td className="px-4 py-2">
                      {invoice.vehi_plate_nb} ({invoice.company_name})
                    </td>
                    <td className="px-4 py-2">
                      {collected > 0 ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {invoice.pm_type}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Not Paid
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 font-medium text-gray-900 text-right">
                      LKR {totalPaid.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 font-medium text-orange-600 text-right">
                      LKR {toBePaid.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 font-medium text-green-600 text-right">
                      LKR {collected.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState("7d");
  const [data, setData] = useState(mockData);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showTodayOnly, setShowTodayOnly] = useState(true);
  const [appointment, setAppointment] = useState([]);
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null);
  const [customerCount, setCustomerCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [vehicalCount, setVehicalCount] = useState(0);
  const [todayInvoiceCount, setTodayInvoiceCount] = useState(0);
  const [todayIncome, setTodayIncome] = useState(0);
  const [totalPendingPayments, setTotalPendingPayments] = useState(0);
  const isLoading = false;
  const isError = false;

  const { notification, showNotification, hideNotification } =
    useNotification();

  const { appointmentQuery, updateAppointmentMutation } = useAppointment();

  const { customerQuery } = useCustomer();
  const { productQuery, stockLevelQuery } = useProduct();
  const { invoiceQuery } = useInvoice();

  const stockAlertCount = stockLevelQuery.data?.stock_details?.filter(item => 
    parseInt(item.stock_qty) < 10
  ).length || 0;

  // Quick Actions data - Updated to show today's invoice count
  const quickActions = [
    { 
      id: 1, 
      title: "Create Invoice", 
      icon: FileText, 
      color: "blue", 
      count: todayInvoiceCount,
      href: "/invoice" 
    },
    { 
      id: 2, 
      title: "Add Customer", 
      icon: User, 
      color: "green", 
      count: customerCount,
      href: "/customer" 
    },
    {
      id: 3,
      title: "Stock Alert",
      icon: AlertTriangle,
      color: "orange",
      count: stockAlertCount,
      href: "/inventory"
    },
    { 
      id: 4, 
      title: "Add Product", 
      icon: Package, 
      color: "purple", 
      count: productCount,
      href: "/inventory" 
    },
  ];

  // Calculate today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  // Process customer data for counts and pending payments
  useEffect(() => {
    if (customerQuery.isSuccess && customerQuery.data?.customer_details) {
      const customers = Object.values(customerQuery.data.customer_details);

      // Set customer count
      setCustomerCount(customers.length);

      // Calculate total vehicles
      const totalVehicles = customers.reduce((sum, item) => {
        return sum + Object.keys(item.vehicles || {}).length;
      }, 0);
      setVehicalCount(totalVehicles);

      // Calculate total pending payments from customer balances
      const totalPending = customers.reduce((sum, customer) => {
        const balance = parseFloat(customer.balance) || 0;
        return sum + balance;
      }, 0);
      setTotalPendingPayments(totalPending);

      console.log("Total pending payments calculated:", totalPending);
    }
  }, [customerQuery.isSuccess, customerQuery.data]);

  // Process product data
  useEffect(() => {
    if (productQuery.isSuccess && productQuery.data?.model_details) {
      const convertedProducts = Object.values(
        productQuery.data.model_details
      ).length;
      setProductCount(convertedProducts);
    }
  }, [productQuery.isSuccess, productQuery.data]);

  // Process invoice data for today's count and income
  useEffect(() => {
    if (invoiceQuery.isSuccess && invoiceQuery.data?.invoice_details) {
      const invoices = Object.values(invoiceQuery.data.invoice_details);
      const today = getTodayDate();

      console.log("Processing invoices for today:", today);
      console.log("All invoices:", invoices);

      // Filter today's invoices
      const todayInvoices = invoices.filter(invoice => {
        const invoiceDate = invoice.inv_date || invoice.inv_date_auto;
        console.log("Invoice date:", invoiceDate, "Today:", today);
        return invoiceDate === today;
      });

      console.log("Today's invoices:", todayInvoices);

      // Set today's invoice count
      setTodayInvoiceCount(todayInvoices.length);

      // Calculate today's total collected amount (invoice price - due amount)
      const todayTotalCollected = todayInvoices.reduce((sum, invoice) => {
        const totalPaid = parseFloat(invoice.inv_total_paid) || 0;
        const toBePaid = parseFloat(invoice.inv_to_be_paid) || 0;
        const collected = totalPaid - toBePaid;
        console.log(`Invoice ${invoice.inv_id} - Total: ${totalPaid}, Due: ${toBePaid}, Collected: ${collected}`);
        return sum + Math.max(0, collected); // Only count positive collected amounts
      }, 0);

      console.log("Today's total collected income:", todayTotalCollected);
      setTodayIncome(todayTotalCollected);
    } else if (invoiceQuery.isError) {
      console.error("Error fetching invoices:", invoiceQuery.error);
      // Set default values if invoice query fails
      setTodayInvoiceCount(0);
      setTodayIncome(0);
    }
  }, [invoiceQuery.isSuccess, invoiceQuery.isError, invoiceQuery.data, invoiceQuery.error]);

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

  const getCardBorderColor = (status) => {
    switch (status) {
      case "Pending":
        return "border-l-amber-400";
      case "Approved":
        return "border-l-blue-400";
      case "Completed":
        return "border-l-emerald-400";
      case "Rejected":
        return "border-l-red-400";
      default:
        return "border-l-gray-400";
    }
  };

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
    filtered = filtered.filter((appt) => appt.status !== "Completed");

    // Apply today's filter
    if (showTodayOnly) {
      const today = getTodayDate();
      filtered = filtered.filter((appt) => appt.appointmentDate === today);
    }

    return filtered;
  }, [appointment, searchQuery, statusFilter, showTodayOnly]);

  // Format service names for display
  const formatServices = useCallback((services) => {
    if (!services || services.length === 0) return "No services";
    return services.map((service) => service.ser_type_name).join(", ");
  }, []);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e) => {
    switch (e.key) {
      case "F1":
        e.preventDefault();
        console.log("Create new invoice");
        break;
      case "F2":
        e.preventDefault();
        console.log("Open filter");
        break;
      case "F3":
        e.preventDefault();
        console.log("Export data");
        break;
      case "F5":
        e.preventDefault();
        handleRefresh();
        break;
      case "Escape":
        e.preventDefault();
        setDateRange("7d");
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleQuickAction = (actionId) => {
    console.log(`Quick action ${actionId} clicked`);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <MainLayout title="Dashboard">
      <div className="flex flex-1 flex-col gap-6 p-1 md:p-4 lg:p-2 pt-0">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {getGreeting()}! 👋
            </h1>
            <p className="text-gray-600 mt-1">
              Here's what's happening at your service center today
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors border border-white/30 shadow-xl hover:shadow-white/20 cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Customers"
            value={customerCount}
            icon={User}
            trend="up"
            trendValue={12}
            color="blue"
            loading={customerQuery.isLoading}
          />
          <StatCard
            title="Total Products"
            value={productCount}
            icon={Box}
            trend="up"
            trendValue={8}
            color="green"
            loading={productQuery.isLoading}
          />
          <StatCard
            title="Total Vehicles"
            value={vehicalCount}
            icon={Car}
            trend="up"
            trendValue={15}
            color="purple"
            loading={customerQuery.isLoading}
          />
          <StatCard
            title="Today's Invoices"
            value={todayInvoiceCount}
            icon={FileText}
            trend="down"
            trendValue={5}
            color="orange"
            loading={invoiceQuery.isLoading}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Today's Bookings and Charts */}
          <div className="xl:col-span-2 space-y-6">
            {/* Today's Bookings */}
            <div className="bg-white rounded-xl shadow-xl">
              <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-1">
                        Today's Bookings
                      </h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date().toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md transition-all hover:shadow-lg">
                      <a href="appointment"> View All</a>
                    </button>
                  </div>

                  <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {isLoading ? (
                      <div className="py-12 text-center text-gray-500">
                        <Loader2
                          className="animate-spin mx-auto mb-3 text-indigo-600"
                          size={32}
                        />
                        <p className="text-sm font-medium">
                          Loading appointments...
                        </p>
                      </div>
                    ) : isError ? (
                      <div className="py-12 text-center">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">
                          <p className="text-red-600 font-medium">
                            Error loading appointments
                          </p>
                          <p className="text-red-500 text-sm mt-1">
                            Please try again
                          </p>
                        </div>
                      </div>
                    ) : filteredAppointments.length > 0 && showTodayOnly ? (
                      filteredAppointments.map((appt) => (
                        <div
                          key={appt.appointmentId}
                          className={`bg-gradient-to-r from-white to-gray-50 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 ${getCardBorderColor(
                            appt.status
                          )} p-4 border border-gray-200`}
                        >
                          <div className="flex justify-between gap-4">
                            {/* Left Section - Customer & Service Info */}
                            <div className="flex-1">
                              <div className="flex items-start gap-3 mb-3">
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-900 text-sm mb-1">
                                    {formatServices(appt.services)}
                                  </p>
                                  <div className="space-y-1">
                                    <p className="text-xs text-gray-600 font-medium flex items-center gap-1">
                                      👤 {appt.customerName}
                                    </p>
                                    <p className="text-xs text-gray-500 flex items-center gap-1">
                                      <Phone size={12} />
                                      {appt.customerMobile}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Right Section - Vehicle & Status */}
                            <div className="flex flex-col items-end gap-2 min-w-[180px]">
                              <div className="bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                                <p className="text-sm font-bold text-gray-900 flex items-center gap-1">
                                  <Car size={14} />
                                  {appt.vehiclePlate}
                                </p>
                                <p className="text-xs text-gray-500 text-center">
                                  {appt.vehicleType}
                                </p>
                              </div>

                              <div className="flex gap-3">
                                <div className="bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">
                                  <p className="text-xs text-indigo-900 flex items-center justify-center gap-1">
                                    <Timer size={12} />
                                    <span className="font-semibold">
                                      {appt.appointmentTime}
                                    </span>
                                  </p>
                                </div>
                                <div className="relative">
                                  <select
                                    className={`w-full text-xs font-semibold border-2 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${getStatusColor(
                                      appt.status
                                    )}`}
                                    value={appt.status}
                                    onChange={(e) =>
                                      handleStatusUpdate(
                                        appt.appointmentId,
                                        e.target.value
                                      )
                                    }
                                    disabled={
                                      updatingAppointmentId ===
                                      appt.appointmentId
                                    }
                                  >
                                    <option value="Pending">⏳ Pending</option>
                                    <option value="Approved">
                                      ✅ Approved
                                    </option>
                                    <option value="Rejected">
                                      ❌ Rejected
                                    </option>
                                    <option value="Completed">
                                      🎉 Completed
                                    </option>
                                  </select>
                                  {updatingAppointmentId ===
                                    appt.appointmentId && (
                                    <div className="absolute inset-0 bg-white bg-opacity-80 rounded-lg flex items-center justify-center">
                                      <Loader2 className="animate-spin h-4 w-4 text-indigo-600" />
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-12 text-center">
                        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8 inline-block">
                          <p className="text-gray-600 font-medium">
                            No appointments found
                          </p>
                          <p className="text-gray-400 text-sm mt-1">
                            Check back later for new bookings
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 gap-6">
              <IncomeAnalyticsChart invoiceData={invoiceQuery.data} />
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Customer Trends
                </h3>
                <ChartBar customerQuery={customerQuery} />
              </div>
            </div>
          </div>

          {/* Right Column - Quick Actions and Revenue Overview */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-xl p-6 border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {quickActions.map((action) => (
                  <QuickActionCard
                    key={action.id}
                    title={action.title}
                    icon={action.icon}
                    color={action.color}
                    count={action.count}
                    href={action.href}
                    onClick={() => handleQuickAction(action.id)}
                  />
                ))}
              </div>
            </div>

            {/* Revenue Overview */}
            <div className="bg-white rounded-xl shadow-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Revenue Overview
                </h2>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-green-600">
                    LKR {todayIncome.toLocaleString()}
                  </span>
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
              </div>

              <div className="text-sm text-gray-600 space-y-2">
                <div className="flex justify-between items-center">
                  <span>Today's Income:</span>
                  <span className="font-medium text-green-600">
                    LKR {todayIncome.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Today's Invoices:</span>
                  <span className="font-medium text-blue-600">
                    {todayInvoiceCount}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Pending Payments:</span>
                  <span className="font-medium text-orange-600">
                    LKR {totalPendingPayments.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Additional Revenue Stats */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="text-center p-2 bg-blue-50 rounded-lg">
                    <p className="font-semibold text-blue-700">Avg. Invoice</p>
                    <p className="text-blue-900">
                      LKR {todayInvoiceCount > 0 ? (todayIncome / todayInvoiceCount).toFixed(2) : "0.00"}
                    </p>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded-lg">
                    <p className="font-semibold text-green-700">Collection Rate</p>
                    <p className="text-green-900">
                      {todayIncome > 0 ? ((todayIncome / (todayIncome + totalPendingPayments)) * 100).toFixed(1) : "0"}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Report Section */}
        <DailyReport 
          invoiceData={invoiceQuery.data} 
          productData={stockLevelQuery.data}
          customerData={customerQuery.data}
        />
      </div>

      {/* Notification */}
      <Notification notification={notification} onClose={hideNotification} />
    </MainLayout>
  );
}
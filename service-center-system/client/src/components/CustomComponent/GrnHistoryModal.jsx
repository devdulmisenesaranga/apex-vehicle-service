import React, { useState, useMemo } from "react";
import {
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  Download,
  Calendar,
  Building,
  User,
  Package,
  Filter,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";

// Helper function to calculate total value
const getTotalValue = (products) => {
  if (!products || !Array.isArray(products)) return 0;
  
  return products.reduce((sum, product) => {
    const quantity = parseFloat(product.grn_item_qty) || 0;
    const buyingPrice = parseFloat(product.grn_item_buying_price) || 0;
    const discount = parseFloat(product.grn_item_discount) || 0;
    
    const discountedPrice = buyingPrice - (buyingPrice * discount / 100);
    return sum + (quantity * discountedPrice);
  }, 0);
};

// Helper function to calculate GRN total with discount
const calculateGrnTotal = (grn) => {
  const subtotal = getTotalValue(grn.products);
  const discount = parseFloat(grn.grn_discount) || 0;
  const discountAmount = subtotal * (discount / 100);
  const finalTotal = subtotal - discountAmount;
  
  return { subtotal, discountAmount, finalTotal };
};

// Sub-components for better organization
const FilterSection = ({ startDate, endDate, setStartDate, setEndDate, resetDate, recordCount }) => (
  <div className="p-6 border-b bg-neutral-50">
    <div className="flex flex-wrap gap-4 items-center">
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-neutral-600" />
        <span className="text-sm font-medium text-neutral-700">
          Filter by Date:
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-neutral-500" />
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
        />
      </div>

      <span className="text-neutral-400">to</span>

      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-neutral-500" />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
        />
      </div>

      <Button
        onClick={resetDate}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        <RefreshCw className="w-4 h-4" />
        Reset
      </Button>

      <div className="ml-auto">
        <Badge variant="secondary" className="text-sm">
          {recordCount} Records
        </Badge>
      </div>
    </div>
  </div>
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-12 text-neutral-500">
    <FileText className="w-12 h-12 mb-4 text-neutral-300" />
    <h3 className="text-lg font-medium mb-2">
      No GRN Records Found
    </h3>
    <p className="text-sm">
      Try adjusting your date filters or check back later.
    </p>
  </div>
);

const GrnHeader = ({ grn, totals }) => (
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
    <div className="flex items-center gap-3">
      <div className="bg-primary-light p-2 rounded-lg">
        <FileText className="w-4 h-4 text-primary" />
      </div>
      <div>
        <p className="text-xs text-neutral-500 uppercase tracking-wide">
          GRN Number
        </p>
        <p className="font-semibold text-primary">
          {grn.grnNumber}
        </p>
      </div>
    </div>

    <div className="flex items-center gap-3">
      <div className="bg-neutral-100 p-2 rounded-lg">
        <Calendar className="w-4 h-4 text-neutral-600" />
      </div>
      <div>
        <p className="text-xs text-neutral-500 uppercase tracking-wide">
          Date
        </p>
        <p className="font-medium">
          {new Date(grn.date).toLocaleDateString()}
        </p>
      </div>
    </div>

    <div className="flex items-center gap-3">
      <div className="bg-success-light p-2 rounded-lg">
        <Building className="w-4 h-4 text-success" />
      </div>
      <div>
        <p className="text-xs text-neutral-500 uppercase tracking-wide">
          Company
        </p>
        <p className="font-medium">
          {grn.supplierCompany}
        </p>
      </div>
    </div>

    <div className="flex items-center gap-3">
      <div className="bg-warning-light p-2 rounded-lg">
        <User className="w-4 h-4 text-warning" />
      </div>
      <div>
        <p className="text-xs text-neutral-500 uppercase tracking-wide">
          Supplier
        </p>
        <p className="font-medium">{grn.supplierName}</p>
      </div>
    </div>
  </div>
);

const GrnSummary = ({ grn, totals, onToggle, isExpanded }) => (
  <div className="flex items-center gap-4 ml-4">
    <div className="text-right">
      <Badge variant="outline" className="mb-1">
        {grn.grn_discount || '0'} %
      </Badge>
      <Badge variant="outline" className="mb-1">
        {grn.products?.length || 0} Products
      </Badge>
      <p className="text-sm text-neutral-500">
        Sub Total: Rs. {totals.subtotal.toFixed(2)}
      </p>
      {parseFloat(grn.grn_discount || 0) > 0 && (
        <p className="text-sm text-neutral-500">
          Discount: -Rs. {totals.discountAmount.toFixed(2)}
        </p>
      )}
      <p className="text-sm font-semibold text-primary">
        GRN Total: Rs. {totals.finalTotal.toFixed(2)}
      </p>
    </div>
    <Button
      variant="ghost"
      size="sm"
      onClick={onToggle}
      className="gap-2"
    >
      <Package className="w-4 h-4" />
      {isExpanded ? (
        <ChevronUp className="w-4 h-4" />
      ) : (
        <ChevronDown className="w-4 h-4" />
      )}
    </Button>
  </div>
);

const ProductsTable = ({ products }) => (
  <div className="px-6 pb-6">
    <Card className="border border-neutral-200">
      <div className="bg-neutral-100 px-4 py-3 border-b">
        <h4 className="font-semibold text-neutral-700 flex items-center gap-2">
          <Package className="w-4 h-4" />
          Product Details
        </h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-neutral-50">
            <tr className="text-left text-xs text-neutral-600 uppercase tracking-wide">
              <th className="px-4 py-3">Model ID</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3 text-center">Quantity</th>
              <th className="px-4 py-3 text-center">Discount</th>
              <th className="px-4 py-3 text-right">Buying Price</th>
              <th className="px-4 py-3 text-right">Selling Price</th>
              <th className="px-4 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {products.map((product, productIndex) => {
              const productTotal = product.grn_item_qty * (
                product.grn_item_buying_price - 
                (product.grn_item_buying_price * parseFloat(product.grn_item_discount || 0) / 100)
              );
              
              return (
                <tr key={productIndex} className="hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <Badge variant="outline">
                      {product.model_nb || 'N/A'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-neutral-700">
                    {product.model_name || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-neutral-700">
                    {product.grn_item_des || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-center font-medium">
                    {product.grn_item_qty || 0}
                  </td>
                  <td className="px-4 py-3 text-center font-medium">
                    {product.grn_item_discount || '0'}%
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    Rs. {parseFloat(product.grn_item_buying_price || 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    Rs. {parseFloat(product.grn_item_selling_price || 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-primary">
                    Rs. {productTotal.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
);

const GrnRow = ({ grn, index, isExpanded, onToggle }) => {
  const totals = useMemo(() => calculateGrnTotal(grn), [grn]);

  return (
    <div className="group hover:bg-neutral-50 transition-colors">
      <div className="p-6">
        <div className="flex items-center justify-between">
          <GrnHeader grn={grn} totals={totals} />
          
          {grn.products && grn.products.length > 0 && (
            <GrnSummary 
              grn={grn} 
              totals={totals} 
              onToggle={() => onToggle(index)}
              isExpanded={isExpanded}
            />
          )}
        </div>

        {grn.description && (
          <div className="mt-4 p-3 bg-neutral-50 rounded-lg">
            <p className="text-sm text-neutral-600">
              <span className="font-medium">Description:</span>{" "}
              {grn.description}
            </p>
          </div>
        )}
      </div>

      {grn.products && grn.products.length > 0 && isExpanded && (
        <ProductsTable products={grn.products} />
      )}
    </div>
  );
};

const FooterSection = ({ onExportPDF, onExportExcel, onClose }) => (
  <div className="border-t bg-neutral-50 px-6 py-4">
    <div className="flex justify-between items-center">
      <div className="flex gap-3">
        <Button
          onClick={onExportPDF}
          variant="destructive"
          size="sm"
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Export PDF
        </Button>
        <Button
          onClick={onExportExcel}
          variant="default"
          size="sm"
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Export Excel
        </Button>
      </div>
      <Button onClick={onClose} variant="outline">
        Close
      </Button>
    </div>
  </div>
);

const GrnHistoryModal = ({
  showHistory,
  setShowHistory,
  filteredGrn,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  resetDate,
  exportToPDF,
  exportToExcel,
}) => {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRow = (index) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  if (!showHistory) return null;

  return (
    <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-7xl max-h-[105vh] overflow-hidden shadow-xl border-0 bg-background">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-hover text-primary-foreground p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6" />
              <div>
                <h2 className="text-2xl font-bold">GRN History</h2>
                <p className="text-primary-foreground/80 text-sm">
                  Manage and view all Goods Received Notes
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowHistory(false)}
              className="text-black hover:bg-primary-foreground/20 h-10 w-10 cursor-pointer"
            >
              <X  size={20} />
            </Button>
          </div>
        </div>

        {/* Filters Section */}
        <FilterSection
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          resetDate={resetDate}
          recordCount={filteredGrn.length}
        />

        {/* Content */}
        <CardContent className="p-0 flex-1 overflow-hidden">
          <div className="overflow-auto max-h-[60vh]">
            {filteredGrn.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="divide-y divide-neutral-200">
                {filteredGrn.map((grn, index) => (
                  <GrnRow
                    key={index}
                    grn={grn}
                    index={index}
                    isExpanded={expandedRows.has(index)}
                    onToggle={toggleRow}
                  />
                ))}
              </div>
            )}
          </div>
        </CardContent>

        {/* Footer */}
        <FooterSection
          onExportPDF={() => exportToPDF(filteredGrn)}
          onExportExcel={() => exportToExcel(filteredGrn)}
          onClose={() => setShowHistory(false)}
        />
      </Card>
    </div>
  );
};

export default GrnHistoryModal;
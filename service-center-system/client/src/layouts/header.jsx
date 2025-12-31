import { useState } from "react";
import { Bell, Search, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { SidebarTrigger } from "../components/ui/sidebar";
import { Separator } from "../components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../components/ui/breadcrumb";
import { useProduct } from "@/hooks/useProduct";
import { Loader2 } from "lucide-react";

export function Header({ title }) {
  const [showModel, setShowModel] = useState(false);

  const { stockLevelQuery } = useProduct();
  const stockData = stockLevelQuery.data?.stock_details || [];

  const hasLowStock = stockData.length < 5;

  return (
    <div className="relative z-10 flex-shrink-0 h-16 bg-white shadow">
      <header className="flex h-16 items-center gap-2 px-4">
        <div className="flex justify-between w-full gap-2">
          {/* Left Section */}
          <div className="flex items-center">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 h-4" />

            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="#">Management System</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* <form className="max-w-xs w-full hidden lg:block">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                <Input className="pl-8" placeholder="Search..." />
              </div>
            </form> */}

            {/* Stock Alert Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowModel(true)}
            >
              <div className="relative">
                <Bell className="text-gray-700 w-10 h-10"/>

                {hasLowStock && (
                  <span className="absolute -top-1 left-2 w-3 h-3 bg-red-600 rounded-full animate-ping"></span>
                )}
                {hasLowStock && (
                  <span className="absolute -top-1 left-2 w-3 h-3 bg-red-600 rounded-full"></span>
                )}
              </div>
              {/* <Bell className="h-6 w-6" /> */}
            </Button>
          </div>
        </div>

        {/* Modal */}
        {showModel && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-3xl rounded-lg shadow-lg overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b">
                <h2 className="text-lg font-semibold">Stock Level Alert</h2>
                <button onClick={() => setShowModel(false)}>
                  <X size={20} className="text-gray-500 hover:text-gray-700" />
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto p-5">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b">
                    <tr>
                      <th className="px-4 py-2 text-left">Model</th>
                      <th className="px-4 py-2 text-left">Company</th>
                      <th className="px-4 py-2 text-center">Stock Qty</th>
                      <th className="px-4 py-2 text-left">Selling Price (LKR)</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stockLevelQuery.isLoading ? (
                      <tr>
                        <td
                          colSpan="5"
                          className="py-6 text-center text-gray-500"
                        >
                          <Loader2
                            className="animate-spin mx-auto mb-2"
                            size={24}
                          />
                          Loading stock...
                        </td>
                      </tr>
                    ) : stockData.length > 0 ? (
                      stockData.map((item) => {
                        const isZero = item.stock_qty === 0;
                        const isLow = item.stock_qty > 0 && item.stock_qty <= 5;

                        return (
                          <tr
                            key={item.stock_id}
                            className={`border-b transition-colors ${
                              isZero
                                ? "bg-red-100"
                                : isLow
                                ? "bg-yellow-100"
                                : "hover:bg-gray-50"
                            }`}
                          >
                            <td className="px-4 py-2">{item.model_name}</td>
                            <td className="px-4 py-2">{item.company_name}</td>
                            <td className="px-4 py-2 text-center font-semibold">
                              {item.stock_qty}
                            </td>
                            <td className="px-4 py-2">
                              LKR{" "}
                              {parseFloat(
                                item.grn_item_selling_price
                              ).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan="5"
                          className="py-6 text-center text-gray-500"
                        >
                          ✅ All stocks are good!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}

// components/ChartArea.js
"use client"

import { TrendingUp } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { useEffect, useState } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

export const description = "A simple area chart"

const chartConfig = {
  desktop: {
    label: "Income",
    color: "var(--chart-2)",
  },
} //satisfies ChartConfig

// Helper function to process customer data for income chart
const processCustomerDataForIncome = (customerData) => {
  if (!customerData || typeof customerData !== 'object') {
    console.log('Invalid customer data structure')
    return []
  }

  try {
    // Extract all invoices from customer data
    const allInvoices = []
    
    // Check if data has customer_details structure
    const customers = customerData.customer_details || customerData
    
    console.log('Customers data structure:', customers)
    
    // Loop through each customer
    Object.values(customers).forEach(customer => {
      if (customer && typeof customer === 'object') {
        console.log('Processing customer:', customer.cus_id, customer.cus_name)
        
        // Check if customer has vehicles
        if (customer.vehicles && typeof customer.vehicles === 'object') {
          console.log('Customer vehicles:', customer.vehicles)
          
          Object.values(customer.vehicles).forEach(vehicle => {
            if (vehicle && typeof vehicle === 'object') {
              console.log('Processing vehicle:', vehicle.vehi_id, vehicle.brand)
              
              // Check if vehicle has invoices
              if (vehicle.invoice && typeof vehicle.invoice === 'object') {
                console.log('Vehicle invoices:', vehicle.invoice)
                
                Object.values(vehicle.invoice).forEach(invoice => {
                  if (invoice && invoice.inv_total !== undefined) {
                    console.log('Found invoice:', invoice)
                    allInvoices.push({
                      amount: invoice.inv_total,
                      date: invoice.inv_date,
                      customerId: customer.cus_id,
                      customerName: customer.cus_name,
                      invoiceId: invoice.inv_id,
                      vehicleId: vehicle.vehi_id
                    })
                  }
                })
              } else {
                console.log('No invoices found for vehicle:', vehicle.vehi_id)
              }
            }
          })
        } else {
          console.log('No vehicles found for customer:', customer.cus_id)
        }
      }
    })

    console.log('Processed invoices for income chart:', allInvoices)

    // If no invoices found, return empty array to use fallback
    if (allInvoices.length === 0) {
      return []
    }

    // Group by month and calculate total income
    const monthlyIncome = {}
    
    allInvoices.forEach(invoice => {
      if (invoice.date) {
        try {
          const date = new Date(invoice.date)
          if (!isNaN(date.getTime())) {
            const month = date.toLocaleString('default', { month: 'long' })
            const year = date.getFullYear()
            const monthYear = `${month} ${year}`
            
            if (!monthlyIncome[monthYear]) {
              monthlyIncome[monthYear] = {
                month: month,
                desktop: 0,
                fullMonth: monthYear,
                year: year
              }
            }
            monthlyIncome[monthYear].desktop += parseFloat(invoice.amount) || 0
          }
        } catch (dateError) {
          console.error('Error parsing date:', invoice.date, dateError)
        }
      }
    })

    // Convert to array and sort by date
    const result = Object.values(monthlyIncome).sort((a, b) => {
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ]
      // Sort by year first, then by month
      if (a.year !== b.year) {
        return a.year - b.year
      }
      return months.indexOf(a.month) - months.indexOf(b.month)
    })

    console.log('Final income chart data:', result)
    return result

  } catch (error) {
    console.error('Error processing customer data for income chart:', error)
    return []
  }
}

// Fallback data in case of no backend data
const fallbackIncomeData = [
  { month: "January", desktop: 18600 },
  { month: "February", desktop: 30500 },
  { month: "March", desktop: 23700 },
  { month: "April", desktop: 7300 },
  { month: "May", desktop: 20900 },
  { month: "June", desktop: 21400 },
]

export function ChartArea({ customerQuery }) {
  const [chartData, setChartData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const processData = () => {
      try {
        setIsLoading(true)
        
        console.log('Customer query status:', customerQuery?.status)
        console.log('Customer query data:', customerQuery?.data)
        
        if (customerQuery && customerQuery.isSuccess && customerQuery.data) {
          console.log('Processing customer query data for income chart:', customerQuery.data)
          const processedData = processCustomerDataForIncome(customerQuery.data)
          
          if (processedData.length > 0) {
            console.log('Using processed income data:', processedData)
            setChartData(processedData)
          } else {
            // Use fallback data if no valid data processed
            console.log('No valid income data found, using fallback data')
            setChartData(fallbackIncomeData)
          }
        } else {
          // Use fallback data if no customer query data
          console.log('No customer query data available, using fallback data')
          setChartData(fallbackIncomeData)
        }
      } catch (err) {
        console.error('Error in processData:', err)
        setError(err.message)
        setChartData(fallbackIncomeData)
      } finally {
        setIsLoading(false)
      }
    }

    // Only process data when query is successful
    if (customerQuery?.isSuccess) {
      processData()
    } else if (customerQuery?.isError) {
      setError('Failed to fetch customer data')
      setIsLoading(false)
      setChartData(fallbackIncomeData)
    }
  }, [customerQuery?.isSuccess, customerQuery?.isError, customerQuery?.data])

  if (isLoading && customerQuery?.isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Income Analytics</CardTitle>
          <CardDescription>
            Loading income data...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading chart data...</div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Income Analytics</CardTitle>
          <CardDescription>
            Error loading data
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-destructive">Error: {error}</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Income Analytics</CardTitle>
        <CardDescription>
          Showing total profits throughout the year
          {chartData.length > 0 && ` - Based on ${chartData.length} months of data`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <AreaChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Area
              dataKey="desktop"
              type="natural"
              fill="var(--color-desktop)"
              fillOpacity={0.4}
              stroke="var(--color-desktop)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
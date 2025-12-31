// components/ChartBar.js
"use client";

import { TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { useEffect, useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

export const description = "A bar chart";

const chartConfig = {
  customer: {
    label: "Customer",
    color: "var(--chart-2)",
  },
}; // satisfies ChartConfig

// Helper function to process customer data for customer analytics
const processCustomerDataForAnalytics = (customerData) => {
  if (!customerData || typeof customerData !== 'object') {
    console.log('Invalid customer data structure')
    return []
  }

  try {
    const monthlyCustomers = {}
    
    // Check if data has customer_details structure
    const customers = customerData.customer_details || customerData
    
    console.log('Customers data for analytics:', customers)
    
    // Loop through each customer
    Object.values(customers).forEach(customer => {
      if (customer && customer.cus_reg_date) {
        console.log('Processing customer registration:', customer.cus_id, customer.cus_name, customer.cus_reg_date)
        
        try {
          const regDate = new Date(customer.cus_reg_date)
          if (!isNaN(regDate.getTime())) {
            const month = regDate.toLocaleString('default', { month: 'long' })
            const year = regDate.getFullYear()
            
            // Only count current year registrations
            const currentYear = new Date().getFullYear()
            if (year === currentYear) {
              if (!monthlyCustomers[month]) {
                monthlyCustomers[month] = 0
              }
              monthlyCustomers[month] += 1
              console.log(`Added customer to ${month} ${year}, count: ${monthlyCustomers[month]}`)
            } else {
              console.log(`Customer registration from different year: ${year}`)
            }
          } else {
            console.log('Invalid registration date:', customer.cus_reg_date)
          }
        } catch (dateError) {
          console.error('Error parsing registration date:', customer.cus_reg_date, dateError)
        }
      } else {
        console.log('Customer missing registration date:', customer)
      }
    })

    console.log('Monthly customer registrations:', monthlyCustomers)

    // Create complete monthly data with all months
    const allMonths = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ]

    const result = allMonths.map(month => ({
      month: month,
      customer: monthlyCustomers[month] || 0
    }))

    console.log('Final customer chart data:', result)
    return result

  } catch (error) {
    console.error('Error processing customer data for analytics:', error)
    return []
  }
}

// Fallback data in case of no backend data
const fallbackCustomerData = [
  { month: "January", customer: 186 },
  { month: "February", customer: 305 },
  { month: "March", customer: 237 },
  { month: "April", customer: 73 },
  { month: "May", customer: 209 },
  { month: "June", customer: 214 },
  { month: "July", customer: 124 },
  { month: "August", customer: 152 },
  { month: "September", customer: 214 },
  { month: "October", customer: 134 },
  { month: "November", customer: 0 },
  { month: "December", customer: 0 },
];

const currentYear = new Date().getFullYear()

export function ChartBar({ customerQuery }) {
  const [chartData, setChartData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const processData = () => {
      try {
        setIsLoading(true)
        
        console.log('Customer query status for analytics:', customerQuery?.status)
        console.log('Customer query data for analytics:', customerQuery?.data)
        
        if (customerQuery && customerQuery.isSuccess && customerQuery.data) {
          console.log('Processing customer query data for analytics:', customerQuery.data)
          const processedData = processCustomerDataForAnalytics(customerQuery.data)
          
          if (processedData.length > 0) {
            console.log('Using processed customer data:', processedData)
            setChartData(processedData)
          } else {
            // Use fallback data if no valid data processed
            console.log('No valid customer data found, using fallback data')
            setChartData(fallbackCustomerData)
          }
        } else {
          // Use fallback data if no customer query data
          console.log('No customer query data available, using fallback data')
          setChartData(fallbackCustomerData)
        }
      } catch (err) {
        console.error('Error in processData:', err)
        setError(err.message)
        setChartData(fallbackCustomerData)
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
      setChartData(fallbackCustomerData)
    }
  }, [customerQuery?.isSuccess, customerQuery?.isError, customerQuery?.data])

  if (isLoading && customerQuery?.isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Customer Analytics</CardTitle>
          <CardDescription>Loading customer data...</CardDescription>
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
          <CardTitle>Customer Analytics</CardTitle>
          <CardDescription>Error loading data</CardDescription>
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
        <CardTitle>Customer Analytics</CardTitle>
        <CardDescription>{currentYear} yearly overview of customer registrations</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar dataKey="customer" fill="purple" radius={8} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
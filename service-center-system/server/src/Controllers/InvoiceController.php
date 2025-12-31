<?php

namespace Controllers;

use Services\InvoiceService;
use core\Request;
use Helpers\sendResponse;
use Helpers\commonFunctions;

class InvoiceController
{

    public function getInvoices()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $invoiceService = new InvoiceService();
            $returnarry = $invoiceService->searchInvoices();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->invoice_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
        
    }

    public function addInvoice()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $inv_number = $request['inv_number'] ?? null;
        $customer_cus_id = $request['customer_cus_id'] ?? 0;
        $vehicle_vehi_id = $request['vehicle_vehi_id'] ?? 0;
        $inv_to_be_paid = $request['inv_to_be_paid'] ?? 0.00;
        $inv_total_paid = $request['inv_total_paid'] ?? 0.00;
        $inv_date = $request['inv_date'] ?? '';
        $inv_desc = $request['inv_desc'] ?? '';
        $inv_serviced_km = $request['inv_serviced_km'] ?? null;
        $inv_serviced_next_km = $request['inv_serviced_next_km'] ?? null;
        $inv_serviced_next_date = $request['inv_serviced_next_date'] ?? '';
        $inv_service_discount = $request['inv_service_discount'] ?? 0;
        $payment_methods_pm_id = $request['payment_methods_pm_id'] ?? 0;
        $employee_emp_id = $request['employee_emp_id'] ?? 0;
        $inv_service_types = $request['inv_service_types'] ?? null;
        $inv_items = $request['inv_items'] ?? null;
        $user_id = $request['userId'] ?? 0;
        

        if (!$inv_number) {
            $response->message = "Invoice Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($customer_cus_id == 0) {
            $response->message = "Please, Select Customer!";
            return sendResponse::getResponse($response);
        }
        if ($vehicle_vehi_id == 0) {
            $response->message = "Please, Select Vehicle!";
            return sendResponse::getResponse($response);
        }
        if (!$inv_date && !commonFunctions::validateDateTime($inv_date)) {
            $response->message = "Invoice Date is Empty or Invalid Format!";
            return sendResponse::getResponse($response);
        }
        // if (!$inv_serviced_km) {
        //     $response->message = "Current kmpl is Empty!";
        //     return sendResponse::getResponse($response);
        // }
        // if (!$inv_serviced_next_km) {
        //     $response->message = "Next Service kmpl is Empty!";
        //     return sendResponse::getResponse($response);
        // }
        if ($payment_methods_pm_id == 0) {
            $response->message = "Payment Method ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($employee_emp_id == 0) {
            $response->message = "Employee ID is Missing!";
            return sendResponse::getResponse($response);
        }
        // if (!$inv_serviced_next_date) {
        //     $response->message = "Next Service Date is Empty!";
        //     return sendResponse::getResponse($response);
        // }
        // if (!$inv_service_types || !is_array($inv_service_types)) {
        //     $response->message = "Invoice Type List is Empty or invalid!";
        //     return sendResponse::getResponse($response);
        // }
        // if (!$inv_items || !is_array($inv_items)) {
        //     $response->message = "Item List is Empty or invalid!";
        //     return sendResponse::getResponse($response);
        // }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $invoiceService = new InvoiceService();
            $returnarry = $invoiceService->addInvoice( $inv_number, $customer_cus_id, $vehicle_vehi_id, $inv_to_be_paid, $inv_total_paid, $inv_date, $inv_desc, $inv_serviced_km, $inv_serviced_next_km, $inv_serviced_next_date, $inv_service_discount, $payment_methods_pm_id, $employee_emp_id , $inv_service_types, $inv_items , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }

    public function cancelInvoice()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $inv_id = $request['inv_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($inv_id == 0) {
            $response->message = "Invoice ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $invoiceService = new InvoiceService();
            $returnarry = $invoiceService->cancelInvoice( $inv_id, $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }

}

?>
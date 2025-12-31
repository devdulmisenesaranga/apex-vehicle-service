<?php

namespace Controllers;

use Services\GRNService;
use core\Request;
use Helpers\sendResponse;

class GRNController
{

    public function getGRNs()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $grnService = new GRNService();
            $returnarry = $grnService->searchGRNs();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->grn_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
        
    }

    public function addGRN()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $grn_nb = $request['grnNumber'] ?? null;
        $grn_added_date_manual = $request['date'] ?? '';
        $grn_discount = $request['discount'] ?? 0.00; 
        $sales_rep_id = $request['supId'] ?? 0;
        $payment_methods_pm_id = $request['payment_methods_pm_id'] ?? 1;
        $grn_disc = $request['description'] ?? '';
        $products = $request['products'] ?? null;
        $user_id = $request['userId'] ?? 0;

        if (!$grn_nb) {
            $response->message = "GRN Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($sales_rep_id == 0) {
            $response->message = "Please, Select Sales Rep Type!";
            return sendResponse::getResponse($response);
        }
        if ($payment_methods_pm_id == 0) {
            $response->message = "Please, Select Payment Method Status!";
            return sendResponse::getResponse($response);
        }
        if (!$products || !is_array($products)) {
            $response->message = "Item List is Empty or invalid!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $grnService = new GRNService();
            $returnarry = $grnService->addGRN( $grn_nb, $grn_added_date_manual , $grn_discount , $sales_rep_id ,  $payment_methods_pm_id, $grn_disc, $products , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }

    public function updateGRN()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $grn_added_date_manual = $request['grn_added_date_manual'] ?? '';
        $grn_discount = $request['grn_discount'] ?? 0.00; 
        $sales_rep_id = $request['sales_rep_id'] ?? 0;
        $payment_methods_pm_id = $request['payment_methods_pm_id'] ?? 0;
        $grn_disc = $request['grn_disc'] ?? '';
        $products = $request['products'] ?? null;
        $grn_id = $request['grn_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($sales_rep_id == 0) {
            $response->message = "Please, Select Sales Rep Type!";
            return sendResponse::getResponse($response);
        }
        if ($payment_methods_pm_id == 0) {
            $response->message = "Please, Select Payment Method Status!";
            return sendResponse::getResponse($response);
        }
        if (!$products || !is_array($products)) {
            $response->message = "Item List is Empty or invalid!";
            return sendResponse::getResponse($response);
        }
        if ($grn_id == 0) {
            $response->message = "GRN ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $grnService = new GRNService();
            $returnarry = $grnService->updateGRN( $grn_added_date_manual ,$grn_discount , $sales_rep_id, $payment_methods_pm_id, $grn_disc, $products , $grn_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }

}

?>
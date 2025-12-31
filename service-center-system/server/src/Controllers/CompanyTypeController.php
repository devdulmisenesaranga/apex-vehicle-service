<?php

namespace Controllers;

use Services\CompanyTypeService;
use core\Request;
use Helpers\sendResponse;

class CompanyTypeController
{

    public function getCompanyTypes()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $repService = new CompanyTypeService();
            $reps = $repService->searchCompanyTypes();

            $response->status = $reps['status'];
            $response->message = $reps['message'];
            $response->companyType_details = $reps['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function addCompanyType()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $company_type_name = $request['company_type_name'] ?? null;
        $user_id = $request['userId'] ?? 0;

        if (!$company_type_name) {
            $response->message = "Company Type Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $repService = new CompanyTypeService();
            $returnarry = $repService->addCompanyType($company_type_name , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateCompanyType()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $company_type_id = $request['company_type_id'] ?? 0;
        $company_type_name = $request['company_type_name'] ?? null;
        $user_id = $request['userId'] ?? 0;

        if ($company_type_id == 0) { 
           $response->message = "Company Type ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$company_type_name) {
            $response->message = "Company Type Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }
        

        try {
            $repService = new CompanyTypeService();
            $returnarry = $repService->updateCompanyType( $company_type_id ,  $company_type_name , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function deleteCompanyType()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['company_type_id', 'userId']);

        $company_type_id = $request['company_type_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($company_type_id == 0) {
            $response->message = "Company Type ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $repService = new CompanyTypeService();
            $returnarry = $repService->deleteCompanyType( $company_type_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

}

?>
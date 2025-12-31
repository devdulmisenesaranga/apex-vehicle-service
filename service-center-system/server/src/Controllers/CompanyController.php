<?php

namespace Controllers;

use Services\CompanyService;
use core\Request;
use Helpers\sendResponse;

class CompanyController
{

    public function getCompanies()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $companyService = new CompanyService();
            $returnarry = $companyService->searchCompanies();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->company_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
        
    }

    public function getCompaniesforVehicles()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $companyService = new CompanyService();
            $returnarry = $companyService->searchCompaniesforVehicles();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->company_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
        
    }

    public function getCompaniesforParts()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $companyService = new CompanyService();
            $returnarry = $companyService->searchCompaniesforParts();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->company_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
        
    }
    

    public function addCompany()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $company_name = $request['company_name'] ?? null;
        $company_type_id = $request['company_type_id'] ?? 0;
        $company_status_id = $request['company_status_id'] ?? 1;
        $user_id = $request['userId'] ?? 0;

        if (!$company_name) {
            $response->message = "Company Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($company_type_id == 0) {
            $response->message = "Please, Select Company Type!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $companyService = new CompanyService();
            $returnarry = $companyService->addCompany($company_name, $company_type_id, $company_status_id , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }


    public function updateCompany()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $company_id = $request['company_id'] ?? 0;
        $company_name = $request['company_name'] ?? null;
        $company_type_id = $request['company_type_id'] ?? 0;
        $company_status_id = $request['company_status_id'] ?? 1;
        $user_id = $request['userId'] ?? 0;

        if ($company_id == 0) {
            $response->message = "Company ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$company_name) {
            $response->message = "Company Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($company_type_id == 0) {
            $response->message = "Please, Select Company Type!";
            return sendResponse::getResponse($response);
        }
        // if ($company_status_id == 0) {
        //     $response->message = "Please, Select Company Status!";
        //     return sendResponse::getResponse($response);
        // }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $companyService = new CompanyService();
            $returnarry = $companyService->updateCompany( $company_id ,  $company_name,  $company_type_id,  $company_status_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }


    public function deOrActiveCompany()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['company_id', 'company_status_id', 'userId']);

        $company_id = $request['company_id'] ?? 0;
        $company_status_id = $request['company_status_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($company_id == 0) {
            $response->message = "Company ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($company_status_id == 0) {
            $response->message = "Please, Select Company Status!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $companyService = new CompanyService();
            $returnarry = $companyService->deOrActiveCompany( $company_id , $company_status_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }

}

?>
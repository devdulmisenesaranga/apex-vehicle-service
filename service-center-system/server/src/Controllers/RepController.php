<?php

namespace Controllers;

use Services\RepService;
use core\Request;
use Helpers\sendResponse;

class RepController
{

    public function getReps()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $repService = new RepService();
            $reps = $repService->searchRep();

            $response->status = $reps['status'];
            $response->message = $reps['message'];
            $response->rep_details = $reps['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }


    public function addRep()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $rep_index = $request['rep_index'] ?? null;
        $rep_name = $request['rep_name'] ?? null;
        $rep_email = $request['rep_email'] ?? '';
        $rep_mobile = $request['rep_mobile'] ?? '';
        $rep_company_id = $request['rep_company_id'] ?? 0;
        $rep_status_id = $request['rep_status_id'] ?? 1;
        $rep_desc = $request['rep_desc'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if (!$rep_index) {
            $response->message = "Rep Index is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$rep_name) {
            $response->message = "Rep Name is Missing!";
            return sendResponse::getResponse($response);
        }
        // if (!$rep_email) {
        //     $response->message = "Rep Email Address is Missing!";
        //     return sendResponse::getResponse($response);
        // }
        if (!$rep_mobile) {
            $response->message = "Rep Mobile Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($rep_company_id == 0) {
            $response->message = "Please, Select Rep Company!";
            return sendResponse::getResponse($response);
        }
        if ($rep_status_id == 0) {
            $response->message = "Please, Select Rep Status!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $repService = new RepService();
            $returnarry = $repService->addRep($rep_index, $rep_name, $rep_email, $rep_mobile, $rep_company_id, $rep_status_id, $rep_desc , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }



    public function updateRep()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $id = $_GET['id'] ?? 0;

        $rep_id = $id;
        $rep_index = $request['supNum'] ?? null;
        $rep_name = $request['supName'] ?? null;
        $rep_email = $request['rep_email'] ?? '';
        $rep_mobile = $request['supMobile'] ?? null;
        $rep_company_id = $request['supCompanyId'] ?? 0;
        $rep_status_id = $request['rep_status_id'] ?? 1;
        $rep_desc = $request['supDescription'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if ($rep_id == 0) {
            $response->message = "Rep ID Not Found!";
            return sendResponse::getResponse($response);
        }
        if (!$rep_index) {
            $response->message = $rep_id;
            return sendResponse::getResponse($response);
        }
        if (!$rep_name) {
            $response->message = "Rep Name is Missing!";
            return sendResponse::getResponse($response);
        }
        // if (!$rep_email) {
        //     $response->message = "Rep Email Address is Missing!";
        //     return sendResponse::getResponse($response);
        // }
        if (!$rep_mobile) {
            $response->message = "Rep Mobile Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($rep_company_id == 0) {
            $response->message = "Please, Select Rep Company!";
            return sendResponse::getResponse($response);
        }
        if ($rep_status_id == 0) {
            $response->message = "Please, Select Rep Status!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $repService = new RepService();
            $returnarry = $repService->updateRep($rep_id, $rep_index,  $rep_name,  $rep_email,  $rep_mobile,  $rep_company_id, $rep_status_id, $rep_desc , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }



    public function deOrActiveRep()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['rep_id', 'rep_index' , 'rep_status_id' , 'userId']);

        $rep_id = $request['rep_id'] ?? null;
        $rep_index = $request['rep_index'] ?? null;
        $rep_status_id = $request['rep_status_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($rep_id != 0) {
            $response->message = "Rep ID Not Found!";
            return sendResponse::getResponse($response);
        }
        if (!$rep_index) {
            $response->message = "Rep Index is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($rep_status_id == 0) {
            $response->message = "Please, Select Rep Status!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $repService = new RepService();
            $returnarry = $repService->deOrActiveRep($rep_id, $rep_index, $rep_status_id , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}

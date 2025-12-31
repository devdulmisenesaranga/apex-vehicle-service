<?php

namespace Controllers;

use Services\AuthonticationService;
use core\Request;
use Helpers\sendResponse;

class AuthonticationController
{

    public function signIn()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $username = $request['username'] ?? null;
        $password = $request['password'] ?? null;

        if (!$username) {
            $response->message = "Username is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$password) {
            $response->message = "Password is Missing!";
            return sendResponse::getResponse($response);
        }
        
        try {
            $authonticationService = new AuthonticationService();
            $returnarry = $authonticationService->searchAuthorization( $username , $password );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->user_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }


   

}

?>
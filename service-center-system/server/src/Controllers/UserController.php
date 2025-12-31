<?php

namespace Controllers;

use Services\UserService;
use core\Request;
use Helpers\sendResponse;

class UserController
{
    public function getUsers()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new UserService();
            $returnarry = $userService->searchUsers();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->user_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function getAdmins()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new UserService();
            $returnarry = $userService->searchAdmins();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->user_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function getUserforLogin()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $user_nic = $request['user_nic'] ?? '';
        $user_password = $request['user_password'] ?? '';

        if (!$user_nic) {
            $response->message = "User NIC is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$user_password) {
            $response->message = "User Password is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new UserService();
            $returnarry = $userService->searchUserforLogin($user_nic, $user_password);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->user_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function addUser()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $user_name = $request['userName'] ?? '';
        $user_type_id = $request['userRollId'] ?? 0;
        $user_nic = $request['userNic'] ?? '';
        $user_email = $request['userEmail'] ?? '';
        $user_password = $request['userPassword'] ?? '';
        $user_description = $request['userDescription'] ?? '';
        $admin_user_id = $request['admin_user_id'] ?? 0;          

        if ($user_type_id == 0) {
            $response->message = "User Type ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$user_nic) {
            $response->message = "User NIC is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$user_email) {
            $response->message = "User Email is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$user_password) {
            $response->message = "User Password is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($admin_user_id == 0) {
            $response->message = "Logged User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new UserService();
            $returnarry = $userService->addUser($user_name, $user_type_id, $user_nic, $user_email, $user_password, $user_description, $admin_user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateUser()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $user_name = $request['userName'] ?? '';
        $user_type_id = $request['userRollId'] ?? 0;
        $user_nic = $request['userNic'] ?? '';
        $user_email = $request['userEmail'] ?? '';
        $user_password = $request['userPassword'] ?? '';
        $user_description = $request['userDescription'] ?? '';
        $status_status_id = $request['userStatusId'] ?? 0;
        $user_id = $request['userId'] ?? 0;
        $admin_user_id = $request['admin_user_id'] ?? 0;         

        if ($user_type_id == 0) {
            $response->message = "User Type ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$user_nic) {
            $response->message = "User NIC is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$user_email) {
            $response->message = "User Email is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($status_status_id == 0) {
            $response->message = "Status ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($admin_user_id == 0) {
            $response->message = "Logged User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new UserService();
            $returnarry = $userService->updateUser($user_name, $user_type_id, $user_nic, $user_email, $user_password, $user_description, $status_status_id, $user_id, $admin_user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->user_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateUserPassword()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $user_old_password = $request['current_password'] ?? '';
        $user_new_password = $request['new_password'] ?? '';
        $user_id = $request['userId'] ?? 0;
        $admin_user_id = $request['admin_user_id'] ?? 0;           

        if (!$user_old_password) {
            $response->message = "User Old Password is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$user_new_password) {
            $response->message = "User New Password is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($admin_user_id == 0) {
            $response->message = "Logged User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new UserService();
            $returnarry = $userService->updateUserPassword($user_old_password, $user_new_password, $user_id, $admin_user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }



    public function deOrActiveUser()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['user_id', 'status_status_id' , 'admin_user_id']);

        $user_id = $request['user_id'] ?? 0;
        $status_status_id = $request['status_status_id'] ?? 0;
        $admin_user_id = $request['admin_user_id'] ?? 0;     

        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($status_status_id == 0) {
            $response->message = "Status ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($admin_user_id == 0) {
            $response->message = "Logged User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new UserService();
            $returnarry = $userService->deOrActiveUser($user_id, $status_status_id, $admin_user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}

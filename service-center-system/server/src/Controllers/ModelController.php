<?php

namespace Controllers;

use Services\ModelService;
use core\Request;
use Helpers\sendResponse;

class ModelController
{
    public function getModels()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $modelService = new ModelService();
            $returnarry = $modelService->searchModels();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->model_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function getModelswithStock()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $modelService = new ModelService();
            $returnarry = $modelService->searchModelswithStock();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->model_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function getModelsforVehicles()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $modelService = new ModelService();
            $returnarry = $modelService->searchModelsforVehicles();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->model_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    
    public function searchModelsforVehiclesbyID()
{
    $response = new \stdClass();
    $response->status = "error";

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        $response->message = "Invalid request method";
        return sendResponse::getResponse($response);
    }

    $company_id = Request::doGet('company_id') ?? 0;

    if ($company_id == 0) {
            $response->message = "Please, Select Brand!";
            return sendResponse::getResponse($response);
        }

    try {
        $modelService = new ModelService();
        $returnarry = $modelService->searchModelsforVehiclesbyID((int)$company_id);

        $response->status = $returnarry['status'];
        $response->message = $returnarry['message'];
        $response->model_details = $returnarry['data'];
    } catch (\Exception $e) {
        $response->message = $e->getMessage();
    }

    return sendResponse::getResponse($response);
}

    //need to add Upload image section
    public function addModel()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $model_name = $request['model_name'] ?? null;
        $company_company_id = $request['company_company_id'] ?? 0;
        $model_nb = $request['model_nb'] ?? '';
        $model_img = $request['model_img'] ?? '';
        $model_desc = $request['model_desc'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if (!$model_name) {
            $response->message = "Model Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($company_company_id == 0) {
            $response->message = "Please, Select Company!";
            return sendResponse::getResponse($response);
        }
        // if (!$model_nb) {
        //     $response->message = "Please, Select Company!";
        //     return sendResponse::getResponse($response);
        // }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $modelService = new ModelService();
            $returnarry = $modelService->addModel($model_name, $company_company_id, $model_nb, $model_img, $model_desc , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }


    //need to add Upload image section
    public function updateModel()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $id = $_GET['id'] ?? 0;

        $model_id = $id;
        $model_name = $request['model_name'] ?? null;
        $model_nb = $request['model_nb'] ?? "";
        $company_company_id = $request['company_company_id'] ?? 0;
        $model_img = $request['model_img'] ?? '';
        $model_desc = $request['model_desc'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if (!$model_name) {
            $response->message = "Model Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($company_company_id == 0) {
            $response->message = "Please, Select Company!";
            return sendResponse::getResponse($response);
        }
        if ($model_id == 0) {
            $response->message = "Model ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $modelService = new ModelService();
            $returnarry = $modelService->updateModel($model_name,  $company_company_id,  $model_img,  $model_desc, $model_id, $model_nb , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function deleteModel()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['model_id', 'userId' ]);

        $model_id = $request['model_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($model_id == 0) {
            $response->message = "Model ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $modelService = new ModelService();
            $returnarry = $modelService->deleteModel($model_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}

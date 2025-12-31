<?php

namespace Services;

use Models\Model as ModelsModel;

class ModelService
{
    public function searchModels(): array
    {
        return ModelsModel::searchModels();
    }

    public function searchModelswithStock(): array
    {
        return ModelsModel::searchModelswithStock();
    }

    public function searchModelsforVehicles(): array
    {
        return ModelsModel::searchModelsforVehicles();
    }

//ophex
    public function searchModelsforVehiclesbyID( int $company_id  ): array
    {
        return ModelsModel::searchModelsforVehiclesbyID( $company_id );
    }

    public function addModel( string $model_name, int $company_company_id, string $model_nb , string $model_img , string $model_desc , int $user_id ): array
    {

        $response = ModelsModel::modelExistsByDetails($model_name);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsModel::insertModel($model_name,  $company_company_id,  $model_nb, $model_img, $model_desc , $user_id);
    }

    public function updateModel(string $model_name, int $company_company_id, string $model_img, string $model_desc, int $model_id, string $model_nb , int $user_id): array
    {

        $response = ModelsModel::modelExistsByID($model_id);
        if ($response['status'] === "error") {
            return $response;
        }

        // $response = ModelsModel::modelExistsByDetails($model_name);

        // if ($response['status'] === "error") {
        //     return $response;
        // }

        return ModelsModel::updateModel($model_name, $company_company_id, $model_img, $model_desc, $model_id, $model_nb , $user_id);
    }

    public function deleteModel(int $model_id , int $user_id): array
    {

        $response = ModelsModel::modelExistsByID($model_id);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsModel::deleteModel($model_id , $user_id);
    }
}

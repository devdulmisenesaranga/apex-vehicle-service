<?php

namespace Services;

use Models\Vehicle as ModelsVehicle;

class VehicleService
{
    public function searchVehicles(): array
    {
        return ModelsVehicle::searchVehicles();
    }

    public function addVehicle( int $model_model_id, string $vehi_model_nb,int $vehi_year , int $status_status_id , int $customer_cus_id , string $vehi_image1 , string $vehi_desc , int $user_id ): array
    {

        $response = ModelsVehicle::vehicleExistsByDetails($vehi_model_nb);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsVehicle::insertVehicle($model_model_id, $vehi_model_nb, $vehi_year ,$status_status_id, $customer_cus_id, $vehi_image1 , $vehi_desc , $user_id );
    }

    public function updateVehicle( int $model_model_id, string $vehi_model_nb,int $vehi_year, int $status_status_id , int $customer_cus_id , string $vehi_image1 , string $vehi_desc , int $vehi_id , int $user_id ): array
    {

        $response = ModelsVehicle::vehicleExistsByID($vehi_id);
        if ($response['status'] === "error") {
            return $response;
        }

        // $response = ModelsVehicle::vehicleExistsByDetails($vehi_model_nb);

        // if ( $response['status'] === "error" ) {
        //     return $response;
        // }

        return ModelsVehicle::updateVehicle( $model_model_id, $vehi_model_nb, $vehi_year, $status_status_id, $customer_cus_id, $vehi_image1, $vehi_desc, $vehi_id, $user_id );
    }

    public function deleteVehicle(int $vehi_id , int $user_id ): array
    {

        $response = ModelsVehicle::vehicleExistsByID($vehi_id);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsVehicle::deleteVehicle($vehi_id , $user_id );
    }
}

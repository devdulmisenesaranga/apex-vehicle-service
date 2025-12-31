<?php

namespace Services;

use Models\ServiceType as ModelsServiceType;

class ServiceTypeService
{
    public function searchServiceTypes(): array
    {
        return ModelsServiceType::searchServiceTypes();
    }

    public function addServiceType(string $service_type_name, float $service_type_price, string $ser_type_description , int $user_id): array
    {

        $response = ModelsServiceType::serviceTypeExistsByName($service_type_name);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsServiceType::insertServiceType($service_type_name,  $service_type_price, $ser_type_description , $user_id );
    }

    public function updateServiceType(int $ser_type_id, string $service_type_name, float $service_type_price, string $ser_type_description , int $user_id): array
    {

        $response = ModelsServiceType::serviceTypeExistsByID($ser_type_id);
        if ($response['status'] === "error") {
            return $response;
        }

        // $response = ModelsServiceType::serviceTypeExistsByDetails($service_type_name, $service_type_price);

        // if ($response['status'] === "error") {
        //     return $response;
        // }

        return ModelsServiceType::updateServiceType($ser_type_id, $service_type_name, $service_type_price, $ser_type_description , $user_id );
    }

    public function deOrActiveServiceType(int $ser_type_id, int $status_status_id , int $user_id ): array
    {

        $response = ModelsServiceType::serviceTypeExistsByID($ser_type_id);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsServiceType::deOrActiveServiceType( $ser_type_id, $status_status_id , $user_id );
    }
}

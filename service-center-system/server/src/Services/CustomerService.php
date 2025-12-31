<?php

namespace Services;

use Models\Customer as ModelsCustomer;

class CustomerService
{
    public function searchCustomerswithVehicles(): array
    {
        return ModelsCustomer::searchCustomerswithVehicles();
    }

    public function searchCustomers(): array
    {
        return ModelsCustomer::searchCustomers();
    }

    public function addCustomer(String $cus_name, string $cus_email, string $cus_mobile, string $cus_note , int $user_id): array
    {

        $response = ModelsCustomer::customerExistsByDetails($cus_name, $cus_mobile, $cus_email,0);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsCustomer::insertCustomer($cus_name, $cus_email, $cus_mobile,  $cus_note , $user_id);
    }

    public function updateCustomer( int $cus_id, string $cus_name, string $cus_email, string $cus_mobile, string $cus_note, int $user_id ): array
    {

        $response = ModelsCustomer::customerExistsByID($cus_id);
        if ($response['status'] === "error") {
            return $response;
        }

        $response = ModelsCustomer::customerExistsByDetails($cus_name, $cus_mobile, $cus_email, $cus_id);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsCustomer::updateCustomer( $cus_id, $cus_name, $cus_email, $cus_mobile, $cus_note, $user_id );
    }

    public function deleteCustomer(int $cus_id): array
    {

        $response = ModelsCustomer::customerExistsByID($cus_id);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsCustomer::deleteCustomer($cus_id);
    }
}

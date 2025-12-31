<?php

namespace Services;

use Models\Employee as ModelsEmployee;

class EmployeeService
{

    public function searchEmployees(): array
    {
        return ModelsEmployee::searchEmployees();
    }

    public function addEmployee( string $emp_name, string $emp_nic, string $emp_email, string $emp_mobile , string $emp_address , string $emp_description , int $user_id ): array
    {

        $response = ModelsEmployee::employeeExistsByDetails( $emp_nic, $emp_email, $emp_mobile,0 );

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsEmployee::insertEmployee( $emp_name, $emp_nic, $emp_email, $emp_mobile , $emp_address , $emp_description , $user_id);
    }

    public function updateEmployee( string $emp_name, string $emp_nic, string $emp_email, string $emp_mobile, string $emp_address, string $emp_description, int $status_status_id, int $emp_id, int $user_id ): array
    {

        $response = ModelsEmployee::employeeExistsByID($emp_id);
        if ($response['status'] === "error") {
            return $response;
        }

        $response = ModelsEmployee::employeeExistsByDetails( $emp_nic, $emp_email, $emp_mobile,$emp_id );

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsEmployee::updateEmployee( $emp_name, $emp_nic, $emp_email, $emp_mobile, $emp_address, $emp_description, $status_status_id, $emp_id, $user_id );
    }

    public function deOrActiveEmployee( int $emp_id, int $status_status_id, int $user_id ): array
    {

        $response = ModelsEmployee::employeeExistsByID($emp_id);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsEmployee::deOrActiveEmployee( $emp_id, $status_status_id, $user_id );
    }
}

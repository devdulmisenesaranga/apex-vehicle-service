<?php

// company tpye with db section

namespace Models;

use Helpers\databaseConnection;

class CompanyType
{
    public static function searchCompanyTypes(): array
    {

        $quary = "SELECT * FROM `company_type` ; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Company Types Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificCompanyTypes(int $company_type_id): array
    {

        $quary = "SELECT * FROM `company_type` WHERE `company_type_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$company_type_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Company Types Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertCompanyType(string $companytype_name, int $user_id): array
    {

        $query = "INSERT INTO `company_type` (`company_type_name`) VALUES (?)";
        $resultSet = databaseConnection::executeQuery($query, [$companytype_name], 's');

        Audit::insertAudit($user_id, "ADD", "Company Type", $resultSet['last_insert_id'], "NULL", "Company Type Name: {$companytype_name}");

        return [
            'status' => 'success',
            'message' => 'Company Type Added Successfully!'
        ];
    }

    public static function updateCompanyType(int $company_type_id, string $company_type_name, int $user_id ): array
    {
        $oldDataResult = self::searchSpecificCompanyTypes($company_type_id);
        $oldData = $oldDataResult['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Company Type not found!'
            ];
        }

        $oldValues = ['company_type_name' => $oldData['company_type_name']];
        $newValues = ['company_type_name' => $company_type_name];

        $changedOld = [];
        $changedNew = [];

        foreach ($newValues as $key => $newValue) {
            $oldValue = $oldValues[$key];
            if ($oldValue != $newValue) {
                $changedOld[$key] = $oldValue;
                $changedNew[$key] = $newValue;
            }
        }

        if (empty($changedOld)) {
            return [
                'status' => 'no-change',
                'message' => 'No fields were changed.'
            ];
        }

        $query = "UPDATE `company_type` SET `company_type_name` = ? WHERE `company_type_id` = ?";
        databaseConnection::executeQuery($query, [$company_type_name, $company_type_id], 'si');

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "Company Type", $company_type_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Company Type Updated Successfully!'
        ];
    }

    public static function deleteCompanyType( int $company_type_id, int $user_id ): array
    {

        $oldDataResult = self::searchSpecificCompanyTypes($company_type_id);
        $oldData = $oldDataResult['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Company Type not found!'
            ];
        }

        $oldValue = "Name: {$oldData['company_type_name']}, Description: {$oldData['company_type_desc']}";

        $query = "DELETE FROM `company_type` WHERE `company_type_id` = ?;";
        databaseConnection::executeQuery($query, [$company_type_id], 'i');

        Audit::insertAudit( $user_id, "DELETE", "company_type", (string)$company_type_id, $oldValue, "Record deleted" );

        return [
            'status' => 'success',
            'message' => 'Company Type Deleted Successfully!'
        ];
    }

    public static function companyTypeExistsByDetails(string $company_type_name): array
    {

        $query = "SELECT * FROM `company_type` WHERE `company_type_name` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$company_type_name], 's');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['company_type_name'] === $company_type_name) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Company Type is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function companyTypeExistsByID(int $company_type_id): array
    {

        $query = "SELECT * FROM `company_type` WHERE `company_type_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$company_type_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'Company Type not found!'
        ];
    }
}

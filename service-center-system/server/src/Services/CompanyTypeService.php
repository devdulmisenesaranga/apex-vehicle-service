<?php

namespace Services;

use Models\CompanyType as ModelsCompanyType;

class CompanyTypeService
{
    public function searchCompanyTypes(): array
    {
        return ModelsCompanyType::searchCompanyTypes();
    }

    public function addCompanyType(string $company_type_name , int $user_id): array
    {

        $response = ModelsCompanyType::companyTypeExistsByDetails( $company_type_name);

        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsCompanyType::insertCompanyType($company_type_name , $user_id);

    }

    public function updateCompanyType( int $company_type_id, string $company_type_name, int $user_id ): array
    {

        $response = ModelsCompanyType::companyTypeExistsByID( $company_type_id );
        if ( $response['status'] === "error" ) {
            return $response;
        }

        $response = ModelsCompanyType::companyTypeExistsByDetails( $company_type_name);

        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsCompanyType::updateCompanyType( $company_type_id, $company_type_name, $user_id );

    }

    public function deleteCompanyType( int $company_type_id, int $user_id ): array
    {

        $response = ModelsCompanyType::companyTypeExistsByID($company_type_id);
        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsCompanyType::deleteCompanyType( $company_type_id, $user_id);

    }
    
}

?>
<?php

namespace Services;

use Models\Company as ModelsCompany;

class CompanyService
{
    public function searchCompanies(): array
    {
        return ModelsCompany::searchCompanies();
    }

    public function searchCompaniesforVehicles(): array
    {
        return ModelsCompany::searchCompaniesforVehicles();
    }

    public function searchCompaniesforParts(): array
    {
        return ModelsCompany::searchCompaniesforParts();
    }

    public function addCompany(string $company_name, int $company_type_id, int $company_status_id, int $user_id): array
    {

        $response = ModelsCompany::companyExistsByDetails( $company_name,$company_type_id);

        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsCompany::insertCompany(  $company_name,  $company_type_id,  $company_status_id, $user_id);

    }

    public function updateCompany( int $company_id, string $company_name, int $company_type_id, int $company_status_id, int $user_id ): array
    {

        $response = ModelsCompany::companyExistsByID( $company_id );
        if ( $response['status'] === "error" ) {
            return $response;
        }

        $response = ModelsCompany::companyExistsByDetails( $company_name,$company_type_id);

        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsCompany::updateCompany( $company_id, $company_name, $company_type_id, $company_status_id, $user_id );

    }

    public function deOrActiveCompany( int $company_id, int $company_status_id, int $user_id ): array
    {

        $response = ModelsCompany::companyExistsByID($company_id);
        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsCompany::deOrActiveCompany(  $company_id, $company_status_id, $user_id );

    }
    
}

?>
<?php

namespace Services;

use Models\Rep as ModelsRep;

class RepService
{
    public function searchRep(): array
    {
        return ModelsRep::searchReps();
    }

    public function addRep(string $rep_index, string $rep_name, string $rep_email, string $rep_mobile, int $rep_company_id, int $rep_status_id, string $rep_desc , int $user_id ): array
    {

        $response = ModelsRep::repExistsByDetails($rep_index, $rep_mobile);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsRep::insertRep($rep_index, $rep_name, $rep_email, $rep_mobile, $rep_company_id, $rep_status_id, $rep_desc , $user_id );
    }

    public function updateRep(int $rep_id, string $rep_index, string $rep_name, string $rep_email, string $rep_mobile, int $rep_company_id, int $rep_status_id, string $rep_desc , int $user_id ): array
    {

        $response = ModelsRep::repExistsByID($rep_id,  $rep_index);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsRep::updateRep($rep_id, $rep_index, $rep_name, $rep_email, $rep_mobile, $rep_company_id, $rep_status_id, $rep_desc , $user_id);
    }

    public function deOrActiveRep(int $rep_id, string $rep_index, int $rep_status_id , int $user_id ): array
    {

        $response = ModelsRep::repExistsByID($rep_id,  $rep_index);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsRep::deOrActiveRep($rep_id, $rep_index, $rep_status_id , $user_id);
    }
}

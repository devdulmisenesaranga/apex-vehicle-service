<?php

namespace Services;

use Models\GRN as ModelsGRN;

class GRNService
{
    public function searchGRNs(): array
    {
        return ModelsGRN::searchGRNs();
    }

    public function addGRN(string $grn_nb, string $grn_added_date_manual ,float $grn_discount , int $sales_rep_id, int $payment_methods_pm_id, string $grn_disc, array $products , int $user_id ): array
    {

        $response = ModelsGRN::GRNExistsByDetails( $grn_nb);

        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsGRN::insertGRN( $grn_nb, $grn_added_date_manual, $grn_discount , $sales_rep_id, $payment_methods_pm_id, $grn_disc, $products , $user_id );

    }

    public function updateGRN(string $grn_added_date_manual , float $grn_discount , int $sales_rep_id, int $payment_methods_pm_id, string $grn_disc, array $products , int $grn_id , int $user_id): array
    {

        // if ( $response['status'] === "error" ) {
        //     return $response;
        // }

        return ModelsGRN::updateGRN( $grn_added_date_manual , $grn_discount,$sales_rep_id, $payment_methods_pm_id, $grn_disc, $products , $grn_id , $user_id);

    }

}

?>
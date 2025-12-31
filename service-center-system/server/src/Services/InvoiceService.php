<?php

namespace Services;

use Models\Invoice as ModelsInvoice;

class InvoiceService
{
    public function searchInvoices(): array
    {
        return ModelsInvoice::searchInvoices();
    }

    public function addInvoice( string $inv_number, int $customer_cus_id, int $vehicle_vehi_id, float $inv_to_be_paid,float $inv_total_paid, string $inv_date, string $inv_desc, float $inv_serviced_km, float $inv_serviced_next_km, string $inv_serviced_next_date, int $inv_service_discount, int $payment_methods_pm_id, int $employee_emp_id , array $inv_service_types, array $inv_items , int $user_id ): array
    {

        $response = ModelsInvoice::InvoiceExistsByDetails( $inv_number);

        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsInvoice::insertInvoice( $inv_number, $customer_cus_id, $vehicle_vehi_id, $inv_to_be_paid, $inv_total_paid, $inv_date, $inv_desc, $inv_serviced_km, $inv_serviced_next_km, $inv_serviced_next_date, $inv_service_discount, $payment_methods_pm_id, $employee_emp_id , $inv_service_types, $inv_items , $user_id);

    }

    public function cancelInvoice(int $inv_id, int $user_id): array
    {

        $response = ModelsInvoice::InvoiceExistsByID( $inv_id );
        if ( $response['status'] === "error" ) {
            return $response;
        }

        return ModelsInvoice::cancelInvoice( $inv_id, $user_id);

    }

}

?>
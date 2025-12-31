<?php

namespace Controllers;

use Services\AuditService;
use Helpers\sendResponse;

class AuditController
{
    public function getAudits()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $auditService = new AuditService();
            $returnarry = $auditService->searchAudits();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->audit_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}

?>
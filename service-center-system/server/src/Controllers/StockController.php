<?php

namespace Controllers;

use Services\StockService;
use core\Request;
use Helpers\sendResponse;

class StockController
{

    public function getStocks()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $stockService = new StockService();
            $returnarry = $stockService->searchStocks();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->stock_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
        
    }

    public function getStocksforLowStock()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $stockService = new StockService();
            $returnarry = $stockService->searchStocksforLowStock();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->stock_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
        
    }

}

?>
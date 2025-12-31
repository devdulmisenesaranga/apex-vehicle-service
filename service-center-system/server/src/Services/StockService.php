<?php

namespace Services;

use Models\Stock as ModelsStock;

class StockService
{
    public function searchStocks(): array
    {
        return ModelsStock::searchStocks();
    }

    
    public function searchStocksforLowStock(): array
    {
        return ModelsStock::searchStocksforLowStock();
    }
 
}

?>
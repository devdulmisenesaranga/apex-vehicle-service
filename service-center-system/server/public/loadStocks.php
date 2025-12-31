<?php

// load stocks details process

require_once '../src/Controllers/StockController.php';
require_once '../src/core/autoload.php';

use Controllers\StockController;

header('Content-Type: application/json');

$controller = new StockController();
echo $controller->getStocks();

?>
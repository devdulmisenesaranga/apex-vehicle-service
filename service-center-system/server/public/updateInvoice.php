<?php

// update invoice details process

require_once '../src/Controllers/InvoiceController.php';
require_once '../src/core/autoload.php';

use Controllers\InvoiceController;

header('Content-Type: application/json');

$controller = new InvoiceController();
echo $controller->cancelInvoice();

?>
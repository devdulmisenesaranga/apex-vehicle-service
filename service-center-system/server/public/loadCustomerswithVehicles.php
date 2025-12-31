<?php

// load customer details process

require_once '../src/Controllers/CustomerController.php';
require_once '../src/core/autoload.php';

use Controllers\CustomerController;

header('Content-Type: application/json');

$controller = new CustomerController();
echo $controller->getCustomerswithVehicles();

?>
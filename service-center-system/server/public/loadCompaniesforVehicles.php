<?php

// load company vehicle details process

require_once '../src/Controllers/CompanyController.php';
require_once '../src/core/autoload.php';

use Controllers\CompanyController;

header('Content-Type: application/json');

$controller = new CompanyController();
echo $controller->getCompaniesforVehicles();

?>
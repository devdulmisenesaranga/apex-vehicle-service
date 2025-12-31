<?php

// load company types details process

require_once '../src/Controllers/CompanyTypeController.php';
require_once '../src/core/autoload.php';

use Controllers\CompanyTypeController;

header('Content-Type: application/json');

$controller = new CompanyTypeController();
echo $controller->getCompanyTypes();

?>
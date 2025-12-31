<?php

require_once '../src/Controllers/EmployeeController.php';
require_once '../src/core/autoload.php';

use Controllers\EmployeeController;

header('Content-Type: application/json');

$controller = new EmployeeController();
echo $controller->deOrActiveEmployee();

?>
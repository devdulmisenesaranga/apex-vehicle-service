<?php

// add service type details process

require_once '../src/Controllers/ServiceTypeController.php';
require_once '../src/core/autoload.php';


use Controllers\ServiceTypeController;

header('Content-Type: application/json');

$controller = new ServiceTypeController();
echo $controller->addServiceType();

?>
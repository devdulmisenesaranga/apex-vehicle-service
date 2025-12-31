<?php

// load models for vehicle details process

require_once '../src/Controllers/ModelController.php';
require_once '../src/core/autoload.php';

use Controllers\ModelController;

header('Content-Type: application/json');

$controller = new ModelController();
echo $controller->searchModelsforVehiclesbyID();

?>
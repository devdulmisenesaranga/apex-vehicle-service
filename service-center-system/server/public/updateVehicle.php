<?php

// update vehiccle details process

require_once '../src/Controllers/VehicleController.php';
require_once '../src/core/autoload.php';

use Controllers\VehicleController;

header('Content-Type: application/json');

$controller = new VehicleController();
echo $controller->updateVehicle();

?>
<?php

// update grn details process

require_once '../src/Controllers/GRNController.php';
require_once '../src/core/autoload.php';

use Controllers\GRNController;

header('Content-Type: application/json');

$controller = new GRNController();
echo $controller->updateGRN();

?>
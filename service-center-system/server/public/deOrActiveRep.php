<?php

// Active or Deactive rep details process

require_once '../src/Controllers/RepController.php';
require_once '../src/core/autoload.php';

use Controllers\RepController;

header('Content-Type: application/json');

$controller = new RepController();
echo $controller->deOrActiveRep();

?>
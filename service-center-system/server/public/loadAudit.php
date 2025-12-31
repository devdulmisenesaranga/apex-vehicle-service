<?php

require_once '../src/Controllers/AuditController.php';
require_once '../src/core/autoload.php';

use Controllers\AuditController;

header('Content-Type: application/json');

$controller = new AuditController();
echo $controller->getAudits()

?>
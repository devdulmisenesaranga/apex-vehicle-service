<?php
require_once 'sendResponse.php';

function checkSession() {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    
    if (!isset($_SESSION['user_id'])) {
        $phpResponseObject = new stdClass();
        $phpResponseObject->status = "error";
        $phpResponseObject->message = "Session expired or not logged in";
        Response::getResponse($phpResponseObject);
        exit();
    }
    
    return true;
}
?>
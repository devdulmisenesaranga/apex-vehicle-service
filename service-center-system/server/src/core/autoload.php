<?php

namespace src\core;

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Authorization, Content-Type');


require_once '../src/Helpers/common_function.php';

spl_autoload_register(function ($class) {
    $class = ltrim($class, '\\');
    $base_dir = __DIR__ . '/../';
    $file = $base_dir . str_replace('\\', '/', $class) . '.php';

    if (file_exists($file)) {
        require_once $file;
    } else {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => "Autoload failed: $file not found for class $class"
        ]);
        exit;
    }
});

?>
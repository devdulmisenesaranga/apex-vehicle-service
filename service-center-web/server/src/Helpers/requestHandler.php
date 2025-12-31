<?php

class RequestHandler
{
    protected $requestData;
    private $additionalData; // Additional parameters

    public function __construct(array $additionalData = [])
    {
        // Check if the request contains JSON data
        $json = file_get_contents('php://input');
        $this->requestData = json_decode($json, true) ?: [];
        $this->additionalData = $additionalData;
    }

    // Method to sanitize input data
    private function sanitize($data)
    {
        return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
    }

    // Method to send JSON response
    protected function sendResponse(bool $success, string $message)
    {
        echo json_encode(['success' => $success, 'message' => $message]);
        exit; // Stop further execution
    }

    // Method to validate and process parameters
    private function validateAndProcessParams(array $params)
    {
        foreach ($params as $key => $value) {
            // Sanitize input data
            $sanitizedValue = $this->sanitize($value);

            // Perform further validation if needed
            if (empty($sanitizedValue)) {
                $this->sendResponse(false, "Parameter '$key' is missing or invalid.");
            }

            // Process the data (optional)
        }
    }

    // Method to handle POST requests
    protected function handlePostRequest()
    {
        // Validate and process request data
        $this->validateAndProcessParams($this->requestData);

        // Validate and process additional parameters
        $this->validateAndProcessParams($this->additionalData);

        // Send a success response
        $this->sendResponse(true, 'Data received and processed successfully.');
    }

    // Method to handle GET requests
    private function handleGetRequest()
    {
        // Validate and process GET parameters
        $this->validateAndProcessParams($_GET);

        // Validate and process additional parameters
        $this->validateAndProcessParams($this->additionalData);

        // Send a success response
        $this->sendResponse(true, 'Data retrieved and processed successfully.');
    }

    // Method to handle unsupported request methods
    private function handleUnsupportedMethod()
    {
        $this->sendResponse(false, 'Unsupported request method.');
    }

    // Method to handle requests
    public function handleRequest()
    {
        // Determine the request method and call the appropriate method
        switch ($_SERVER['REQUEST_METHOD']) {
            case 'POST':
                $this->handlePostRequest();
                break;
            case 'GET':
                $this->handleGetRequest();
                break;
            default:
                $this->handleUnsupportedMethod();
                break;
        }
    }
}
?>

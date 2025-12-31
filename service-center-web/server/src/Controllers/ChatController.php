<?php

namespace Controllers;

use Services\ChatService;
use core\Request;
use Helpers\sendResponse;
use Helpers\GeminiHelper;

class ChatController
{
    public function addMessage()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $customer_id = $request['customer_id'] ?? '';
        if (!$customer_id) {
            $response->message = "Customer ID is missing!";
            return sendResponse::getResponse($response);
        }

        $sender = $request['sender'] ?? '';
        $message = $request['message'] ?? '';

        // if (!$customer_id) {
        //     $response->message = "Customer ID is missing!";
        //     return sendResponse::getResponse($response);
        // }

        if (!$sender) {
            $response->message = "Sender is missing!";
            return sendResponse::getResponse($response);
        }

        if (!$message) {
            $response->message = "Message is empty!";
            return sendResponse::getResponse($response);
        }

        // try {
        //     $chatService = new ChatService();
        //     $returnArray = $chatService->addMessage($customer_id, $sender, $message);

        //     $response->status = $returnArray['status'];
        //     $response->message = $returnArray['message'];
        // } catch (\Exception $e) {
        //     $response->message = $e->getMessage();
        // }

        try {
            $chatService = new ChatService();
            // Save user message
            $returnArray = $chatService->addMessage($customer_id, $sender, $message);

            // Call Gemini API to get bot reply
            $botReply = GeminiHelper::getReply($message);

            // Save bot reply
            $chatService->addMessage($customer_id, 'bot', $botReply);

            // Return both in response
            $response->status = $returnArray['status'];
            $response->message = $returnArray['message'];
            $response->reply = $botReply;

        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function getMessages()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $customer_id = $_GET['customer_id'] ?? '';
        if (!$customer_id) {
            $response->message = "Customer ID is missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $chatService = new ChatService();
            $messages = $chatService->getMessages($customer_id);

            $response->status = "success";
            $response->messages = $messages;
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}

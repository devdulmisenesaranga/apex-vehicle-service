<?php
namespace Controllers;

use Models\Chat;
use core\Request;
use Helpers\sendResponse;

class ChatBotController
{
    public function sendMessage()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method!";
            echo json_encode($response);
            return;
        }

        $request = Request::doInput();
        $customer_id = $request['customer_id'] ?? '';
        $userMessage = $request['message'] ?? '';

        if ($customer_id === '') {
            $response->message = "Customer ID is missing!";
            echo json_encode($response);
            return;
        }
        if ($userMessage === '') {
            $response->message = "Message is missing!";
            echo json_encode($response);
            return;
        }

        try {
            // Save user message to DB
            Chat::insertChatMessage($customer_id, 'user', $userMessage);

            // Call Gemini API
            $apiKey = 'YOUR_GEMINI_API_KEY'; // use env variable in production
            $apiUrl = 'https://api.gemini.com/v1/chat/completions';
            $data = [
                'model' => 'gemini-1.5',
                'messages' => [
                    ['role' => 'user', 'content' => $userMessage]
                ]
            ];

            $ch = curl_init($apiUrl);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'Authorization: Bearer ' . $apiKey
            ]);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));

            $apiResponse = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode === 200) {
                $result = json_decode($apiResponse, true);
                $botReply = $result['choices'][0]['message']['content'] ?? "Sorry, I didn't understand that.";

                // Save bot reply to DB
                Chat::insertChatMessage($customer_id, 'bot', $botReply);

                $response->status = "success";
                $response->reply = $botReply;
            } else {
                $response->reply = "Something went wrong with the API!";
            }
        } catch (\Exception $e) {
            $response->reply = $e->getMessage();
        }

        echo json_encode($response);
    }
}

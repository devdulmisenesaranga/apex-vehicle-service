<?php

use PHPUnit\Framework\TestCase;
use Models\User;
use Helpers\databaseConnection;

class UserTest extends TestCase
{
    protected function setUp(): void
    {
        // Mock databaseConnection for all tests
        $this->dbMock = $this->getMockBuilder(databaseConnection::class)
                             ->disableOriginalConstructor()
                             ->onlyMethods(['executeQuery'])
                             ->getMock();
    }

    public function testSearchUsersReturnsArray()
    {
        $mockResult = [
            'status' => 'success',
            'message' => 'Users Loaded Successfully!',
            'data' => [
                ['user_id' => 1, 'user_name' => 'Alex']
            ]
        ];

        // Mock executeQuery to return a fake result
        $this->dbMock->method('executeQuery')->willReturn(new class {
            public function fetch_assoc() {
                static $data = [['user_id' => 1, 'user_name' => 'Alex']];
                return array_shift($data);
            }
        });

        $result = User::searchUsers();
        $this->assertIsArray($result);
        $this->assertEquals('success', $result['status']);
    }

    public function testSearchSpecificUsersReturnsCorrectUser()
    {
        $userId = 1;

        $this->dbMock->method('executeQuery')->willReturn(new class($userId) {
            private $called = false;
            private $userId;
            public function __construct($userId) { $this->userId = $userId; }
            public function fetch_assoc() {
                if ($this->called) return null;
                $this->called = true;
                return ['user_id' => $this->userId, 'user_name' => 'Alex'];
            }
        });

        $result = User::searchSpecificUsers($userId);
        $this->assertEquals('success', $result['status']);
        $this->assertEquals(1, $result['data'][0]['user_id']);
    }
}

<?php

use PHPUnit\Framework\TestCase;
use Models\Vehicle;
use Helpers\databaseConnection;

class VehicleTest extends TestCase
{
    protected function setUp(): void
    {
        // Mock databaseConnection for all tests
        $this->dbMock = $this->getMockBuilder(databaseConnection::class)
                             ->disableOriginalConstructor()
                             ->onlyMethods(['executeQuery'])
                             ->getMock();
    }

    public function testSearchVehiclesReturnsArray()
    {
        $this->dbMock->method('executeQuery')->willReturn(new class {
            private $data = [
                ['vehi_id' => 1, 'vehi_plate_nb' => 'ABC123']
            ];
            public function fetch_assoc() {
                return array_shift($this->data);
            }
        });

        $result = Vehicle::searchVehicles();
        $this->assertIsArray($result);
        $this->assertEquals('success', $result['status']);
        $this->assertEquals('Vehicles Loaded Successfully!', $result['message']);
    }

    public function testSearchSpecificVehiclesReturnsCorrectVehicle()
    {
        $vehiId = 1;

        $this->dbMock->method('executeQuery')->willReturn(new class($vehiId) {
            private $called = false;
            private $vehiId;
            public function __construct($vehiId) { $this->vehiId = $vehiId; }
            public function fetch_assoc() {
                if ($this->called) return null;
                $this->called = true;
                return ['vehi_id' => $this->vehiId, 'vehi_plate_nb' => 'ABC123'];
            }
        });

        $result = Vehicle::searchSpecificVehicles($vehiId);
        $this->assertEquals('success', $result['status']);
        $this->assertEquals(1, $result['data'][0]['vehi_id']);
    }

    public function testVehicleExistsByDetailsReturnsErrorIfExists()
    {
        $this->dbMock->method('executeQuery')->willReturn(new class {
            private $called = false;
            public $num_rows = 1;
            public function fetch_assoc() {
                if ($this->called) return null;
                $this->called = true;
                return ['vehi_plate_nb' => 'ABC123'];
            }
        });



        $result = Vehicle::vehicleExistsByDetails('ABC123');
        $this->assertEquals('error', $result['status']);
        $this->assertEquals('Vehicle Number already Used!', $result['message']);
    }

    public function testVehicleExistsByIDReturnsSuccessIfExists()
    {
        $this->dbMock->method('executeQuery')->willReturn(new class {
            public $num_rows = 1;
        });

        $result = Vehicle::vehicleExistsByID(1);
        $this->assertEquals('success', $result['status']);
    }
}

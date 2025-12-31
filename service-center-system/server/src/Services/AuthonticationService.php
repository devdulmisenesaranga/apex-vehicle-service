<?php

namespace Services;

use Models\Authontication;

class AuthonticationService
{
    
    public function searchAuthorization(string $username, string $password): array
    {

        return Authontication::searchAuthorization($username, $password);

    }

}

?>
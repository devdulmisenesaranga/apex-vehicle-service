<?php

namespace Services;

use Models\Audit as ModelsAudit;

class  AuditService
{

    public function searchAudits(): array
    {
        return ModelsAudit::searchAudits();
    }

}

?>
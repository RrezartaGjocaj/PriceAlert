<?php
require __DIR__ . '/api.php';

$d = hyrja();
pergjigju($shporta->llogarit($d['artikujt'] ?? []));

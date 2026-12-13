<?php

ini_set('display_errors', '0');
error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');

register_shutdown_function(function () {
    $e = error_get_last();
    if ($e && in_array($e['type'], [E_ERROR, E_PARSE, E_COMPILE_ERROR, E_CORE_ERROR], true)) {
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['gabim' => 'Gabim në PHP: ' . $e['message'] . ' (' . basename($e['file']) . ':' . $e['line'] . ')'],
            JSON_UNESCAPED_UNICODE);
    }
});

if (PHP_VERSION_ID < 70400) {
    echo json_encode(['gabim' => 'Duhet PHP 7.4 ose më i ri. Versioni yt: ' . PHP_VERSION], JSON_UNESCAPED_UNICODE);
    exit;
}

session_start();

require_once __DIR__ . '/../Business.layer/krahasimiService.php';
require_once __DIR__ . '/../Business.layer/shportaService.php';
require_once __DIR__ . '/../Business.layer/njoftimetService.php';
require_once __DIR__ . '/../Business.layer/authService.php';

function pergjigju(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function gabim(string $mesazhi, int $status = 400): void
{
    pergjigju(['gabim' => $mesazhi], $status);
}

/** Të dhënat e dërguara me POST si JSON. */
function hyrja(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : $_POST;
}

function perdoruesi(): ?array
{
    return $_SESSION['user'] ?? null;
}

function kerkoKycjen(): array
{
    $u = perdoruesi();
    if (!$u) {
        gabim('Duhet të kyçesh për të vazhduar.', 401);
    }
    return $u;
}

set_exception_handler(function (Throwable $e) {
    if ($e instanceof InvalidArgumentException) {
        gabim($e->getMessage());
    }
    if ($e instanceof PDOException) {
        $m = $e->getMessage();
        if (stripos($m, 'Unknown database') !== false || stripos($m, "doesn't exist") !== false || stripos($m, 'no such table') !== false) {
            gabim('Databaza ose tabelat mungojnë. Te phpMyAdmin importo Database.layer/pricealert.sql.', 500);
        }
        if (stripos($m, 'Access denied') !== false) {
            gabim('MySQL nuk e pranoi përdoruesin/fjalëkalimin. Kontrollo Data.layer/config.php.', 500);
        }
        if (stripos($m, 'could not find driver') !== false) {
            gabim('PHP nuk ka drajverin pdo_mysql. Aktivizo extension=pdo_mysql te php.ini.', 500);
        }
        gabim('Nuk u lidh me MySQL. A është ndezur MySQL në XAMPP? (' . $m . ')', 500);
    }
    gabim('Gabim në server: ' . $e->getMessage(), 500);
});

$krahasimi = new KrahasimiService();
$shporta   = new ShportaService($krahasimi);
$njoftimet = new NjoftimetService($krahasimi);
$auth      = new AuthService();
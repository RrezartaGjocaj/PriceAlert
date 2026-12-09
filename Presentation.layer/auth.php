<?php
require __DIR__ . '/api.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $d = hyrja();
    switch ($d['veprimi'] ?? '') {
        case 'kycu':
            $u = $auth->kycu($d['email'] ?? '', $d['tel'] ?? '');
            if (!$u) {
                gabim('Emaili ose numri i telefonit nuk përputhen.', 401);
            }
            break;
        case 'regjistrohu':
            $u = $auth->regjistro($d['emri'] ?? '', $d['mbiemri'] ?? '', $d['email'] ?? '', $d['tel'] ?? '');
            break;
        case 'dil':
            $_SESSION = [];
            session_destroy();
            pergjigju(['perdoruesi' => null]);
        default:
            gabim('Veprim i panjohur.');
    }
    session_regenerate_id(true);
    $_SESSION['user'] = $u;
}

pergjigju(['perdoruesi' => perdoruesi()]);
<?php
require __DIR__ . '/api.php';

$u = kerkoKycjen();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $d = hyrja();
    $veprimi = $d['veprimi'] ?? '';
    if ($veprimi === 'krijo') {
        $njoftimet->krijo($u['id'], (int)($d['produkti'] ?? 0), (float)($d['cmimi'] ?? 0));
    } elseif ($veprimi === 'anulo') {
        $njoftimet->anulo((int)($d['id'] ?? 0), $u['id']);
    } else {
        gabim('Veprim i panjohur.');
    }
}

pergjigju(['alertet' => $njoftimet->alertet($u['id']), 'njoftimet' => $njoftimet->njoftimet($u['id'])]);
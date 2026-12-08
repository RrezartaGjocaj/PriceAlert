<?php

require __DIR__ . '/api.php';

$veprimi = $_GET['veprimi'] ?? 'produktet';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $veprimi === 'perditeso') {
    kerkoKycjen();
    $d = hyrja();
    $krahasimi->perditesoCmimin((int)($d['produkti'] ?? 0), (int)($d['marketi'] ?? 0), (float)($d['cmimi'] ?? 0));
    pergjigju(['ok' => true, 'cmimet' => $krahasimi->krahasoCmimet((int)$d['produkti'])]);
}

switch ($veprimi) {
    case 'produktet':
        $kategoria = !empty($_GET['kategoria']) ? (int)$_GET['kategoria'] : null;
        pergjigju([
            'produktet'  => $krahasimi->kerko($_GET['q'] ?? '', $kategoria),
            'kategorite' => $krahasimi->kategorite(),
            'meTeShiturat' => $krahasimi->meTeShiturat(4),
        ]);
    case 'produkti':
        $produkti = $krahasimi->merrProduktin((int)($_GET['id'] ?? 0));
        if (!$produkti) {
            gabim('Produkti nuk u gjet.', 404);
        }
        pergjigju([
            'produkti' => $produkti,
            'cmimet'   => $krahasimi->krahasoCmimet($produkti['id']),
            'marketet' => $krahasimi->marketet(),
        ]);
    case 'ofertat':
        $marketi = !empty($_GET['marketi']) ? (int)$_GET['marketi'] : null;
        pergjigju(['ofertat' => $krahasimi->ofertat($marketi), 'marketet' => $krahasimi->marketet()]);
    default:
        gabim('Veprim i panjohur.', 404);
}
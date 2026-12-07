<?php
require_once __DIR__ . '/../../Business.layer/shporta/ShportaService.php';

$service = new ShportaService();

$cmimet = [
    'Qumësht 1L'    => ['Viva' => 1.20, 'Albi' => 1.05, 'Spar' => 1.15],
    'Bukë'          => ['Viva' => 0.45, 'Albi' => 0.50, 'Spar' => 0.40],
    'Vezë 10 copë'  => ['Viva' => 2.10, 'Albi' => 2.30, 'Spar' => 1.95],
];

// Merr sasitë nga forma
$sasite = $_POST['sasia'] ?? [];
$artikujt = [];
foreach ($sasite as $produkti => $sasia) {
    $sasia = (int) $sasia;
    if ($sasia > 0 && isset($cmimet[$produkti])) {
        $artikujt[] = [
            'produkti' => $produkti,
            'sasia'    => $sasia,
            'cmimet'   => $cmimet[$produkti],
        ];
    }
}

$totalet = $service->totaletSipasMarketit($artikujt);
$meILiri = $service->marketiMeILire($artikujt);
?>
<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="UTF-8">
  <title>Rezultati i shportës</title>
  <link rel="stylesheet" href="../style.css">
</head>
<body>
  <h1>Rezultati</h1>

  <?php if (empty($artikujt)): ?>
    <p>Nuk zgjodhe asnjë produkt.</p>
  <?php else: ?>
    <h2>Lista jote</h2>
    <ul>
      <?php foreach ($artikujt as $a): ?>
        <li><?= htmlspecialchars($a['produkti']) ?> × <?= $a['sasia'] ?></li>
      <?php endforeach; ?>
    </ul>

    <h2>Totali sipas marketit</h2>
    <ul>
      <?php foreach ($totalet as $marketi => $totali): ?>
        <li><?= htmlspecialchars($marketi) ?>: <?= number_format($totali, 2) ?> €</li>
      <?php endforeach; ?>
    </ul>

    <p>Më lirë blen te: <strong><?= htmlspecialchars($meILiri) ?></strong></p>
  <?php endif; ?>

  <a href="shporta.html">← Kthehu te lista</a>
</body>
</html>

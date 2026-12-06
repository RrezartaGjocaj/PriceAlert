<?php
require_once __DIR__ . '/../../Business.layer/krahasimi/KrahasimiService.php';

$service = new KrahasimiService();

$cmimet = [
    ['marketi' => 'Viva',  'cmimi' => 1.20],
    ['marketi' => 'Albi',  'cmimi' => 1.05],
    ['marketi' => 'Spar',  'cmimi' => 1.15],
];

$renditura = $service->renditSipasCmimit($cmimet);
$meILiri   = $service->gjejMeTeLirin($cmimet);
?>
<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="UTF-8">
  <title>Krahasimi i çmimeve</title>
  <link rel="stylesheet" href="../style.css">
</head>
<body>
  <h1>Krahaso çmimet: Qumësht 1L</h1>
  <table>
    <tr><th>Marketi</th><th>Çmimi</th></tr>
    <?php foreach ($renditura as $c): ?>
      <tr>
        <td><?= htmlspecialchars($c['marketi']) ?></td>
        <td><?= number_format($c['cmimi'], 2) ?> €</td>
      </tr>
    <?php endforeach; ?>
  </table>
  <p>Më i liri: <strong><?= htmlspecialchars($meILiri['marketi']) ?></strong></p>
</body>
</html>
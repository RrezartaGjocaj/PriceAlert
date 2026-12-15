<?php
require_once __DIR__ . '/BaseRepository.php';

class OfferRepository extends BaseRepository
{
    public function getActive(?int $marketId = null): array
    {
        $sql = 'SELECT o.*, p.emri AS produkti, m.emri AS marketi
                FROM Oferta o
                JOIN Produkti p ON p.produkti_Id = o.produkti_Id
                JOIN Marketi m ON m.marketi_Id = o.marketi_Id
                WHERE o.dataEFillimit <= ?';
        $params = [date('Y-m-d H:i:s')];
        if ($marketId) {
            $sql .= ' AND o.marketi_Id = ?';
            $params[] = $marketId;
        }
        return $this->query($sql . ' ORDER BY o.dataEFillimit DESC', $params)->fetchAll();
    }

    public function getActiveForProduct(int $productId): array
    {
        return $this->query('SELECT * FROM Oferta WHERE produkti_Id = ? AND dataEFillimit <= ? ORDER BY dataEFillimit DESC',
            [$productId, date('Y-m-d H:i:s')])->fetchAll();
    }
}
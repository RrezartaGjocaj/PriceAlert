<?php
require_once __DIR__ . '/BaseRepository.php';


class ProductRepository extends BaseRepository
{
    private const SELECT = 'SELECT p.*, k.emri AS kategoria, n.simboli AS njesia
                            FROM Produkti p
                            JOIN Kategoria k ON k.kategoria_Id = p.kategoria_Id
                            JOIN NjesiaMatese n ON n.njesiaM_Id = p.njesiaM_Id';


    private const QYTETI = '(SELECT q.emri FROM Qyteti q WHERE q.marketi_Id = m.marketi_Id ORDER BY q.qyteti_Id LIMIT 1)';

    public function search(string $text, ?int $categoryId): array
    {
        $sql = self::SELECT . ' WHERE p.emri LIKE ?';
        $params = ['%' . $text . '%'];
        if ($categoryId) {
            $sql .= ' AND p.kategoria_Id = ?';
            $params[] = $categoryId;
        }
        return $this->query($sql . ' ORDER BY p.emri', $params)->fetchAll();
    }

    public function findById(int $id): ?array
    {
        return $this->query(self::SELECT . ' WHERE p.produkti_Id = ?', [$id])->fetch() ?: null;
    }

    public function getCategories(): array
    {
        return $this->query('SELECT * FROM Kategoria ORDER BY emri')->fetchAll();
    }

    public function getMarkets(): array
    {
        return $this->query('SELECT m.*, ' . self::QYTETI . ' AS qyteti FROM Marketi m ORDER BY m.emri')->fetchAll();
    }

  
    public function getLatestPrices(int $productId): array
    {
        return $this->query(
            'SELECT c.*, m.emri AS marketi, m.lokacioni, ' . self::QYTETI . ' AS qyteti
             FROM Cmimi c
             JOIN Marketi m ON m.marketi_Id = c.marketi_Id
             WHERE c.cmimi_Id IN (SELECT MAX(cmimi_Id) FROM Cmimi WHERE produkti_Id = ? GROUP BY marketi_Id)',
            [$productId]
        )->fetchAll();
    }

    public function addPrice(int $productId, int $marketId, float $price): void
    {
        $this->query('INSERT INTO Cmimi (vleraECmimit, dataEPerditesimit, marketi_Id, produkti_Id) VALUES (?, ?, ?, ?)',
            [$price, date('Y-m-d H:i:s'), $marketId, $productId]);
    }

    
    public function getBestSellers(): array
    {
        return $this->query(
            'SELECT s.pMeIShitur_Id, s.emri AS etiketa, p.produkti_Id, p.emri, p.kategoria_Id, k.emri AS kategoria
             FROM ProduktiMeIShitur s
             JOIN Produkti p ON p.produkti_Id = s.produkti_Id
             JOIN Kategoria k ON k.kategoria_Id = p.kategoria_Id
             ORDER BY s.pMeIShitur_Id'
        )->fetchAll();
    }
}
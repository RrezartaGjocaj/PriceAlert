<?php
require_once __DIR__ . '/BaseRepository.php';


class AlertRepository extends BaseRepository
{
    public function create(int $clientId, int $productId, float $price): int
    {
        $this->query('INSERT INTO PriceAlert (cmimiIDeshiruar, dataEKrijimit, statusi, klienti_Id, produkti_Id)
                      VALUES (?, ?, ?, ?, ?)', [$price, date('Y-m-d H:i:s'), 'ACTIVE', $clientId, $productId]);
        return (int)$this->db->lastInsertId();
    }

    public function findActive(int $clientId, int $productId): ?array
    {
        return $this->query("SELECT * FROM PriceAlert WHERE klienti_Id = ? AND produkti_Id = ? AND statusi = 'ACTIVE'",
            [$clientId, $productId])->fetch() ?: null;
    }

    public function getByClient(int $clientId): array
    {
        return $this->query('SELECT a.*, p.emri AS produkti FROM PriceAlert a
                             JOIN Produkti p ON p.produkti_Id = a.produkti_Id
                             WHERE a.klienti_Id = ? ORDER BY a.pAlert_Id DESC', [$clientId])->fetchAll();
    }

    public function getActiveByProduct(int $productId): array
    {
        return $this->query("SELECT * FROM PriceAlert WHERE produkti_Id = ? AND statusi = 'ACTIVE'", [$productId])->fetchAll();
    }

    public function updateStatus(int $alertId, int $clientId, string $status): void
    {
        $this->query('UPDATE PriceAlert SET statusi = ? WHERE pAlert_Id = ? AND klienti_Id = ?', [$status, $alertId, $clientId]);
    }

    public function addNotification(int $alertId, string $message): void
    {
        $this->query('INSERT INTO Njoftimi (mesazhi, dataEDergimit, pAlert_Id) VALUES (?, ?, ?)',
            [$message, date('Y-m-d H:i:s'), $alertId]);
    }

    public function getNotifications(int $clientId): array
    {
        return $this->query('SELECT n.*, p.emri AS produkti FROM Njoftimi n
                             JOIN PriceAlert a ON a.pAlert_Id = n.pAlert_Id
                             JOIN Produkti p ON p.produkti_Id = a.produkti_Id
                             WHERE a.klienti_Id = ? ORDER BY n.njoftimi_Id DESC', [$clientId])->fetchAll();
    }
}
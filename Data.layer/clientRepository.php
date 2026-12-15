<?php
require_once __DIR__ . '/BaseRepository.php';


class ClientRepository extends BaseRepository
{
    public function findByEmail(string $email): ?array
    {
        return $this->query('SELECT * FROM Klienti WHERE emaili = ?', [$email])->fetch() ?: null;
    }

    public function create(string $emri, string $mbiemri, string $email, int $nrTel): int
    {
        $this->query('INSERT INTO Klienti (emri, mbiemri, emaili, nrTel) VALUES (?, ?, ?, ?)',
            [$emri, $mbiemri, $email, $nrTel]);
        return (int)$this->db->lastInsertId();
    }
}

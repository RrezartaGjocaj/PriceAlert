<?php
require_once __DIR__ . '/../Data.layer/ClientRepository.php';


class AuthService
{
    private ClientRepository $klientet;

    public function __construct()
    {
        $this->klientet = new ClientRepository();
    }

    /** "044 123 456" / "+383 44 123 456" → 44123456 (nrTel është int në databazë) */
    private function numri(string $tel): int
    {
        $shifrat = preg_replace('/\D/', '', $tel);
        if (strpos($shifrat, '383') === 0) {
            $shifrat = substr($shifrat, 3);
        }
        $shifrat = ltrim($shifrat, '0');
        if (strlen($shifrat) < 6 || strlen($shifrat) > 9) {
            throw new InvalidArgumentException('Numri i telefonit nuk është i vlefshëm (p.sh. 044 123 456).');
        }
        return (int)$shifrat;
    }

    public function regjistro(string $emri, string $mbiemri, string $email, string $tel): array
    {
        $emri = trim($emri); $mbiemri = trim($mbiemri); $email = trim($email);
        if ($emri === '' || $mbiemri === '') {
            throw new InvalidArgumentException('Emri dhe mbiemri janë të detyrueshëm.');
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('Emaili nuk është i vlefshëm.');
        }
        $nrTel = $this->numri($tel);
        if ($this->klientet->findByEmail($email)) {
            throw new InvalidArgumentException('Ky email është i regjistruar tashmë. Kyçu me të.');
        }
        $id = $this->klientet->create($emri, $mbiemri, $email, $nrTel);
        return ['id' => $id, 'emri' => $emri];
    }

    public function kycu(string $email, string $tel): ?array
    {
        $k = $this->klientet->findByEmail(trim($email));
        try {
            $nrTel = $this->numri($tel);
        } catch (InvalidArgumentException $e) {
            return null;
        }
        if (!$k || (int)$k['nrTel'] !== $nrTel) {
            return null;
        }
        return ['id' => (int)$k['klienti_Id'], 'emri' => $k['emri']];
    }
}
<?php
require_once __DIR__ . '/../Data.layer/AlertRepository.php';
require_once __DIR__ . '/krahasimiService.php';


class NjoftimetService implements PriceObserver
{
    private AlertRepository $alertet;
    private KrahasimiService $krahasimi;

    public function __construct(KrahasimiService $krahasimi)
    {
        $this->krahasimi = $krahasimi;
        $this->alertet = new AlertRepository();
        $krahasimi->shtoVezhgues($this);
    }

    public function krijo(int $klientiId, int $produktiId, float $cmimiDeshiruar): void
    {
        if ($cmimiDeshiruar <= 0) {
            throw new InvalidArgumentException('Çmimi i dëshiruar duhet të jetë më i madh se 0.');
        }
        if (!$this->krahasimi->merrProduktin($produktiId)) {
            throw new InvalidArgumentException('Produkti nuk ekziston.');
        }
        if ($this->alertet->findActive($klientiId, $produktiId)) {
            throw new InvalidArgumentException('Ke tashmë një njoftim aktiv për këtë produkt.');
        }
        $this->alertet->create($klientiId, $produktiId, $cmimiDeshiruar);
        $this->onPriceChanged($produktiId); // nëse çmimi është tashmë aq i ulët, njofto menjëherë
    }

    public function anulo(int $alertId, int $klientiId): void
    {
        $this->alertet->updateStatus($alertId, $klientiId, 'CANCELLED');
    }

    public function alertet(int $klientiId): array
    {
        return array_map(function ($a) {
            $meILiri = $this->krahasimi->gjejMeILirin($this->krahasimi->krahasoCmimet((int)$a['produkti_Id']));
            return [
                'id'             => (int)$a['pAlert_Id'],
                'produktiId'     => (int)$a['produkti_Id'],
                'produkti'       => $a['produkti'],
                'cmimiDeshiruar' => (float)$a['cmimiIDeshiruar'],
                'cmimiAktual'    => $meILiri['cmimi'] ?? null,
                'marketi'        => $meILiri['marketi'] ?? null,
                'statusi'        => $a['statusi'],
                'krijuar'        => $a['dataEKrijimit'],
            ];
        }, $this->alertet->getByClient($klientiId));
    }

    public function njoftimet(int $klientiId): array
    {
        return array_map(fn($n) => [
            'produkti' => $n['produkti'], 'mesazhi' => $n['mesazhi'], 'data' => $n['dataEDergimit'],
        ], $this->alertet->getNotifications($klientiId));
    }

  public function onPriceChanged(int $produktiId): void
    {
        $meILiri = $this->krahasimi->gjejMeILirin($this->krahasimi->krahasoCmimet($produktiId));
        if (!$meILiri) {
            return;
        }
        $produkti = $this->krahasimi->merrProduktin($produktiId);
        foreach ($this->alertet->getActiveByProduct($produktiId) as $a) {
            if ($meILiri['cmimi'] <= (float)$a['cmimiIDeshiruar']) {
                $mesazhi = sprintf('%s kushton tani %s € te %s. Çmimi yt i dëshiruar ishte %s €.',
                    $produkti['emri'], number_format($meILiri['cmimi'], 2, ',', '.'), $meILiri['marketi'],
                    number_format((float)$a['cmimiIDeshiruar'], 2, ',', '.'));
                $this->alertet->addNotification((int)$a['pAlert_Id'], $mesazhi);
                $this->alertet->updateStatus((int)$a['pAlert_Id'], (int)$a['klienti_Id'], 'TRIGGERED');
            }
        }
    }
}

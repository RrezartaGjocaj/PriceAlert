<?php
require_once __DIR__ . '/../Data.layer/ProductRepository.php';
require_once __DIR__ . '/../Data.layer/OfferRepository.php';
require_once __DIR__ . '/PriceObserver.php';


class KrahasimiService
{
    private ProductRepository $produktet;
    private OfferRepository $ofertat;
    /** @var PriceObserver[] */
    private array $vezhguesit = [];

    public function __construct()
    {
        $this->produktet = new ProductRepository();
        $this->ofertat = new OfferRepository();
    }

    public function shtoVezhgues(PriceObserver $v): void
    {
        $this->vezhguesit[] = $v;
    }

 
    public function renditSipasCmimit(array $cmimet): array
    {
        usort($cmimet, fn($a, $b) => $a['cmimi'] <=> $b['cmimi']);
        return $cmimet;
    }

    public function gjejMeILirin(array $cmimet): ?array
    {
        return $this->renditSipasCmimit($cmimet)[0] ?? null;
    }

  
    public function kerko(string $teksti = '', ?int $kategoria = null): array
    {
        $lista = [];
        $meTeShiturat = [];
        foreach ($this->produktet->getBestSellers() as $s) {
            $meTeShiturat[(int)$s['produkti_Id']] = $s['etiketa'];
        }
        foreach ($this->produktet->search(trim($teksti), $kategoria) as $p) {
            $cmimet = $this->krahasoCmimet((int)$p['produkti_Id']);
            $meILiri = $cmimet[0] ?? null;
            $lista[] = [
                'id'          => (int)$p['produkti_Id'],
                'emri'        => $p['emri'],
                'kategoria'   => $p['kategoria'],
                'kategoriaId' => (int)$p['kategoria_Id'],
                'njesia'      => $p['njesia'],
                'cmimi'       => $meILiri['cmimi'] ?? null,
                'marketi'     => $meILiri['marketi'] ?? null,
                'neOferte'    => $meILiri['neOferte'] ?? false,
                'nrMarketeve' => count($cmimet),
                'meIShitur'   => $meTeShiturat[(int)$p['produkti_Id']] ?? null,
                'kursimi'     => count($cmimet) > 1 ? round(end($cmimet)['cmimi'] - $cmimet[0]['cmimi'], 2) : 0,
            ];
        }
        return $lista;
    }

    public function merrProduktin(int $id): ?array
    {
        $p = $this->produktet->findById($id);
        if (!$p) {
            return null;
        }
        return [
            'id' => (int)$p['produkti_Id'], 'emri' => $p['emri'], 'pershkrimi' => $p['pershkrimi'],
            'kategoria' => $p['kategoria'], 'njesia' => $p['njesia'],
        ];
    }

    public function krahasoCmimet(int $produktiId): array
    {
        $ofertat = [];
        foreach ($this->ofertat->getActiveForProduct($produktiId) as $o) {
            // renditja është nga më e reja, kështu që mbahet oferta e fundit e secilit market
            if (!isset($ofertat[$o['marketi_Id']])) {
                $ofertat[$o['marketi_Id']] = $o;
            }
        }
        $cmimet = [];
        foreach ($this->produktet->getLatestPrices($produktiId) as $r) {
            $rregullt = (float)$r['vleraECmimit'];
            $oferta = $ofertat[$r['marketi_Id']] ?? null;
            $neOferte = $oferta && (float)$oferta['cmimiFinal'] < $rregullt;
            $cmimet[] = [
                'marketiId'     => (int)$r['marketi_Id'],
                'marketi'       => $r['marketi'],
                'qyteti'        => $r['qyteti'] ?? $r['lokacioni'],
                'cmimi'         => $neOferte ? (float)$oferta['cmimiFinal'] : $rregullt,
                'cmimiRregullt' => $rregullt,
                'neOferte'      => $neOferte,
                'perditesuar'   => $r['dataEPerditesimit'],
            ];
        }
        return $this->renditSipasCmimit($cmimet);
    }


    public function meTeShiturat(int $limit = 4): array
    {
        $lista = [];
        foreach (array_slice($this->produktet->getBestSellers(), 0, $limit) as $i => $r) {
            $meILiri = $this->gjejMeILirin($this->krahasoCmimet((int)$r['produkti_Id']));
            $lista[] = [
                'vendi'       => $i + 1,
                'id'          => (int)$r['produkti_Id'],
                'emri'        => $r['emri'],
                'kategoria'   => $r['kategoria'],
                'kategoriaId' => (int)$r['kategoria_Id'],
                'etiketa'     => $r['etiketa'],
                'cmimi'       => $meILiri['cmimi'] ?? null,
                'marketi'     => $meILiri['marketi'] ?? null,
            ];
        }
        return $lista;
    }

    public function kategorite(): array
    {
        return array_map(fn($k) => ['id' => (int)$k['kategoria_Id'], 'emri' => $k['emri']], $this->produktet->getCategories());
    }

    public function marketet(): array
    {
        return array_map(fn($m) => ['id' => (int)$m['marketi_Id'], 'emri' => $m['emri'], 'qyteti' => $m['qyteti'] ?? $m['lokacioni']],
            $this->produktet->getMarkets());
            
    }

   public function ofertat(?int $marketiId = null): array
    {
        $lista = [];
        $pare = [];
        foreach ($this->ofertat->getActive($marketiId) as $o) {
            $celesi = $o['produkti_Id'] . '-' . $o['marketi_Id'];
            if (isset($pare[$celesi])) {
                continue;
            }
            $pare[$celesi] = true;
            $lista[] = [
            'produktiId' => (int)$o['produkti_Id'],
            'produkti'   => $o['produkti'],
            'marketi'    => $o['marketi'],
            'cmimiPara'  => (float)$o['cmimiFillestar'],
            'cmimi'      => (float)$o['cmimiFinal'],
            'zbritja'    => (int)round(100 * (1 - $o['cmimiFinal'] / $o['cmimiFillestar'])),
            'nga'        => $o['dataEFillimit'],
            ];
        }
        usort($lista, fn($a, $b) => $b['zbritja'] <=> $a['zbritja']);
        return $lista;
    }


    public function perditesoCmimin(int $produktiId, int $marketiId, float $cmimi): void
    {
        if ($cmimi <= 0) {
            throw new InvalidArgumentException('Çmimi duhet të jetë më i madh se 0.');
        }
        if (!$this->produktet->findById($produktiId)) {
            throw new InvalidArgumentException('Produkti nuk ekziston.');
        }
        $this->produktet->addPrice($produktiId, $marketiId, $cmimi);
        foreach ($this->vezhguesit as $v) {
            $v->onPriceChanged($produktiId);
        }
    }
}

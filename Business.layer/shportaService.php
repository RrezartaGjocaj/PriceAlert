<?php
require_once __DIR__ . '/krahasimiService.php';


class ShportaService
{
    private KrahasimiService $krahasimi;

    public function __construct(KrahasimiService $krahasimi)
    {
        $this->krahasimi = $krahasimi;
    }


    public function llogarit(array $artikujt): array
    {
        $marketet = [];
        foreach ($this->krahasimi->marketet() as $m) {
            $marketet[$m['id']] = ['marketi' => $m['emri'], 'qyteti' => $m['qyteti'], 'totali' => 0.0, 'mungojne' => []];
        }
        $kombinimi = ['totali' => 0.0, 'artikujt' => []];
        $produktet = [];

        foreach ($artikujt as $a) {
            $id = (int)($a['id'] ?? 0);
            $sasia = max(1, min(99, (int)($a['sasia'] ?? 1)));
            $produkti = $this->krahasimi->merrProduktin($id);
            if (!$produkti) {
                continue;
            }
            $cmimet = $this->krahasimi->krahasoCmimet($id);
            $produktet[] = ['id' => $id, 'emri' => $produkti['emri'], 'sasia' => $sasia, 'cmimi' => $cmimet[0]['cmimi'] ?? null];

            $kaMarketi = [];
            foreach ($cmimet as $c) {
                $marketet[$c['marketiId']]['totali'] += $c['cmimi'] * $sasia;
                $kaMarketi[$c['marketiId']] = true;
            }
            foreach ($marketet as $mid => &$m) {
                if (empty($kaMarketi[$mid])) {
                    $m['mungojne'][] = $produkti['emri'];
                }
            }
            unset($m);

            $meILiri = $this->krahasimi->gjejMeILirin($cmimet);
            if ($meILiri) {
                $kombinimi['totali'] += $meILiri['cmimi'] * $sasia;
                $kombinimi['artikujt'][] = ['produkti' => $produkti['emri'], 'marketi' => $meILiri['marketi'],
                                            'cmimi' => $meILiri['cmimi'], 'sasia' => $sasia];
            }
        }

        $lista = array_values($marketet);
        foreach ($lista as &$m) {
            $m['totali'] = round($m['totali'], 2);
        }
        unset($m);
        usort($lista, fn($a, $b) => [count($a['mungojne']), $a['totali']] <=> [count($b['mungojne']), $b['totali']]);
        $kombinimi['totali'] = round($kombinimi['totali'], 2);

        return ['produktet' => $produktet, 'marketet' => $produktet ? $lista : [], 'kombinimi' => $kombinimi];
    }
}
<?php
class ShportaService {
    public function totaletSipasMarketit(array $artikujt) {
        $totalet = [];
        foreach ($artikujt as $a) {
            foreach ($a['cmimet'] as $marketi => $cmimi) {
                if (!isset($totalet[$marketi])) {
                    $totalet[$marketi] = 0;
                }
                $totalet[$marketi] += $cmimi * $a['sasia'];
            }
        }
        asort($totalet);
        return $totalet;
    }

    public function marketiMeILire(array $artikujt) {
        $totalet = $this->totaletSipasMarketit($artikujt);
        return array_key_first($totalet);
    }
}
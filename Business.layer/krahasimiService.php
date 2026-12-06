<?php
class KrahasimiService {

    public function gjejMeTeLirin(array $cmimet) {
        if (empty($cmimet)) {
            return null;
        }
        $meILiri = $cmimet[0];
        foreach ($cmimet as $c) {
            if ($c['cmimi'] < $meILiri['cmimi']) {
                $meILiri = $c;
            }
        }
        return $meILiri;
    }

    public function renditSipasCmimit(array $cmimet) {
        usort($cmimet, function ($a, $b) {
            return $a['cmimi'] <=> $b['cmimi'];
        });
        return $cmimet;
    }
}
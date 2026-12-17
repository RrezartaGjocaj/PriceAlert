<?php

interface PriceObserver
{
    public function onPriceChanged(int $productId): void;
}

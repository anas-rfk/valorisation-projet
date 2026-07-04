<?php

namespace App\Traits;

trait HasApiTokens
{
    // Faux trait temporaire pour remplacer Laravel Sanctum
    public function createToken($name, $abilities = ['*'])
    {
        return (object) [
            'plainTextToken' => base64_encode($this->email . '|' . $
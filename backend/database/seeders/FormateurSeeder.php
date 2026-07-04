<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class FormateurSeeder extends Seeder
{
    public function run(): void
    {
        $formateurs = [
            [
                'full_name' => 'Youssef Amrani',
                'email' => 'youssef.formateur@gmail.com',
                'phone' => '0611111111',
                'role' => 'formateur',
                'filiere' => 'developpement_digital',
            ],
            [
                'full_name' => 'Sara Benali',
                'email' => 'sara.formateur@gmail.com',
                'phone' => '0622222222',
                'role' => 'formateur',
                'filiere' => 'developpement_digital',
            ],
        ];

        foreach ($formateurs as $formateur) {
            User::updateOrCreate(
                ['email' => $formateur['email']],
                [
                    ...$formateur,
                    'password' => Hash::make('12345678'),
                    'is_verified' => 1,
                    'is_approved' => 1,
                ]
            );
        }
    }
}
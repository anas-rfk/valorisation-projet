<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vérification de certificat</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f8f9fa;
            text-align: center;
            padding: 50px;
        }
        .card {
            background: white;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            padding: 30px;
            display: inline-block;
            min-width: 320px;
        }
        h1 { color: {{ isset($valid) && $valid ? '#28a745' : '#dc3545' }}; }
        p { color: #555; }
        .info { margin-top: 20px; text-align: left; }
        .info strong { color: #333; }
        .btn {
            display: inline-block;
            margin-top: 20px;
            background: #007bff;
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="card">
        <h1>{{ $message }}</h1>

        @if(isset($valid) && $valid)
            <div class="info">
                <p><strong>Établissement :</strong> {{ $certificate->etablissement }}</p>
                <p><strong>Stagiaire :</strong> {{ $certificate->stagiaire_name }}</p>
                <p><strong>Formateur :</strong> {{ $certificate->formateur_name }}</p>
                <p><strong>Projet :</strong> {{ $certificate->project->titre ?? 'N/A' }}</p>
                <p><strong>Date de création :</strong> {{ $certificate->created_at->format('d/m/Y') }}</p>
                <p><strong>Statut :</strong> {{ $certificate->statut }}</p>
                <a href="{{ asset('storage/'.$certificate->pdf_path) }}" class="btn" target="_blank">
                    📄 Télécharger le certificat
                </a>
            </div>
        @endif
    </div>
</body>
</html>

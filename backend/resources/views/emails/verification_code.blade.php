<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Code de vérification CertiCMC</title>
</head>
<body style="margin:0; padding:0; background:#ffffff; font-family:Arial, sans-serif;">
    <div style="max-width:600px; margin:40px auto; border:1px solid #eee; border-radius:18px; padding:35px;">
        <h1 style="color:#3B556D; text-align:center; margin-bottom:10px;">
            CertiCMC
        </h1>

        <p style="color:#555; text-align:center; font-size:16px;">
            Voici votre code de vérification :
        </p>

        <div style="margin:30px auto; text-align:center;">
            <span style="display:inline-block; background:#5FC2BA; color:white; font-size:32px; letter-spacing:8px; font-weight:bold; padding:16px 28px; border-radius:14px;">
                {{ $code }}
            </span>
        </div>

        <p style="color:#555; text-align:center;">
            Entrez ce code dans la page de vérification pour activer votre compte.
        </p>

        <p style="color:#999; text-align:center; font-size:13px; margin-top:30px;">
            Si vous n’avez pas demandé ce code, ignorez cet email.
        </p>
    </div>
</body>
</html>
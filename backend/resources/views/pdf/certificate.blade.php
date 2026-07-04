<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">

<style>
@page {
    margin: 0;
    size: 1123px 794px;
}

html, body {
    margin: 0;
    padding: 0;
    width: 1123px;
    height: 794px;
    overflow: hidden;
    background: #ffffff;
}

.page {
    position: relative;
    width: 1123px;
    height: 794px;
    overflow: hidden;
    page-break-after: avoid;
}

.background {
    position: absolute;
    top: 0;
    left: 0;
    width: 1123px;
    height: 794px;
}

.stagiaire {
    position: absolute;
    top: 350px;
    left: 0;
    width: 1123px;
    text-align: center;
    font-size: 40px;
    font-family: Georgia, serif;
    font-style: italic;
    color: #0B2D42;
}

.projet {
    position: absolute;
    top: 446px;
    left: 0;
    width: 1123px;
    text-align: center;
    font-size: 17px;
    font-family: Georgia, serif;
    font-style: italic;
    color: #0B2D42;
}

.participants {
    position: absolute;
    top: 515px;
    left: 250px;
    width: 140px;
    text-align: center;
    font-size: 12px;
    color: #0B2D42;
}

.encadrant {
    position: absolute;
    top: 515px;
    left: 450px;
    width: 190px;
    text-align: center;
    font-size: 12px;
    color: #0B2D42;
}

.outils {
    position: absolute;
    top: 515px;
    left: 695px;
    width: 150px;
    text-align: center;
    font-size: 12px;
    color: #0B2D42;
}

.date {
    position: absolute;
    top: 690px;
    left: 615px;
    width: 150px;
    text-align: center;
    font-size: 16px;
    color: #0B2D42;
}

.qr {
    position: absolute;
    top: 658px;
    left: 990px;
    width: 70px;
    height: 70px;
    overflow: hidden;
}

.qr img {
    width: 70px;
    height: 70px;
    display: block;
}
</style>
</head>

<body>
<div class="page">

    @php
        $template = public_path('certificates/template.png');
        $templateBase64 = file_exists($template)
            ? 'data:image/png;base64,' . base64_encode(file_get_contents($template))
            : null;
    @endphp

    @if($templateBase64)
        <img src="{{ $templateBase64 }}" class="background">
    @endif

    <div class="stagiaire">{{ $stagiaire_name }}</div>
    <div class="projet">{{ $projet_nom }}</div>
    <div class="participants">{{ $participants }}</div>
    <div class="encadrant">{{ $formateur_name }}</div>
    <div class="outils">{{ $outils }}</div>
    <div class="date">{{ $date }}</div>

    @if(!empty($qr_code_base64))
        <div class="qr">
            <img src="{{ $qr_code_base64 }}">
        </div>
    @endif

</div>
</body>
</html>
<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Barryvdh\DomPDF\Facade\Pdf;

use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;

class CertificateController extends Controller
{
    public static function generateAutomaticForProject(Project $project)
    {
        if ($project->statut !== 'valide') {
            return null;
        }

        $existing = Certificate::where('project_id', $project->id)->first();

        if ($existing) {
            return $existing;
        }

        $certificateCode = strtoupper('CMC-' . Str::random(10));

        $certificate = Certificate::create([
            'project_id'       => $project->id,
            'etablissement'    => 'CMC Casablanca-Settat',
            'formateur_name'   => 'Commission pédagogique DIA',
            'contexte'         => 'Ce certificat est généré automatiquement après validation du projet par trois formateurs.',
            'outils'           => $project->outils ?? 'Non spécifié',
            'signature_path'   => 'signatures/default.png',
            'certificate_code' => $certificateCode,
            'pdf_path'         => null,
            'statut'           => 'en_cours_de_generation',
        ]);

        self::generatePdfFile($certificate);

        return $certificate->fresh();
    }

    private static function generatePdfFile(Certificate $certificate)
{
    if (empty($certificate->certificate_code)) {
        $certificate->certificate_code = strtoupper('CMC-' . Str::random(10));
        $certificate->save();
    }

    $certificate->load('project.user');
    $project = $certificate->project;

    $qrContent = url('/api/certificates/verify/' . $certificate->certificate_code);

    // ✅ QR CODE EN PNG AU LIEU DE SVG
    $qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=' . urlencode($qrContent);

    $qrImage = file_get_contents($qrUrl);

    $qrBase64 = 'data:image/png;base64,' . base64_encode($qrImage);

    $logoPath = public_path('logo-cmc.png');

    $logoBase64 = file_exists($logoPath)
        ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath))
        : null;

    $data = [
        'certificate'    => $certificate->fresh(),
        'project'        => $project,
        'date'           => now()->format('d/m/Y'),
        'qr_code_base64' => $qrBase64,
        'logo_base64'    => $logoBase64,

        'etablissement'  => $certificate->etablissement ?? 'CMC Casablanca-Settat',
        'stagiaire_name' => $project->user->full_name ?? 'N/A',
        'projet_nom'     => $project->titre ?? 'N/A',
        'participants'   => $project->participants ?? 'Projet individuel',
        'formateur_name' => $certificate->formateur_name ?? 'Commission pédagogique DIA',
        'outils'         => $certificate->outils ?? $project->outils ?? 'Non spécifié',
        'contexte'       => $certificate->contexte ?? 'Ce certificat est généré automatiquement après validation du projet par trois formateurs.',
    ];

    $pdf = Pdf::loadView('pdf.certificate', $data)
        ->setPaper([0, 0, 1123, 794], 'landscape');

    $pdfPath = 'certificates/' . $certificate->certificate_code . '.pdf';

    Storage::disk('public')->put($pdfPath, $pdf->output());

    $certificate->update([
        'pdf_path' => $pdfPath,
        'statut'   => 'genere',
    ]);

    return $certificate->fresh();
}

    public function create(Request $request, Project $project)
    {
        $user = $request->user();

        if (!in_array($user->role, ['admin', 'formateur'])) {
            return response()->json(['message' => 'Accès refusé.'], 403);
        }

        if ($project->statut !== 'valide') {
            return response()->json([
                'message' => 'Le projet doit être validé avant de générer un certificat.',
                'project_statut' => $project->statut
            ], 409);
        }

        $existing = Certificate::where('project_id', $project->id)->first();

        if ($existing) {
            return response()->json([
                'message' => 'Un certificat existe déjà pour ce projet.',
                'certificate' => $existing
            ], 409);
        }

        return response()->json([
            'message' => 'Pré-remplissage du formulaire de certificat.',
            'prefill' => [
                'etablissement'  => 'CMC Casablanca-Settat',
                'formateur_name' => $user->full_name,
                'stagiaire_name' => $project->user->full_name,
                'projet_nom'     => $project->titre,
                'outils'         => $project->outils,
                'contexte'       => null,
            ],
            'meta' => [
                'project_id' => $project->id,
                'can_submit' => true,
            ],
        ]);
    }

    public function store(Request $request, Project $project)
    {
        $user = $request->user();

        if (!in_array($user->role, ['admin', 'formateur'])) {
            return response()->json(['message' => 'Accès refusé.'], 403);
        }

        $request->validate([
            'etablissement'  => 'required|string|max:255',
            'formateur_name' => 'required|string|max:255',
            'contexte'       => 'required|string',
            'outils'         => 'required|string',
            'signature'      => 'required|image|mimes:png,jpg,jpeg|max:2048',
        ]);

        $signaturePath = $request->file('signature')->store('signatures', 'public');

        $certificateCode = strtoupper('CMC-' . Str::random(10));

        $certificate = Certificate::create([
            'project_id'       => $project->id,
            'etablissement'    => $request->etablissement,
            'formateur_name'   => $request->formateur_name,
            'contexte'         => $request->contexte,
            'outils'           => $request->outils,
            'signature_path'   => $signaturePath,
            'certificate_code' => $certificateCode,
            'pdf_path'         => null,
            'statut'           => 'en_cours_de_generation',
        ]);

        self::generatePdfFile($certificate);

        return response()->json([
            'message' => 'Certificat créé et généré avec succès.',
            'certificate' => $certificate->fresh(),
            'pdf_url' => asset('storage/' . $certificate->fresh()->pdf_path),
        ], 201);
    }

    public function generatePDF(Certificate $certificate)
    {
        if (
            $certificate->statut === 'genere' &&
            $certificate->pdf_path &&
            Storage::disk('public')->exists($certificate->pdf_path)
        ) {
            return response()->json([
                'message' => 'Ce certificat a déjà été généré.',
                'certificate' => $certificate,
                'pdf_url' => asset('storage/' . $certificate->pdf_path),
            ]);
        }

        $certificate = self::generatePdfFile($certificate);

        return response()->json([
            'message' => 'Certificat généré avec succès.',
            'certificate' => $certificate,
            'pdf_url' => asset('storage/' . $certificate->pdf_path),
        ], 201);
    }

    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'stagiaire') {
            return response()->json(['message' => 'Accès refusé.'], 403);
        }

        $certificates = Certificate::whereHas('project', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->with('project')->latest()->get();

        $certificates->each(function ($cert) {
            if ($cert->statut === 'genere' && Storage::disk('public')->exists($cert->pdf_path)) {
                $cert->disponibilite = 'prêt à télécharger';
                $cert->pdf_url = asset('storage/' . $cert->pdf_path);
            } else {
                $cert->disponibilite = 'en cours de génération';
            }
        });

        return response()->json($certificates);
    }

    public function download(Request $request, Certificate $certificate)
    {
        $user = $request->user();

        if ($user->role === 'stagiaire' && $certificate->project->user_id !== $user->id) {
            return response()->json(['message' => 'Accès refusé.'], 403);
        }

        if (!$certificate->pdf_path || !Storage::disk('public')->exists($certificate->pdf_path)) {
            return response()->json(['message' => 'Le certificat est encore en cours de génération.'], 404);
        }

        $filePath = storage_path('app/public/' . $certificate->pdf_path);

        return response()->download($filePath, basename($filePath));
    }

    public function verify($code)
    {
        $certificate = Certificate::with('project.user')
            ->where('certificate_code', $code)
            ->first();

        if (!$certificate) {
            return response()->json([
                'message' => 'Certificat introuvable ou code invalide.'
            ], 404);
        }

        return response()->json([
            'message'       => 'Certificat vérifié avec succès.',
            'etablissement' => $certificate->etablissement,
            'stagiaire'     => $certificate->project->user->full_name ?? 'N/A',
            'formateur'     => $certificate->formateur_name,
            'projet'        => $certificate->project->titre ?? 'N/A',
            'moyenne'       => $certificate->project->moyenne ?? null,
            'date_creation' => $certificate->created_at->format('d/m/Y'),
            'statut'        => $certificate->statut,
            'pdf_url'       => $certificate->pdf_path ? asset('storage/' . $certificate->pdf_path) : null,
        ]);
    }

    public function verifyWeb($code)
    {
        $certificate = Certificate::where('certificate_code', $code)->first();

        if (!$certificate) {
            return view('verify', [
                'valid' => false,
                'message' => '❌ Certificat introuvable ou code invalide.'
            ]);
        }

        return view('verify', [
            'valid' => true,
            'certificate' => $certificate,
            'message' => '✅ Certificat authentique.'
        ]);
    }

   public function adminIndex()
{
    $certificates = Certificate::with([
        'project.user',
        'project.evaluations.formateur'
    ])
        ->latest()
        ->get();

    return response()->json($certificates);
}

public function destroy(Request $request, Certificate $certificate)
{
    $user = $request->user();

    if (
        $user->role === 'stagiaire' &&
        $certificate->project->user_id !== $user->id
    ) {
        return response()->json([
            'message' => 'Accès refusé.'
        ], 403);
    }

    if ($certificate->pdf_path) {
        \Illuminate\Support\Facades\Storage::disk('public')
            ->delete($certificate->pdf_path);
    }

    $certificate->delete();

    return response()->json([
        'message' => 'Certificat supprimé avec succès.'
    ]);
}
}
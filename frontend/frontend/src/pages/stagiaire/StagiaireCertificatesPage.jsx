import { useEffect, useState } from "react";
import {
  FiAward,
  FiDownload,
  FiClock,
  FiEye,
  FiX,
  FiUser,
  FiMessageSquare,
} from "react-icons/fi";
import api from "../../api/axios";

function StagiaireCertificatesPage() {
  useEffect(() => {
    document.title = "Mes certificats • CertiCMC";
  }     , []);

  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/stagiaire/certificates");
        setCertificates(res.data || []);
      } catch (error) {
        console.log(error);
      }
    };

    load();
  }, []);

  const photoUrl = (photo) => {
    return photo
      ? `http://127.0.0.1:8000/storage/profile_photos/${photo}`
      : null;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Mes certificats
        </h1>

        <p className="text-gray-500 mt-1">
          Consultez vos certificats et les détails d’évaluation.
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="text-center text-gray-500 py-10 border-b">
          Aucun certificat disponible.
        </div>
      ) : (
        <div>
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="border-b py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5"
            >
              <div className="flex items-start gap-4">
                <div className="text-[#5FC2BA] text-3xl mt-1">
                  <FiAward />
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-[#3B556D]">
                    Certificat : {cert.project?.titre || "-"}
                  </h2>

                  <p className="text-gray-500 mt-1">
                    Code :{" "}
                    <span className="font-semibold text-[#3B556D]">
                      {cert.certificate_code}
                    </span>
                  </p>

                  <p className="text-gray-500 mt-1">
                    Moyenne :{" "}
                    <span className="font-semibold text-[#3B556D]">
                      {cert.project?.moyenne ?? "-"} /20
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-base">
                <button
                  onClick={() => setSelectedCert(cert)}
                  className="group inline-flex items-center gap-2 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
                >
                  <FiEye className="text-[#5FC2BA]" />
                  Détails évaluation
                  <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                    →
                  </span>
                </button>

                {cert.pdf_path ? (
                  <a
                    href={`http://127.0.0.1:8000/storage/${cert.pdf_path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
                  >
                    <FiDownload className="text-[#5FC2BA]" />
                    Télécharger
                    <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                      →
                    </span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 text-yellow-600 font-semibold">
                    <FiClock />
                    PDF pas encore généré
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCert && (
        <EvaluationDetailsModal
          certificate={selectedCert}
          onClose={() => setSelectedCert(null)}
          photoUrl={photoUrl}
        />
      )}
    </div>
  );
}

function EvaluationDetailsModal({ certificate, onClose, photoUrl }) {
  const evaluations = certificate.project?.evaluations || [];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#3B556D]">
            Détails de l’évaluation
          </h2>

          <button
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-red-500 transition"
          >
            <FiX />
          </button>
        </div>

        <div className="border-b pb-5 mb-5">
          <p className="text-gray-500">Projet</p>
          <h3 className="text-2xl font-bold text-[#3B556D]">
            {certificate.project?.titre || "-"}
          </h3>

          <p className="mt-3 text-gray-500">
            Moyenne finale :{" "}
            <span className="font-bold text-[#3B556D]">
              {certificate.project?.moyenne ?? "-"} /20
            </span>
          </p>
        </div>

        {evaluations.length === 0 ? (
          <p className="text-gray-500">Aucune évaluation trouvée.</p>
        ) : (
          <div>
            {evaluations.map((evaluation) => {
              const formateurPhoto = photoUrl(evaluation.formateur?.profile_photo);

              return (
                <div key={evaluation.id} className="border-b py-5">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-gray-500 text-sm flex items-center gap-2">
                        <FiUser className="text-[#5FC2BA]" />
                        Formateur
                      </p>

                      <div className="flex items-center gap-3 mt-2">
                        {formateurPhoto ? (
                          <img
                            src={formateurPhoto}
                            alt="Profil"
                            className="w-10 h-10 object-cover rounded-full"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#5FC2BA]/20 text-[#3B556D] flex items-center justify-center font-bold">
                            {evaluation.formateur?.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
                          </div>
                        )}

                        <p className="font-semibold text-[#3B556D]">
                          {evaluation.formateur?.full_name || "-"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-gray-500 text-sm">Note</p>
                      <p className="font-semibold text-[#3B556D]">
                        {evaluation.note ?? "-"} /20
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-sm">Statut</p>
                      <p className="font-semibold text-green-600">
                        Évalué
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-3">
                    <FiMessageSquare className="text-[#5FC2BA] mt-1" />
                    <div>
                      <p className="text-gray-500 text-sm">Commentaire</p>
                      <p className="text-[#3B556D]">
                        {evaluation.commentaire || "Aucun commentaire"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button
          onClick={onClose}
          className="group mt-8 w-full flex items-center justify-between py-5 text-[#3B556D] font-bold border-b-2 border-gray-200 hover:border-[#5FC2BA] transition"
        >
          <span>Fermer</span>
          <span className="text-[#5FC2BA] text-2xl group-hover:translate-x-2 transition">
            →
          </span>
        </button>
      </div>
    </div>
  );
}

export default StagiaireCertificatesPage;
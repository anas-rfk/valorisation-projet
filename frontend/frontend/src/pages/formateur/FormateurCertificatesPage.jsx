import { useEffect, useState } from "react";
import {
  FiAward,
  FiDownload,
  FiTrash2,
  FiEye,
  FiX,
  FiFolder,
  FiUser,
  FiCalendar,
} from "react-icons/fi";
import api from "../../api/axios";

function FormateurCertificatesPage() {
  useEffect(() => {
    document.title = "Certificats • CertiCMC";
  } , []);

  const [certificates, setCertificates] = useState([]);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadCertificates = async () => {
      try {
        const res = await api.get("/formateur/certificates");
        setCertificates(res.data || []);
      } catch (error) {
        console.log(error);
        setMessage("Impossible de charger les certificats.");
      }
    };

    loadCertificates();
  }, []);

  const filteredCertificates = certificates.filter((certificate) => {
    const query = search.toLowerCase();

    const project = certificate.project?.titre?.toLowerCase() || "";
    const stagiaire =
      certificate.project?.user?.full_name?.toLowerCase() || "";

    return project.includes(query) || stagiaire.includes(query);
  });

  const deleteCertificate = async (id) => {
    if (!window.confirm("Supprimer ce certificat ?")) return;

    try {
      await api.delete(`/certificates/${id}`);

      setCertificates((prev) =>
        prev.filter((certificate) => certificate.id !== id)
      );

      setMessage("Certificat supprimé avec succès.");
    } catch (error) {
      console.log(error);
      setMessage("Impossible de supprimer le certificat.");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Certificats
        </h1>

        <p className="text-gray-500 mt-1">
          Liste des certificats générés sur la plateforme.
        </p>
      </div>

      <div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par projet ou stagiaire..."
          className="w-full border-b py-3 px-1 outline-none bg-transparent"
        />
      </div>

      {message && (
        <div className="bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3">
          {message}
        </div>
      )}

      {filteredCertificates.length === 0 ? (
        <div className="text-center text-gray-500 py-10 border-b">
          Aucun certificat trouvé.
        </div>
      ) : (
        <div>
          {filteredCertificates.map((certificate) => (
            <div
              key={certificate.id}
              className="border-b py-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">

                <div className="lg:col-span-3">
                  <h2 className="text-2xl font-bold text-[#3B556D] flex items-center gap-3">
                    <FiFolder className="text-[#5FC2BA]" />
                    Projet
                  
                  <p className="font-semibold text-[#3B556D]">
                    {certificate.project?.titre || "-"}
                  </p>
                    
                    
                  </h2>

                  <p className="text-gray-500 mt-1">
                    Certificat généré
                  </p>
                </div>

                <div className="lg:col-span-3">
                  <p className="text-gray-500 text-sm flex items-center gap-2">
                    <FiAward className="text-[#5FC2BA]" />
                    code <br/>
                    {certificate.certificate_code}
                  </p>
                
                </div>

                <div className="lg:col-span-2">
                  <p className="text-gray-500 text-sm flex items-center gap-2">
                    <FiUser className="text-[#5FC2BA]" />
                    Stagiaire
                  </p>
                  <p className="font-semibold text-[#3B556D]">
                    {certificate.project?.user?.full_name || "-"}
                  </p>
                </div>

                <div className="lg:col-span-2">
                  <p className="text-gray-500 text-sm flex items-center gap-2">
                    <FiCalendar className="text-[#5FC2BA]" />
                    Date
                  </p>
                  <p className="font-semibold text-[#3B556D]">
                    {certificate.created_at
                      ? new Date(certificate.created_at).toLocaleDateString()
                      : "-"}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:justify-end gap-3">
                  <button
                    onClick={() => setSelectedCertificate(certificate)}
                    className="text-[#3B556D] hover:text-[#5FC2BA] text-xl"
                    title="Voir détails"
                  >
                    <FiEye />
                  </button>

                  {certificate.pdf_path && (
                    <a
                      href={`http://127.0.0.1:8000/storage/${certificate.pdf_path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#5FC2BA] text-xl"
                      title="Télécharger"
                    >
                      <FiDownload />
                    </a>
                  )}

                  <button
                    onClick={() => deleteCertificate(certificate.id)}
                    className="text-red-500 hover:text-red-700 text-xl"
                    title="Supprimer"
                  >
                    <FiTrash2 />
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCertificate && (
        <CertificateModal
          certificate={selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
        />
      )}
    </div>
  );
}

function CertificateModal({ certificate, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white p-8 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#3B556D]">
            Informations du certificat
          </h2>

          <button onClick={onClose} className="text-gray-500 text-2xl">
            <FiX />
          </button>
        </div>

        <div className="space-y-4 text-gray-700">
          <p>
            <strong>Code :</strong> {certificate.certificate_code}
          </p>

          <p>
            <strong>Projet :</strong> {certificate.project?.titre || "-"}
          </p>

          <p>
            <strong>Stagiaire :</strong>{" "}
            {certificate.project?.user?.full_name || "-"}
          </p>

          <p>
            <strong>Formateur :</strong> {certificate.formateur_name || "-"}
          </p>

          <p>
            <strong>Date :</strong>{" "}
            {certificate.created_at
              ? new Date(certificate.created_at).toLocaleDateString()
              : "-"}
          </p>
        </div>

        {certificate.pdf_path && (
          <a
            href={`http://127.0.0.1:8000/storage/${certificate.pdf_path}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 mt-6 bg-[#5FC2BA] text-white px-5 py-3 rounded-xl"
          >
            <FiDownload />
            Télécharger le PDF
          </a>
        )}
      </div>
    </div>
  );
}

export default FormateurCertificatesPage;
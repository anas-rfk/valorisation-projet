import { useEffect, useState } from "react";
import {
  FiAward,
  FiCheckCircle,
  FiMessageSquare,
  FiUser,
  FiBookOpen,
} from "react-icons/fi";
import api from "../../api/axios";

function FormateurHistoryPage() {
  useEffect(() => {
      document.title = "Historique des évaluations • CertiCMC";
  }, []);
  const [evaluations, setEvaluations] = useState([]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await api.get("/formateur/history");
        setEvaluations(res.data || []);
      } catch (error) {
        console.log(error);
      }
    };

    loadHistory();
  }, []);

  const formatText = (value) => {
    if (!value) return "-";
    return value.replaceAll("_", " ");
  };

  const photoUrl = (photo) => {
    return photo
      ? `http://127.0.0.1:8000/storage/profile_photos/${photo}`
      : null;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Historique des évaluations
        </h1>

        <p className="text-gray-500 mt-1">
          Consultez les projets que vous avez déjà évalués.
        </p>
      </div>

      {evaluations.length === 0 ? (
        <div className="text-center text-gray-500 py-10 border-b">
          Aucun projet évalué.
        </div>
      ) : (
        <div>
          {evaluations.map((evaluation) => {
            const stagiairePhoto = photoUrl(evaluation.project?.user?.profile_photo);

            return (
              <div
                key={evaluation.id}
                className="border-b py-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">

                  {/* Projet */}
                  <div className="lg:col-span-3">
                    <h2 className="text-2xl font-bold text-[#3B556D] flex items-center gap-3">
                      <FiBookOpen className="text-[#5FC2BA]" />
                      {evaluation.project?.titre}
                    </h2>

                    <p className="text-gray-500 mt-1">
                      {formatText(evaluation.project?.filiere)}
                    </p>
                  </div>

                  {/* Stagiaire */}
                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm flex items-center gap-2">
                      <FiUser className="text-[#5FC2BA]" />
                      Stagiaire
                    </p>

                    <div className="flex items-center gap-3 mt-2">
                      {stagiairePhoto ? (
                        <img
                          src={stagiairePhoto}
                          alt="Profil"
                          className="w-9 h-9 object-cover rounded-full"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#5FC2BA]/20 text-[#3B556D] flex items-center justify-center font-bold">
                          {evaluation.project?.user?.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
                        </div>
                      )}

                      <p className="font-semibold text-[#3B556D]">
                        {evaluation.project?.user?.full_name || "-"}
                      </p>
                    </div>
                  </div>

                  {/* Note */}
                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm flex items-center gap-2">
                      <FiCheckCircle className="text-[#5FC2BA]" />
                      Note
                    </p>

                    <p className="font-semibold text-[#3B556D]">
                      {evaluation.note}/20
                    </p>
                  </div>

                  {/* Moyenne */}
                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm">
                      Moyenne finale
                    </p>

                    <p className="font-semibold text-[#3B556D]">
                      {evaluation.project?.moyenne ?? "-"}
                    </p>
                  </div>

                  {/* Statut */}
                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm">
                      Statut
                    </p>

                    <p
                      className={`font-semibold ${
                        evaluation.project?.statut === "valide"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {formatText(evaluation.project?.statut)}
                    </p>
                  </div>

                  {/* Certificat */}
                  <div className="lg:col-span-1 flex justify-end">
                    {evaluation.project?.certificate ? (
                      <span
                        className="text-[#5FC2BA] text-2xl"
                        title="Certificat généré"
                      >
                        <FiAward />
                      </span>
                    ) : (
                      <span className="text-gray-300 text-2xl">
                        <FiAward />
                      </span>
                    )}
                  </div>

                </div>

                {/* Commentaire */}
                <div className="mt-5 flex items-start gap-3">
                  <FiMessageSquare className="text-[#5FC2BA] mt-1" />

                  <div>
                    <p className="text-gray-500 text-sm">
                      Commentaire
                    </p>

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
    </div>
  );
}

export default FormateurHistoryPage;
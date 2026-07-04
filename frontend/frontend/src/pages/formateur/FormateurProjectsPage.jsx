import { useEffect, useState } from "react";
import {
  FiEye,
  FiX,
  FiDownload,
  FiVideo,
  FiBookOpen,
  FiUser,
} from "react-icons/fi";
import api from "../../api/axios";

function FormateurProjectsPage() {
  useEffect(() => {
    document.title = "Projets • CertiCMC";
  }, []);

  const [evaluations, setEvaluations] = useState([]);
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [message, setMessage] = useState("");
  const [loadingPage, setLoadingPage] = useState(true);

  const loadProjects = async () => {
    try {
      setLoadingPage(true);
      const res = await api.get("/formateur/projects-to-validate");
      setEvaluations(res.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingPage(false);
    }
  };

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoadingPage(true);

        const res = await api.get("/formateur/projects-to-validate");
        setEvaluations(res.data || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingPage(false);
      }
    };

    fetchProjects();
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
          Projets à évaluer
        </h1>

        <p className="text-gray-500 mt-1">
          Consultez le code source, la vidéo explicative puis notez les projets.
        </p>
      </div>

      {message && (
        <div className="bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3">
          {message}
        </div>
      )}

      {loadingPage ? (
        <p className="text-gray-500">Chargement des projets...</p>
      ) : evaluations.length === 0 ? (
        <div className="text-center text-gray-500 py-10 border-b">
          Aucun projet à évaluer.
        </div>
      ) : (
        <div>
          {evaluations.map((evaluation) => {
            const stagiairePhoto = photoUrl(evaluation.project?.user?.profile_photo);

            return (
              <div key={evaluation.id} className="border-b py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-3">
                    <h2 className="text-2xl font-bold text-[#3B556D] flex items-center gap-3">
                      <FiBookOpen />
                      {evaluation.project?.titre}
                    </h2>

                    <p className="text-gray-500 mt-1 capitalize">
                      {formatText(evaluation.project?.filiere)}
                    </p>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm">Stagiaire</p>

                    <div className="flex items-center gap-3 mt-1">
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

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm">Type</p>
                    <p className="font-semibold text-[#3B556D] capitalize">
                      {formatText(evaluation.project?.type)}
                    </p>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm">Statut</p>
                    <p className="font-semibold text-[#3B556D] capitalize">
                      {formatText(evaluation.project?.statut)}
                    </p>
                  </div>

                  <div className="lg:col-span-1">
                    <p className="text-gray-500 text-sm">Note</p>
                    <p className="font-semibold text-[#3B556D]">
                      {evaluation.note ?? "-"} /20
                    </p>
                  </div>

                  <div className="lg:col-span-2 flex lg:justify-end">
                    <button
                      onClick={() => setSelectedEvaluation(evaluation)}
                      className="group flex items-center gap-4 px-0 py-4 text-[#3B556D] font-bold text-[15px] border-b border-transparent hover:border-[#5FC2BA] transition-all duration-300"
                    >
                      <span className="text-[#5FC2BA] text-xl">
                        <FiEye />
                      </span>

                      <span>
                        Voir et évaluer
                      </span>

                      <span className="text-[#5FC2BA] text-xl transition-transform duration-300 group-hover:translate-x-2">
                        →
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedEvaluation && (
        <EvaluationModal
          evaluation={selectedEvaluation}
          onClose={() => setSelectedEvaluation(null)}
          refresh={loadProjects}
          setMessage={setMessage}
          photoUrl={photoUrl}
        />
      )}
    </div>
  );
}

function EvaluationModal({ evaluation, onClose, refresh, setMessage, photoUrl }) {
  const [note, setNote] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [loading, setLoading] = useState(false);

  const project = evaluation.project;

  const zipUrl = project?.project_zip_path
    ? `http://127.0.0.1:8000/storage/${project.project_zip_path}`
    : null;

  const videoUrl = project?.demo_video_path
    ? `http://127.0.0.1:8000/storage/${project.demo_video_path}`
    : null;

  const stagiairePhoto = photoUrl(project?.user?.profile_photo);

  const submitEvaluation = async () => {
    if (note === "") {
      alert("Veuillez saisir une note.");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post(`/formateur/projects/${project.id}/noter`, {
        note,
        commentaire,
      });

      setMessage(res.data.message || "Note enregistrée avec succès.");
      await refresh();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de la notation.");
    } finally {
      setLoading(false);
    }
  };

  const formatText = (value) => {
    if (!value) return "-";
    return value.replaceAll("_", " ");
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#3B556D]">
            Consultation et évaluation
          </h2>

          <button
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-red-500 transition"
          >
            <FiX />
          </button>
        </div>

        <div className="border-b pb-5 mb-5">
          <h3 className="text-2xl font-bold text-[#3B556D]">
            {project?.titre}
          </h3>

          <p className="text-gray-600 mt-3 leading-7 break-words">
            {project?.description}
          </p>

          <div className="grid md:grid-cols-2 gap-4 mt-5 text-sm">
            <div>
              <strong>Stagiaire :</strong>

              <div className="flex items-center gap-3 mt-2">
                {stagiairePhoto ? (
                  <img
                    src={stagiairePhoto}
                    alt="Profil"
                    className="w-10 h-10 object-cover rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#5FC2BA]/20 text-[#3B556D] flex items-center justify-center font-bold">
                    {project?.user?.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
                  </div>
                )}

                <span>{project?.user?.full_name || "-"}</span>
              </div>
            </div>

            <p>
              <strong>Filière :</strong> {formatText(project?.filiere)}
            </p>

            <p>
              <strong>Type :</strong> {formatText(project?.type)}
            </p>

            <p>
              <strong>Statut :</strong> {formatText(project?.statut)}
            </p>
          </div>
        </div>

        <div className="border-b pb-5 mb-5">
          <h3 className="text-xl font-bold text-[#3B556D] mb-4">
            Ressources du projet
          </h3>

          <div className="flex flex-wrap gap-4">
            {zipUrl ? (
              <a
                href={zipUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4 py-4 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition-all duration-300"
              >
                <FiDownload className="text-[#5FC2BA] text-xl" />

                <span>Télécharger le ZIP</span>

                <span className="text-[#5FC2BA] text-xl transition-transform duration-300 group-hover:translate-x-2">
                  →
                </span>
              </a>
            ) : (
              <span className="text-gray-400">Aucun fichier ZIP</span>
            )}

            {videoUrl ? (
              <a
                href={videoUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4 py-4 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition-all duration-300"
              >
                <FiVideo className="text-[#5FC2BA] text-xl" />

                <span>Ouvrir la vidéo</span>

                <span className="text-[#5FC2BA] text-xl transition-transform duration-300 group-hover:translate-x-2">
                  →
                </span>
              </a>
            ) : (
              <span className="text-gray-400">Aucune vidéo</span>
            )}
          </div>

          {videoUrl && (
            <video controls className="w-full mt-5 max-h-[350px] bg-black">
              <source src={videoUrl} type="video/mp4" />
            </video>
          )}
        </div>

        <div>
          <h3 className="text-xl font-bold text-[#3B556D] mb-4">
            Votre évaluation
          </h3>

          <input
            type="number"
            min="0"
            max="20"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note /20"
            className="w-full border-b p-3 mb-4 outline-none"
          />

          <textarea
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            placeholder="Commentaire"
            className="w-full border-b p-3 mb-5 outline-none min-h-32"
          />

          <button
            onClick={submitEvaluation}
            disabled={loading}
            className="group w-full flex items-center justify-between py-5 text-[#3B556D] font-bold border-b-2 border-[#E5E7EB] hover:border-[#5FC2BA] transition-all duration-300 disabled:opacity-50"
          >
            <span>
              {loading ? "Enregistrement..." : "Enregistrer la note"}
            </span>

            {!loading && (
              <span className="text-[#5FC2BA] text-2xl transition-transform duration-300 group-hover:translate-x-2">
                →
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FormateurProjectsPage;
import { useEffect, useState } from "react";
import {
  FiBookOpen,
  FiUser,
  FiCheckCircle,
  FiMessageSquare,
  FiDownload,
  FiVideo,
  FiSearch,
} from "react-icons/fi";
import api from "../../api/axios";

function FormateurEvaluatedProjectsPage() {
  const [evaluations, setEvaluations] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.title = "Projets évalués • CertiCMC";
  }, []);

  useEffect(() => {
    const loadEvaluatedProjects = async () => {
      try {
        const res = await api.get("/formateur/history");
        setEvaluations(res.data || []);
      } catch (error) {
        console.log(error);
      }
    };

    loadEvaluatedProjects();
  }, []);

  const formatText = (value) => {
    if (!value) return "-";
    return value.replaceAll("_", " ");
  };

  const fileUrl = (path) => {
    return path ? `http://127.0.0.1:8000/storage/${path}` : null;
  };

  const photoUrl = (photo) => {
    return photo
      ? `http://127.0.0.1:8000/storage/profile_photos/${photo}`
      : null;
  };

  const filteredEvaluations = evaluations.filter((evaluation) => {
    const title = evaluation.project?.titre?.toLowerCase() || "";
    return title.startsWith(search.toLowerCase());
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Projets évalués
        </h1>

        <p className="text-gray-500 mt-1">
          Consultez les projets que vous avez déjà évalués avec leurs ressources.
        </p>
      </div>

      <div className="relative border-b pb-3">
        <FiSearch className="absolute top-4 left-1 text-gray-400" />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par début du titre..."
          className="w-full bg-transparent border-b py-3 pl-10 pr-4 outline-none text-[#3B556D]"
        />
      </div>

      {filteredEvaluations.length === 0 ? (
        <div className="text-center text-gray-500 py-10 border-b">
          Aucun projet évalué trouvé.
        </div>
      ) : (
        <div>
          {filteredEvaluations.map((evaluation) => {
            const project = evaluation.project;
            const zipUrl = fileUrl(project?.project_zip_path);
            const videoUrl = fileUrl(project?.demo_video_path);
            const stagiairePhoto = photoUrl(project?.user?.profile_photo);

            return (
              <div key={evaluation.id} className="border-b py-7">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-3">
                    <h2 className="text-2xl font-bold text-[#3B556D] flex items-center gap-3">
                      <FiBookOpen className="text-[#5FC2BA]" />
                      {project?.titre || "-"}
                    </h2>

                    <p className="text-gray-500 mt-1 capitalize">
                      {formatText(project?.filiere)}
                    </p>
                  </div>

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
                          {project?.user?.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
                        </div>
                      )}

                      <p className="font-semibold text-[#3B556D]">
                        {project?.user?.full_name || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm flex items-center gap-2">
                      <FiCheckCircle className="text-[#5FC2BA]" />
                      Note donnée
                    </p>
                    <p className="font-semibold text-[#3B556D]">
                      {evaluation.note ?? "-"} /20
                    </p>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm">
                      Moyenne finale
                    </p>
                    <p className="font-semibold text-[#3B556D]">
                      {project?.moyenne ?? "-"} /20
                    </p>
                  </div>

                  <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-6">
                    {zipUrl ? (
                      <a
                        href={zipUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-3 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
                      >
                        <FiDownload className="text-[#5FC2BA] text-xl" />
                        ZIP
                        <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                          →
                        </span>
                      </a>
                    ) : (
                      <span className="text-gray-400">Aucun ZIP</span>
                    )}

                    {videoUrl ? (
                      <a
                        href={videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-3 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
                      >
                        <FiVideo className="text-[#5FC2BA] text-xl" />
                        Vidéo
                        <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                          →
                        </span>
                      </a>
                    ) : (
                      <span className="text-gray-400">Aucune vidéo</span>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid md:grid-cols-2 gap-6">
                  <div className="flex items-start gap-3">
                    <FiMessageSquare className="text-[#5FC2BA] mt-1" />
                    <div>
                      <p className="text-gray-500 text-sm">Votre commentaire</p>
                      <p className="text-[#3B556D] leading-7 break-words">
                        {evaluation.commentaire || "Aucun commentaire"}
                      </p>
                    </div>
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

export default FormateurEvaluatedProjectsPage;
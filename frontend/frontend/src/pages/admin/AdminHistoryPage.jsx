import { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  FiDownload,
  FiPlay,
  FiSearch,
  FiAward,
  FiUser,
  FiBookOpen,
} from "react-icons/fi";

function HistoryPage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.title = "Historique des évaluations • CertiCMC";
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/admin/history");
        setProjects(res.data || []);
      } catch (err) {
        console.log("History error:", err);
      }
    };

    load();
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

  const statusStyle = (status) => {
    if (status === "valide" || status === "termine") {
      return "bg-green-50 text-green-600 border-green-100";
    }

    if (status === "refuse") {
      return "bg-red-50 text-red-600 border-red-100";
    }

    return "bg-yellow-50 text-yellow-600 border-yellow-100";
  };

  const filteredProjects = projects.filter((project) => {
    const query = search.toLowerCase();

    return (
      project.titre?.toLowerCase().includes(query) ||
      project.user?.full_name?.toLowerCase().includes(query) ||
      project.filiere?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Historique des projets
        </h1>

        <p className="text-gray-500 mt-1">
          Consultez les projets finalisés, leurs moyennes et leurs ressources.
        </p>
      </div>

      <div className="border-b pb-5">
        <div className="relative">
          <FiSearch className="absolute top-4 left-1 text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par projet, stagiaire ou filière..."
            className="w-full bg-transparent border-b py-3 pl-10 pr-4 outline-none text-[#3B556D] focus:border-[#5FC2BA]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left border-b-2 border-[#3B556D]">
              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Projet
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Stagiaire
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Filière
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Statut
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Moyenne
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Ressources
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredProjects.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-16 text-center text-gray-500 border-b">
                  Aucun historique trouvé.
                </td>
              </tr>
            ) : (
              filteredProjects.map((project) => {
                const zipUrl = fileUrl(project.project_zip_path);
                const videoUrl = fileUrl(project.demo_video_path);
                const stagiairePhoto = photoUrl(project.user?.profile_photo);

                return (
                  <tr
                    key={project.id}
                    className="group border-b border-gray-200 hover:bg-[#5FC2BA]/5 transition"
                  >
                    <td className="py-6 pr-6">
                      <div className="flex items-start gap-3">
                        <FiBookOpen className="text-[#5FC2BA] mt-1" />

                        <div>
                          <p className="font-bold text-[#3B556D]">
                            {project.titre || "-"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-6 pr-6">
                      <div className="flex items-center gap-2">
                        {stagiairePhoto ? (
                          <img
                            src={stagiairePhoto}
                            alt="Profil"
                            className="w-9 h-9 object-cover rounded-full"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-[#5FC2BA]/20 text-[#3B556D] flex items-center justify-center font-bold">
                            {project.user?.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
                          </div>
                        )}

                        <span className="font-semibold text-[#3B556D]">
                          {project.user?.full_name || "-"}
                        </span>
                      </div>
                    </td>

                    <td className="py-6 pr-6 text-gray-600 capitalize">
                      {formatText(project.filiere)}
                    </td>

                    <td className="py-6 pr-6">
                      <span
                        className={`inline-flex items-center px-3 py-1 text-sm font-bold border ${statusStyle(
                          project.statut
                        )}`}
                      >
                        {formatText(project.statut)}
                      </span>
                    </td>

                    <td className="py-6 pr-6">
                      <span className="text-2xl font-black text-[#3B556D]">
                        {project.moyenne ?? "-"}
                      </span>

                      <span className="text-gray-400 font-semibold">
                        /20
                      </span>
                    </td>

                    <td className="py-6 pr-6">
                      <div className="flex items-center gap-3">
                        {zipUrl ? (
                          <a
                            href={zipUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Télécharger ZIP"
                            className="w-10 h-10 bg-[#3B556D] text-white flex items-center justify-center hover:bg-[#5FC2BA] transition"
                          >
                            <FiDownload />
                          </a>
                        ) : (
                          <span className="text-gray-300">ZIP</span>
                        )}

                        {videoUrl ? (
                          <a
                            href={videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Voir vidéo"
                            className="w-10 h-10 bg-[#5FC2BA] text-white flex items-center justify-center hover:bg-[#3B556D] transition"
                          >
                            <FiPlay />
                          </a>
                        ) : (
                          <span className="text-gray-300">Vidéo</span>
                        )}

                        {project.certificate?.pdf_path && (
                          <a
                            href={`http://127.0.0.1:8000/storage/${project.certificate.pdf_path}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Voir certificat"
                            className="w-10 h-10 bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-600 hover:text-white transition"
                          >
                            <FiAward />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default HistoryPage;
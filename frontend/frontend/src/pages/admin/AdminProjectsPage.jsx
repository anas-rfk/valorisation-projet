import { useEffect, useState } from "react";
import {
  FiSearch,
  FiEye,
  FiAward,
  FiBookOpen,
  FiUser,
  FiCheckCircle,
  FiDownload,
  FiVideo,
  FiTrash2,
  FiX,
  FiMessageSquare,
} from "react-icons/fi";
import api from "../../api/axios";

function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [filiere, setFiliere] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title = "Projets • CertiCMC";
  }, []);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await api.get("/projects");
        setProjects(res.data || []);
      } catch (error) {
        console.log(error);
        setMessage("Impossible de charger les projets.");
      }
    };

    loadProjects();
  }, []);

  const deleteProject = async (projectId) => {
    if (!window.confirm("Supprimer ce projet définitivement ?")) return;

    try {
      await api.delete(`/projects/${projectId}`);

      setProjects((prev) =>
        prev.filter((project) => project.id !== projectId)
      );

      setMessage("Projet supprimé avec succès.");
    } catch (error) {
      console.log(error);
      setMessage("Impossible de supprimer ce projet.");
    }
  };

  const filteredProjects = projects.filter((project) => {
    const query = search.toLowerCase();

    const matchSearch =
      project.titre?.toLowerCase().includes(query) ||
      project.user?.full_name?.toLowerCase().includes(query);

    const matchFiliere = filiere === "" || project.filiere === filiere;

    return matchSearch && matchFiliere;
  });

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

  const statusColor = (status) => {
    if (status === "valide" || status === "termine") return "text-green-600";
    if (status === "refuse") return "text-red-600";
    if (status === "en_evaluation") return "text-blue-600";
    return "text-yellow-600";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Gestion des projets
        </h1>

        <p className="text-gray-500 mt-1">
          Suivi des projets, évaluations, ressources, moyennes et certificats.
        </p>
      </div>

      {message && (
        <div className="bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3">
          {message}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-5 border-b pb-6">
        <div className="relative md:col-span-2">
          <FiSearch className="absolute top-4 left-1 text-gray-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par projet ou stagiaire..."
            className="w-full border-b py-3 pl-10 pr-4 outline-none bg-transparent"
          />
        </div>

        <select
          value={filiere}
          onChange={(e) => setFiliere(e.target.value)}
          className="w-full border-b py-3 outline-none bg-transparent text-[#3B556D]"
        >
          <option value="">Toutes les filières</option>
          <option value="intelligence_artificielle">
            Intelligence Artificielle
          </option>
          <option value="developpement_digital">Développement Digital</option>
          <option value="design_digital">Design Digital</option>
          <option value="infrastructure_digital">Infrastructure Digital</option>
        </select>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="text-center text-gray-500 py-10 border-b">
          Aucun projet trouvé.
        </div>
      ) : (
        <div>
          {filteredProjects.map((project) => {
            const zipUrl = fileUrl(project.project_zip_path);
            const videoUrl = fileUrl(project.demo_video_path);
            const stagiairePhoto = photoUrl(project.user?.profile_photo);

            return (
              <div key={project.id} className="border-b py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-3">
                    <h2 className="text-2xl font-bold text-[#3B556D] flex items-center gap-3">
                      <FiBookOpen className="text-[#5FC2BA]" />
                      {project.titre || "-"}
                    </h2>

                    <p className="text-gray-500 mt-1 capitalize">
                      {formatText(project.filiere)}
                    </p>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm flex items-center gap-2">
                      <FiUser className="text-[#5FC2BA]" />
                      Stagiaire
                    </p>

                    <div className="flex items-center gap-3 mt-1">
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

                      <p className="font-semibold text-[#3B556D]">
                        {project.user?.full_name || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm flex items-center gap-2">
                      <FiCheckCircle className="text-[#5FC2BA]" />
                      Statut
                    </p>

                    <p className={`font-semibold ${statusColor(project.statut)}`}>
                      {formatText(project.statut)}
                    </p>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-gray-500 text-sm">Moyenne finale</p>

                    <p className="font-semibold text-[#3B556D]">
                      {project.moyenne ?? "-"} /20
                    </p>
                  </div>

                  <div className="lg:col-span-3">
                    <div className="flex lg:justify-end">
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                        {zipUrl && (
                          <a
                            href={zipUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="group inline-flex items-center gap-2 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
                          >
                            <FiDownload className="text-[#5FC2BA]" />
                            ZIP
                            <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                              →
                            </span>
                          </a>
                        )}

                        {videoUrl && (
                          <a
                            href={videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="group inline-flex items-center gap-2 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
                          >
                            <FiVideo className="text-[#5FC2BA]" />
                            Vidéo
                            <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                              →
                            </span>
                          </a>
                        )}

                        {project.certificate?.pdf_path && (
                          <a
                            href={`http://127.0.0.1:8000/storage/${project.certificate.pdf_path}`}
                            target="_blank"
                            rel="noreferrer"
                            className="group inline-flex items-center gap-2 text-green-600 font-bold border-b border-transparent hover:border-green-500 transition pb-1"
                          >
                            <FiAward />
                            Certificat
                            <span className="group-hover:translate-x-1 transition">
                              →
                            </span>
                          </a>
                        )}

                        <button
                          onClick={() => setSelectedProject(project)}
                          className="group inline-flex items-center gap-2 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
                        >
                          <FiEye className="text-[#5FC2BA]" />
                          Détails
                          <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                            →
                          </span>
                        </button>

                        <button
                          onClick={() => deleteProject(project.id)}
                          className="group inline-flex items-center gap-2 text-red-600 font-bold border-b border-transparent hover:border-red-500 transition pb-1 col-span-2 lg:col-span-1"
                        >
                          <FiTrash2 />
                          Supprimer
                          <span className="group-hover:translate-x-1 transition">
                            →
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-gray-500 text-sm">Évaluations</p>

                    <p className="text-[#3B556D] leading-7">
                      {project.evaluations?.length || 0} formateur(s) affecté(s)
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedProject && (
        <ProjectDetailsModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          formatText={formatText}
          fileUrl={fileUrl}
          photoUrl={photoUrl}
        />
      )}
    </div>
  );
}

function ProjectDetailsModal({ project, onClose, formatText, fileUrl, photoUrl }) {
  const zipUrl = fileUrl(project.project_zip_path);
  const videoUrl = fileUrl(project.demo_video_path);
  const stagiairePhoto = photoUrl(project.user?.profile_photo);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#3B556D]">
            Détails du projet
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 text-2xl hover:text-red-500"
          >
            <FiX />
          </button>
        </div>

        <div className="border-b pb-5 mb-5">
          <p className="text-gray-500">Projet</p>

          <h3 className="text-2xl font-bold text-[#3B556D]">
            {project.titre || "-"}
          </h3>

          <div className="flex items-center gap-3 mt-3">
            {stagiairePhoto ? (
              <img
                src={stagiairePhoto}
                alt="Profil"
                className="w-11 h-11 object-cover rounded-full"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-[#5FC2BA]/20 text-[#3B556D] flex items-center justify-center font-bold">
                {project.user?.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
              </div>
            )}

            <p className="text-gray-500">
              Stagiaire :{" "}
              <span className="font-bold text-[#3B556D]">
                {project.user?.full_name || "-"}
              </span>
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 border-b pb-5 mb-5">
          <Info label="Filière" value={formatText(project.filiere)} />
          <Info label="Type" value={formatText(project.type)} />
          <Info label="Statut" value={formatText(project.statut)} />
          <Info label="Moyenne" value={`${project.moyenne ?? "-"} /20`} />
          <Info
            label="Certificat"
            value={project.certificate ? "Généré" : "Non généré"}
          />
          <Info
            label="Évaluateurs"
            value={`${project.evaluations?.length || 0} formateur(s)`}
          />
        </div>

        <div className="border-b pb-5 mb-5">
          <p className="text-gray-500 text-sm">Description</p>

          <p className="text-[#3B556D] leading-7 break-words mt-1">
            {project.description || "Aucune description."}
          </p>
        </div>

        <div className="border-b pb-5 mb-5">
          <h3 className="text-xl font-bold text-[#3B556D] mb-4">
            Ressources
          </h3>

          <div className="flex flex-wrap gap-8">
            {zipUrl ? (
              <a
                href={zipUrl}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
              >
                <FiDownload className="text-[#5FC2BA]" />
                Télécharger le ZIP
                <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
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
                className="group inline-flex items-center gap-3 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition pb-1"
              >
                <FiVideo className="text-[#5FC2BA]" />
                Ouvrir la vidéo
                <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                  →
                </span>
              </a>
            ) : (
              <span className="text-gray-400">Aucune vidéo</span>
            )}

            {project.certificate?.pdf_path && (
              <a
                href={`http://127.0.0.1:8000/storage/${project.certificate.pdf_path}`}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 text-green-600 font-bold border-b border-transparent hover:border-green-500 transition pb-1"
              >
                <FiAward />
                Voir certificat
                <span className="group-hover:translate-x-1 transition">
                  →
                </span>
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-[#3B556D] mb-4">
            Évaluations
          </h3>

          {project.evaluations?.length === 0 ? (
            <p className="text-gray-500">Aucune évaluation.</p>
          ) : (
            <div>
              {project.evaluations?.map((evaluation) => {
                const formateurPhoto = photoUrl(evaluation.formateur?.profile_photo);

                return (
                  <div key={evaluation.id} className="border-b py-5">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="border-b pb-4">
                        <p className="text-gray-500 text-sm">Formateur</p>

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

                          <p className="font-semibold text-[#3B556D] break-words">
                            {evaluation.formateur?.full_name || "-"}
                          </p>
                        </div>
                      </div>

                      <Info
                        label="Note"
                        value={
                          evaluation.note !== null
                            ? `${evaluation.note} /20`
                            : "Non noté"
                        }
                      />

                      <Info
                        label="Statut"
                        value={evaluation.is_completed ? "Évalué" : "En attente"}
                      />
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
        </div>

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

function Info({ label, value }) {
  return (
    <div className="border-b pb-4">
      <p className="text-gray-500 text-sm">{label}</p>

      <p className="font-semibold text-[#3B556D] mt-1 break-words">
        {value || "-"}
      </p>
    </div>
  );
}

export default AdminProjectsPage;
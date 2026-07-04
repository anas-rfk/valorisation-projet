import { useEffect, useState } from "react";
import {
  FiUpload,
  FiFolder,
  FiPlus,
  FiSearch,
  FiTool,
  FiEye,
  FiX,
  FiDownload,
  FiVideo,
  FiMessageSquare,
  FiUser,
} from "react-icons/fi";
import api from "../../api/axios";

function StagiaireProjectsPage() {
  useEffect(() => {
    document.title = "Mes Projets • CertiCMC";
  }, []);

  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [outilsError, setOutilsError] = useState("");

  const [form, setForm] = useState({
    titre: "",
    description: "",
    outils: "",
    type: "individuel",
    filiere: "",
    project_zip: null,
    demo_video: null,
  });

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await api.get("/stagiaire/projects");

        const uniqueProjects = Array.from(
          new Map((res.data || []).map((p) => [p.id, p])).values()
        );

        setProjects(uniqueProjects);
      } catch (error) {
        console.log(error);
      }
    };

    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const res = await api.get("/stagiaire/projects");

      const uniqueProjects = Array.from(
        new Map((res.data || []).map((p) => [p.id, p])).values()
      );

      setProjects(uniqueProjects);
    } catch (error) {
      console.log(error);
    }
  };

  const formatText = (value) => {
    if (!value) return "-";
    return value.replaceAll("_", " ");
  };

  const formatStatus = (status) => {
    const labels = {
      en_attente_affectation: "En attente d'affectation",
      en_evaluation: "En évaluation",
      valide: "Validé",
      refuse: "Refusé",
      generation_certificat: "Génération certificat",
      termine: "Terminé",
    };

    return labels[status] || "En attente";
  };

  const getStatusStyle = (status) => {
    if (status === "valide" || status === "termine") {
      return "text-green-600";
    }

    if (status === "refuse") {
      return "text-red-600";
    }

    if (status === "en_evaluation") {
      return "text-blue-600";
    }

    return "text-yellow-600";
  };

  const photoUrl = (photo) => {
    return photo
      ? `http://127.0.0.1:8000/storage/profile_photos/${photo}`
      : null;
  };

  const handleOutilsChange = (e) => {
    const value = e.target.value;

    if (/[;|\\/]/.test(value)) {
      setOutilsError("Séparez les outils uniquement avec des virgules (,)");
    } else {
      setOutilsError("");
    }

    setForm({ ...form, outils: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (loadingSubmit) return;

    if (outilsError) {
      setMessage("Veuillez corriger le champ Outils.");
      return;
    }

    const data = new FormData();

    Object.keys(form).forEach((key) => {
      if (form[key] !== null && form[key] !== "") {
        data.append(key, form[key]);
      }
    });

    try {
      setLoadingSubmit(true);

      const res = await api.post("/projects", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(res.data.message || "Projet déposé avec succès.");
      setShowForm(false);

      setForm({
        titre: "",
        description: "",
        outils: "",
        type: "individuel",
        filiere: "",
        project_zip: null,
        demo_video: null,
      });

      setOutilsError("");

      await loadProjects();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Impossible de déposer le projet."
      );
    } finally {
      setLoadingSubmit(false);
    }
  };

  const filteredProjects = projects.filter((project) => {
    if (search.trim() === "") return true;
    return project.titre?.toLowerCase().startsWith(search.toLowerCase());
  });

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-[#3B556D]">Mes projets</h1>
          <p className="text-gray-500 mt-1">
            Déposez vos projets et suivez leur statut.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="group inline-flex items-center gap-4 bg-[#3B556D] text-white px-7 py-4 font-bold hover:bg-[#5FC2BA] transition"
        >
          <span className="text-xl">
            <FiPlus />
          </span>

          <span>{showForm ? "Fermer le formulaire" : "Déposer un projet"}</span>

          <span className="text-xl group-hover:translate-x-1 transition">
            →
          </span>
        </button>
      </div>

      {message && (
        <div className="bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3">
          {message}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-6 border-b pb-10">
          <h2 className="text-2xl font-bold text-[#3B556D]">
            Nouveau projet
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            <input
              value={form.titre}
              placeholder="Titre du projet"
              className="border-b p-3 outline-none bg-transparent"
              onChange={(e) => setForm({ ...form, titre: e.target.value })}
            />

            <select
              value={form.filiere}
              className="border-b p-3 outline-none bg-transparent"
              onChange={(e) => setForm({ ...form, filiere: e.target.value })}
            >
              <option value="">Choisir une filière</option>
              <option value="intelligence_artificielle">
                Intelligence Artificielle
              </option>
              <option value="developpement_digital">
                Développement Digital
              </option>
              <option value="design_digital">Design Digital</option>
              <option value="infrastructure_digital">
                Infrastructure Digital
              </option>
            </select>

            <div>
              <input
                value={form.outils}
                placeholder="Outils utilisés"
                className="w-full border-b p-3 outline-none bg-transparent"
                onChange={handleOutilsChange}
              />

              <p className="text-xs text-gray-500 mt-1">
                Exemple : React, Laravel, MySQL
              </p>

              {outilsError && (
                <p className="text-red-500 text-sm mt-1">{outilsError}</p>
              )}
            </div>

            <select
              value={form.type}
              className="border-b p-3 outline-none bg-transparent"
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value,
                })
              }
            >
              <option value="individuel">Individuel</option>
              <option value="groupe">Groupe</option>
            </select>

            <textarea
              value={form.description}
              placeholder="Description du projet"
              className="md:col-span-2 border-b p-3 min-h-32 outline-none bg-transparent"
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <div className="md:col-span-2 grid md:grid-cols-2 gap-6">
              <label className="cursor-pointer border-b p-4">
                <h3 className="font-bold text-[#3B556D]">📦 Fichier ZIP</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {form.project_zip
                    ? form.project_zip.name
                    : "Choisir un fichier .zip"}
                </p>

                <input
                  type="file"
                  accept=".zip"
                  className="hidden"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      project_zip: e.target.files[0],
                    })
                  }
                />
              </label>

              <label className="cursor-pointer border-b p-4">
                <h3 className="font-bold text-[#3B556D]">
                  🎥 Vidéo explicative
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {form.demo_video
                    ? form.demo_video.name
                    : "Choisir une vidéo"}
                </p>

                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      demo_video: e.target.files[0],
                    })
                  }
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingSubmit}
            className={`group inline-flex items-center gap-4 bg-[#5FC2BA] text-white px-7 py-4 font-bold hover:bg-[#3B556D] transition ${
              loadingSubmit ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            <span className="text-xl">
              <FiUpload />
            </span>

            <span>
              {loadingSubmit ? "Envoi en cours..." : "Envoyer le projet"}
            </span>

            {!loadingSubmit && (
              <span className="text-xl group-hover:translate-x-1 transition">
                →
              </span>
            )}
          </button>
        </form>
      )}

      <div className="relative">
        <FiSearch className="absolute top-4 left-4 text-gray-400" />

        <input
          type="text"
          placeholder="Rechercher par début du titre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border-b py-3 pl-12 pr-4 outline-none bg-transparent"
        />
      </div>

      <div>
        {filteredProjects.length === 0 ? (
          <div className="text-center text-gray-500 py-10">
            Aucun projet trouvé.
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div key={project.id} className="border-b py-6 flex flex-col gap-4">
              <div className="flex justify-between items-start gap-6">
                <div>
                  <h3 className="text-2xl font-bold text-[#3B556D] flex items-center gap-3">
                    <FiFolder />
                    {project.titre}
                  </h3>

                  <p className="text-gray-500 mt-1 capitalize">
                    {project.type}
                  </p>
                </div>

                <div className="flex items-center gap-5">
                  <span className={`font-bold ${getStatusStyle(project.statut)}`}>
                    {formatStatus(project.statut)}
                  </span>

                  <button
                    onClick={() => setSelectedProject(project)}
                    className="group flex items-center gap-3 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition"
                    title="Voir les détails"
                  >
                    <FiEye className="text-[#5FC2BA] text-xl" />
                    <span>Voir</span>
                    <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                      →
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Filière</p>
                  <p className="font-semibold text-[#3B556D] capitalize">
                    {formatText(project.filiere)}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Moyenne</p>
                  <p className="font-semibold text-[#3B556D]">
                    {project.moyenne ?? "--"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 flex items-center gap-2">
                    <FiTool />
                    Outils
                  </p>
                  <p className="font-semibold text-[#3B556D]">
                    {project.outils || "Non renseigné"}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedProject && (
        <ProjectDetailsModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          formatText={formatText}
          formatStatus={formatStatus}
          photoUrl={photoUrl}
        />
      )}
    </div>
  );
}

function ProjectDetailsModal({ project, onClose, formatText, formatStatus, photoUrl }) {
  const zipUrl = project?.project_zip_path
    ? `http://127.0.0.1:8000/storage/${project.project_zip_path}`
    : null;

  const videoUrl = project?.demo_video_path
    ? `http://127.0.0.1:8000/storage/${project.demo_video_path}`
    : null;

  const evaluations = project?.evaluations || [];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="uppercase tracking-[0.25em] text-[#5FC2BA] text-xs font-bold mb-2">
              Détails du projet
            </p>

            <h2 className="text-3xl font-bold text-[#3B556D]">
              {project?.titre || "-"}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-red-500 transition"
          >
            <FiX />
          </button>
        </div>

        <div className="border-b pb-6 mb-6">
          <p className="text-gray-500 text-sm mb-2">Description</p>
          <p className="text-[#3B556D] leading-7 break-words">
            {project?.description || "Aucune description."}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 border-b pb-6 mb-6 text-sm">
          <Info label="Filière" value={formatText(project?.filiere)} />
          <Info label="Type" value={formatText(project?.type)} />
          <Info label="Statut" value={formatStatus(project?.statut)} />
          <Info label="Outils" value={project?.outils || "Non renseigné"} />
          <Info label="Moyenne" value={`${project?.moyenne ?? "--"} /20`} />
        </div>

        <div className="border-b pb-6 mb-6">
          <h3 className="text-2xl font-bold text-[#3B556D] mb-4">
            Ressources du projet
          </h3>

          <div className="flex flex-wrap gap-8">
            {zipUrl ? (
              <a
                href={zipUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition"
              >
                <FiDownload className="text-[#5FC2BA] text-xl" />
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
                className="group flex items-center gap-3 text-[#3B556D] font-bold border-b border-transparent hover:border-[#5FC2BA] transition"
              >
                <FiVideo className="text-[#5FC2BA] text-xl" />
                Ouvrir la vidéo
                <span className="text-[#5FC2BA] group-hover:translate-x-1 transition">
                  →
                </span>
              </a>
            ) : (
              <span className="text-gray-400">Aucune vidéo</span>
            )}
          </div>

          {videoUrl && (
            <video controls className="w-full mt-6 max-h-[350px] bg-black">
              <source src={videoUrl} type="video/mp4" />
            </video>
          )}
        </div>

        <div>
          <h3 className="text-2xl font-bold text-[#3B556D] mb-4">
            Évaluations des formateurs
          </h3>

          {evaluations.length === 0 ? (
            <p className="text-gray-500 border-b pb-5">
              Aucune évaluation disponible pour le moment.
            </p>
          ) : (
            <div>
              {evaluations.map((evaluation) => {
                const formateurPhoto = photoUrl(evaluation.formateur?.profile_photo);

                return (
                  <div key={evaluation.id} className="border-b py-5">
                    <div className="grid md:grid-cols-3 gap-5">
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

                        <p className="font-semibold text-[#3B556D]">
                          {evaluation.is_completed ? "Évalué" : "En attente"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-start gap-3">
                      <FiMessageSquare className="text-[#5FC2BA] mt-1" />

                      <div>
                        <p className="text-gray-500 text-sm">Commentaire</p>

                        <p className="text-[#3B556D] leading-7 break-words">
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
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="border-b pb-3">
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="font-semibold text-[#3B556D] mt-1 break-words">
        {value || "-"}
      </p>
    </div>
  );
}

export default StagiaireProjectsPage;
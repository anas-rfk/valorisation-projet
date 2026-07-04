import { useEffect, useState } from "react";
import { FiCheckCircle, FiClock } from "react-icons/fi";
import api from "../../api/axios";

function StagiaireProgressPage() {
  useEffect(() => {
    document.title = "Avancement de l’évaluation • CertiCMC";
  }, []);

  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await api.get("/stagiaire/projects");
        setProjects(res.data || []);
      } catch (error) {
        console.log(error);
      }
    };

    loadProjects();
  }, []);

  const steps = [
    { key: "depose", label: "Projet déposé" },
    { key: "affectation", label: "Affectation des formateurs" },
    { key: "evaluation", label: "Évaluation par 3 formateurs" },
    { key: "certificat", label: "Génération certificat" },
    { key: "termine", label: "Terminé" },
  ];

  const isDone = (project, step) => {
    if (step.key === "depose") {
      return true;
    }

    if (step.key === "affectation") {
      return [
        "en_evaluation",
        "valide",
        "refuse",
        "generation_certificat",
        "termine",
      ].includes(project.statut);
    }

    if (step.key === "evaluation") {
      return ["valide", "refuse", "generation_certificat", "termine"].includes(
        project.statut
      );
    }

    if (step.key === "certificat") {
      return (
        project.statut === "generation_certificat" ||
        project.statut === "termine" ||
        project.certificate
      );
    }

    if (step.key === "termine") {
      return project.statut === "termine" || project.certificate?.pdf_path;
    }

    return false;
  };

  const formatStatus = (status) => {
    const labels = {
      en_attente_affectation: "En attente d’affectation",
      en_evaluation: "En évaluation",
      valide: "Validé",
      refuse: "Refusé",
      generation_certificat: "Génération du certificat",
      termine: "Terminé",
    };

    return labels[status] || status;
  };

  const getProgress = (project) => {
    const doneSteps = steps.filter((step) => isDone(project, step)).length;
    return Math.round((doneSteps / steps.length) * 100);
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Avancement de l’évaluation
        </h1>

        <p className="text-gray-500 mt-1">
          Suivez les étapes de traitement de vos projets.
        </p>
      </div>

      <div>
        {projects.length === 0 ? (
          <div className="text-center text-gray-500 py-10 border-b">
            Aucun projet déposé pour le moment.
          </div>
        ) : (
          projects.map((project) => {
            const progress = getProgress(project);

            return (
              <div key={project.id} className="border-b py-8">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-7">
                  <div>
                    <h2 className="text-2xl font-bold text-[#3B556D]">
                      {project.titre}
                    </h2>

                    <p className="text-gray-500 mt-1">
                      Statut actuel :{" "}
                      <span className="font-bold text-[#3B556D]">
                        {formatStatus(project.statut)}
                      </span>
                    </p>
                  </div>

                  <div className="text-left lg:text-right">
                    <p className="text-sm uppercase tracking-[0.25em] text-gray-400 font-bold">
                      Progression
                    </p>

                    <p className="text-4xl font-black text-[#5FC2BA]">
                      {progress}%
                    </p>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute left-0 right-0 top-6 h-[2px] bg-gray-200" />

                  <div
                    className="absolute left-0 top-6 h-[2px] bg-[#5FC2BA] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />

                  <div className="relative grid md:grid-cols-5 gap-6">
                    {steps.map((step, index) => {
                      const done = isDone(project, step);

                      return (
                        <div key={step.key} className="relative">
                          <div
                            className={`w-12 h-12 flex items-center justify-center border-2 bg-[#F7F9FC] ${
                              done
                                ? "border-[#5FC2BA] text-[#5FC2BA]"
                                : "border-gray-300 text-gray-400"
                            }`}
                          >
                            {done ? <FiCheckCircle /> : <FiClock />}
                          </div>

                          <p
                            className={`mt-4 text-sm font-bold leading-5 ${
                              done ? "text-[#3B556D]" : "text-gray-400"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}. {step.label}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            {done ? "Étape complétée" : "En attente"}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default StagiaireProgressPage;
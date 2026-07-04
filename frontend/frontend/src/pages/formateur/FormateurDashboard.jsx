import { useEffect, useState } from "react";
import {
  FiUsers,
  FiCheckCircle,
  FiAward,
  FiXCircle,
  FiClock,
} from "react-icons/fi";

import api from "../../api/axios";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
} from "recharts";

function FormateurDashboard() {
  useEffect(() => {
    document.title = "Dashboard Formateur • CertiCMC";
}, []);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get("/formateur/stats");
        setStats(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    loadStats();
  }, []);

  if (!stats) return <p>Chargement...</p>;

  const evaluationData = stats.evaluations_by_day || [
    { name: "S1", value: 2 },
    { name: "S2", value: 5 },
  ];

  const statusData = [
    { name: "Validés", value: stats.projects_valides || 0 },
    { name: "Refusés", value: stats.projects_refuses || 0 },
    { name: "En attente", value: stats.projects_en_attente || 0 },
    { name: "Évaluation", value: stats.projects_en_evaluation || 0 },
  ];

 const performanceData = stats.stagiaires_performance || [];
  

  const statusColors = ["#5FC2BA", "#EF4444", "#F59E0B", "#3B556D"];
  const barColors = ["#5FC2BA", "#3B556D", "#A7E3DF", "#F59E0B", "#EF4444"];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-[#3B556D] mb-2">
          Dashboard formateur
        </h1>

        <p className="text-gray-500">
          Vue globale sur vos projets et évaluations.
        </p>
      </div>

      <div className="bg-white border border-gray-200 p-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          <KPI icon={<FiUsers />} label="Stagiaires (ma filière)" value={stats.stagiaires_filiere} />
          <KPI icon={<FiCheckCircle />} label="Évaluations faites" value={stats.evaluations_count} />
          <KPI icon={<FiAward />} label="Certificats générés" value={stats.certificats_count} />
          <KPI icon={<FiXCircle />} label="Projets refusés" value={stats.projects_refuses} />
          <KPI icon={<FiClock />} label="En attente évaluation" value={stats.projects_en_attente} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold mb-2 text-[#3B556D]">
            Évolution des évaluations
          </h2>

          <p className="text-sm text-gray-500 mb-4">
            Axe X : période / semaine — Axe Y : nombre d’évaluations.
          </p>

          <ResponsiveContainer width="100%" height={330}>
            <LineChart data={evaluationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                label={{
                  value: "Période",
                  position: "insideBottom",
                  offset: -5,
                }}
              />
              <YAxis
                allowDecimals={false}
                label={{
                  value: "Nombre d’évaluations",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                name="Évaluations"
                stroke="#5FC2BA"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold mb-2 text-[#3B556D]">
            Répartition des statuts projets
          </h2>

          <p className="text-sm text-gray-500 mb-4">
            Chaque couleur représente un statut : validé, refusé, attente ou évaluation.
          </p>

          <ResponsiveContainer width="100%" height={330}>
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                outerRadius={110}
                label
              >
                {statusData.map((item, index) => (
                  <Cell key={index} fill={statusColors[index]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-gray-200 p-6">
        <h2 className="text-xl font-bold mb-2 text-[#3B556D]">
          Performance des stagiaires
        </h2>

        <p className="text-sm text-gray-500 mb-4">
          Axe X : stagiaires — Axe Y : moyenne obtenue sur 20.
        </p>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart
              data={performanceData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 40,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                interval={0}
                label={{
                  value: "Stagiaires",
                  position: "insideBottom",
                  offset: -5,
                }}
              />

              <YAxis
                domain={[0, 20]}
                label={{
                  value: "Moyenne /20",
                  angle: -90,
                  position: "insideLeft",
                }}
              />

              <Tooltip />

              <Bar
                dataKey="moyenne"
                name="Moyenne /20"
                maxBarSize={180}      // ← largeur maximale
                radius={[8, 8, 0, 0]} // ← coins arrondis
              >
                {performanceData.map((item, index) => (
                  <Cell
                    key={index}
                    fill={barColors[index % barColors.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
      </div>
    </div>
  );
}

function KPI({ icon, label, value }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-[#5FC2BA] text-2xl">{icon}</div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-[#3B556D]">
        {value ?? 0}
      </p>
    </div>
  );
}

export default FormateurDashboard;
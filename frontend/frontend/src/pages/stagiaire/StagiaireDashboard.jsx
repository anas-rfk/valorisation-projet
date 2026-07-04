import { useEffect, useState } from "react";
import {
  FiFolder,
  FiAward,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import api from "../../api/axios";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

function StagiaireDashboard() {

  useEffect(() => {
    document.title = "Dashboard Stagiaire • CertiCMC";
}, []);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get("/stagiaire/stats");
        setStats(res.data);
      } catch (error) {
        console.log(error);
      }
    };

    loadStats();
  }, []);

  if (!stats) {
    return (
      <div className="text-center text-gray-500 mt-10 text-xl">
        Chargement du dashboard...
      </div>
    );
  }

  const statusData = [
    { name: "Validés", value: stats.validated_projects || 0 },
    { name: "Refusés", value: stats.refused_projects || 0 },
    {
      name: "En attente",
      value:
        (stats.total_projects || 0) -
        (stats.validated_projects || 0) -
        (stats.refused_projects || 0),
    },
  ];

  const globalData = [
    { name: "Projets", value: stats.total_projects || 0 },
    { name: "Validés", value: stats.validated_projects || 0 },
    { name: "Refusés", value: stats.refused_projects || 0 },
    { name: "Certificats", value: stats.total_certificates || 0 },
  ];

  const colors = ["#5FC2BA", "#EF4444", "#F59E0B"];

  return (
    <div className="space-y-10 p-6 bg-[#F7F9FC] min-h-screen">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Dashboard stagiaire
        </h1>

        <p className="text-gray-500 mt-1">
          Vue globale sur vos projets, validations et certificats.
        </p>
      </div>

      {/* KPI SANS CARDS */}
      <div className="bg-white border border-gray-200 p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <KPI icon={<FiFolder />} label="Mes projets" value={stats.total_projects} />
          <KPI icon={<FiCheckCircle />} label="Validés" value={stats.validated_projects} />
          <KPI icon={<FiXCircle />} label="Refusés" value={stats.refused_projects} />
          <KPI icon={<FiAward />} label="Certificats" value={stats.total_certificates} />
        </div>
      </div>

      {/* GRAPHIQUES */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-[#3B556D] mb-2">
            Répartition des projets
          </h2>

          <p className="text-sm text-gray-500 mb-5">
            Ce graphique montre les projets validés, refusés et en attente.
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
                  <Cell key={index} fill={colors[index]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-[#3B556D] mb-2">
            Résumé global
          </h2>

          <p className="text-sm text-gray-500 mb-5">
            Axe X : type d’information — Axe Y : nombre.
          </p>

          <ResponsiveContainer width="100%" height={330}>
            <BarChart data={globalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" name="Nombre" maxBarSize={70}>
                <Cell fill="#3B556D" />
                <Cell fill="#5FC2BA" />
                <Cell fill="#EF4444" />
                <Cell fill="#F59E0B" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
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

export default StagiaireDashboard;
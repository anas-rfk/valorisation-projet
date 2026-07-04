import { useEffect, useState } from "react";
import api from "../../api/axios";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  FiUsers,
  FiUserCheck,
  FiFolder,
  FiAward,
  FiClock,
} from "react-icons/fi";

function AdminDashboard() {

  useEffect(() => {
    document.title = "Dashboard Admin • CertiCMC";
  }, []);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    const loadUsers = async () => {
      try {
        const res = await api.get("/admin/users", {
          params: { per_page: 1000 },
        });
        setUsers(res.data.data || []);
      } catch (err) {
        console.log(err);
      }
    };

    loadStats();
    loadUsers();
  }, []);

  if (!stats) {
    return (
      <div className="text-center text-gray-500 mt-10 text-xl">
        Chargement du dashboard...
      </div>
    );
  }

  /* ================= EXPORTS EXCEL ================= */

  const exportFormateurs = () => {
    const data = users
      .filter((u) => u.role === "formateur")
      .map((u) => ({
        Nom: u.full_name,
        Email: u.email,
        Téléphone: u.phone,
        Filière: u.filiere || "-",
      }));

    downloadExcel(data, "formateurs.xlsx");
  };

  const exportStagiaires = () => {
    const data = users
      .filter((u) => u.role === "stagiaire")
      .map((u) => ({
        Nom: u.full_name,
        Email: u.email,
        Téléphone: u.phone,
        Filière: u.filiere || "-",
      }));

    downloadExcel(data, "stagiaires.xlsx");
  };

  const exportAllUsers = () => {
    const data = users.map((u) => ({
      Nom: u.full_name,
      Email: u.email,
      Téléphone: u.phone,
      Rôle: u.role,
      Filière: u.filiere || "-",
    }));

    downloadExcel(data, "users.xlsx");
  };

  const downloadExcel = (data, fileName) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "data");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });

    saveAs(file, fileName);
  };

  /* ================= DATA ================= */

  const projectStatusData = [
    { name: "Validés", value: stats.projects_valides || 0 },
    { name: "Refusés", value: stats.projects_refuses || 0 },
    { name: "Évaluation", value: stats.projects_en_evaluation || 0 },
  ];

  const filiereData = [
    {
      name: "IA",
      projets: stats.filieres?.intelligence_artificielle?.projects || 0,
      stagiaires: stats.filieres?.intelligence_artificielle?.stagiaires || 0,
      formateurs: stats.filieres?.intelligence_artificielle?.formateurs || 0,
    },
    {
      name: "Dev",
      projets: stats.filieres?.developpement_digital?.projects || 0,
      stagiaires: stats.filieres?.developpement_digital?.stagiaires || 0,
      formateurs: stats.filieres?.developpement_digital?.formateurs || 0,
    },
    {
      name: "Design",
      projets: stats.filieres?.design_digital?.projects || 0,
      stagiaires: stats.filieres?.design_digital?.stagiaires || 0,
      formateurs: stats.filieres?.design_digital?.formateurs || 0,
    },
    {
      name: "Infra",
      projets: stats.filieres?.infrastructure_digital?.projects || 0,
      stagiaires: stats.filieres?.infrastructure_digital?.stagiaires || 0,
      formateurs: stats.filieres?.infrastructure_digital?.formateurs || 0,
    },
  ];

  return (
    <div className="space-y-10 p-6 bg-[#F7F9FC] min-h-screen">

      {/* TITLE */}
      <div className="mt-2 mb-8">
        <h2 className="text-4xl font-bold text-[#3B556D]">
          Dashboard administratif
        </h2>
      </div>

      {/* KPI GLOBAL */}
      <div className="bg-white border border-gray-200 p-8">
        <div className="grid grid-cols-2 md:grid-cols-7 gap-6 text-center">
          <KPI icon={<FiUsers />} label="Utilisateurs" value={stats.total_users} />
          <KPI icon={<FiUserCheck />} label="Stagiaires" value={stats.stagiaires} />
          <KPI icon={<FiUsers />} label="Formateurs" value={stats.formateurs} />
          <KPI icon={<FiFolder />} label="Projets" value={stats.projects} />
          <KPI icon={<FiClock />} label="Attente" value={stats.projects_en_attente_affectation} />
          <KPI icon={<FiClock />} label="Évaluation" value={stats.projects_en_evaluation} />
          <KPI icon={<FiAward />} label="Certifs" value={stats.certificats} />
        </div>
      </div>

      {/* GRAPHS */}
      <div className="grid lg:grid-cols-2 gap-8">

        <div className="bg-white border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-[#3B556D] mb-6">
            Projets par filière
          </h2>

          <ResponsiveContainer width="100%" height={380}>
            <BarChart data={filiereData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="projets" fill="#5FC2BA" />
              <Bar dataKey="stagiaires" fill="#3B556D" />
              <Bar dataKey="formateurs" fill="#A7E3DF" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-[#3B556D] mb-6">
            Statut des projets
          </h2>

          <ResponsiveContainer width="100%" height={380}>
            <PieChart>
              <Pie data={projectStatusData} dataKey="value" outerRadius={120}>
                <Cell fill="#5FC2BA" />
                <Cell fill="#EF4444" />
                <Cell fill="#3B556D" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* KPI FILIÈRES */}
      {/* KPI PAR FILIERE (NEW SECTION) */}
      <div className="bg-white border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-[#3B556D] mb-6">
          Ressources par filière
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">

          {filiereData.map((f, i) => (
            <div key={i} className="space-y-3">
              <p className="font-bold text-xl text-[#3B556D]">{f.name}</p>

              <p className="text-sm text-gray-500">Stagiaires</p>
              <p className="text-3xl font-bold text-[#3B556D]">
                {f.stagiaires}
              </p>

              <p className="text-sm text-gray-500 mt-3">Formateurs</p>
              <p className="text-3xl font-bold text-[#5FC2BA]">
                {f.formateurs}
              </p>
            </div>
          ))}

        </div>
      </div>

      {/* ================= EXPORT BUTTONS (BOTTOM ONLY) ================= */}
      <div className="flex justify-end gap-10 mt-8 flex-wrap">

        <button
          onClick={exportFormateurs}
          className="group inline-flex items-center gap-3 text-[#3B556D] font-bold text-base border-b-2 border-transparent hover:border-[#5FC2BA] transition py-3"
        >
          Export Formateurs
          <span className="text-[#5FC2BA] text-xl group-hover:translate-x-1 transition">
            →
          </span>
        </button>

        <button
          onClick={exportStagiaires}
          className="group inline-flex items-center gap-3 text-[#3B556D] font-bold text-base border-b-2 border-transparent hover:border-[#5FC2BA] transition py-3"
        >
          Export Stagiaires
          <span className="text-[#5FC2BA] text-xl group-hover:translate-x-1 transition">
            →
          </span>
        </button>

        <button
          onClick={exportAllUsers}
          className="group inline-flex items-center gap-3 text-[#3B556D] font-bold text-base border-b-2 border-transparent hover:border-[#5FC2BA] transition py-3"
        >
          Export Tous
          <span className="text-[#5FC2BA] text-xl group-hover:translate-x-1 transition">
            →
          </span>
        </button>

      </div>

    </div>
  );
}

/* KPI */
function KPI({ icon, label, value }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-[#5FC2BA] text-2xl">{icon}</div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-[#3B556D]">{value}</p>
    </div>
  );
}

export default AdminDashboard;
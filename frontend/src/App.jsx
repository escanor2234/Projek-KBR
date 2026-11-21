import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import Sidebar from "./components/Sidebar";
import EvaluatePage from "./components/EvaluatePage";
import DataPage from "./components/DataPage";

export default function App() {
  const [view, setView] = useState("evaluate");
  const [meta, setMeta] = useState(null);
  const [occupations, setOccupations] = useState([]);
  const [occupationCode, setOccupationCode] = useState("15-2051.00");
  const [occupation, setOccupation] = useState(null);
  const [competencies, setCompetencies] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [workstyles, setWorkstyles] = useState([]);
  const [workcontexts, setWorkcontexts] = useState([]);
  const [software, setSoftware] = useState([]);
  const [kinds, setKinds] = useState([]);
  const [selected, setSelected] = useState(new Map());
  const [covered, setCovered] = useState(new Set());
  const [results, setResults] = useState(null);
  const [courseName, setCourseName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [focusToken, setFocusToken] = useState(0);
  const [fuseki, setFuseki] = useState(null);

  const loadOccupation = useCallback(async (code, focus = false) => {
    setLoading(true);
    setError("");
    setResults(null);
    setSelected(new Map());
    setCovered(new Set());
    try {
      const data = await api.competencies(code);
      setOccupation(data.occupation);
      setCompetencies(data.competencies);
      setTasks(data.tasks || []);
      setWorkstyles(data.workstyles || []);
      setWorkcontexts(data.workcontexts || []);
      setSoftware(data.software || []);
      setKinds(data.meta.kinds);
      if (focus) setFocusToken((value) => value + 1);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [occupationData, status] = await Promise.all([
          api.occupations(),
          api.fusekiStatus().catch(() => ({ online: false })),
        ]);
        if (!active) return;
        setMeta(occupationData.meta);
        setOccupations(occupationData.occupations);
        setFuseki(status);
        const preferred =
          occupationData.occupations.find((item) => item.code === "15-2051.00") ||
          occupationData.occupations[0];
        if (preferred) {
          setOccupationCode(preferred.code);
          await loadOccupation(preferred.code);
        }
      } catch (problem) {
        if (active) setError(problem.message);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadOccupation]);

  const changeOccupation = (code) => {
    setOccupationCode(code);
    loadOccupation(code, true);
  };

  const evaluate = async (payload) => {
    const data = await api.evaluate(payload);
    setResults(data);
    return data;
  };

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="mark">KB</div>
          <div>
            <strong>KBR</strong>
            <small>Evaluasi Course O*NET</small>
          </div>
        </div>
        <div className="meta">
          <span className={`status ${fuseki?.online ? "online" : "offline"}`}>
            {fuseki?.online ? "Fuseki terhubung" : "Fuseki offline"}
          </span>
          <span>O*NET 31.0 · TBox SROIQ-D</span>
        </div>
      </header>

      <div className="shell">
        <Sidebar view={view} onNavigate={setView} meta={meta} />
        <main className="workspace">
          {view === "evaluate" ? (
            <EvaluatePage
              occupations={occupations}
              occupation={occupation}
              occupationCode={occupationCode}
              onOccupationChange={changeOccupation}
              competencies={competencies}
              tasks={tasks}
              workstyles={workstyles}
              workcontexts={workcontexts}
              software={software}
              kinds={kinds}
              selected={selected}
              setSelected={setSelected}
              covered={covered}
              setCovered={setCovered}
              results={results}
              courseName={courseName}
              setCourseName={setCourseName}
              loading={loading}
              error={error}
              onEvaluate={evaluate}
              focusToken={focusToken}
              onOpenElements={() => setView("data")}
            />
          ) : (
            <DataPage
              occupation={occupation}
              tasks={tasks}
              workstyles={workstyles}
              workcontexts={workcontexts}
              software={software}
              onBack={() => setView("evaluate")}
            />
          )}
        </main>
      </div>
    </>
  );
}

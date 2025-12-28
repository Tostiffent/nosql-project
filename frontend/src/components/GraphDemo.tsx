import React, { useEffect, useState } from "react";
import {
  Faculty,
  FacultyGraphData,
  fetchFacultyGraph
} from "../api";

interface GraphDemoProps {
  faculty: Faculty[];
  selectedFacultyId: string | null;
  onSelectFaculty: (id: string | null) => void;
}

const GraphDemo: React.FC<GraphDemoProps> = ({
  faculty,
  selectedFacultyId,
  onSelectFaculty
}) => {
  const [data, setData] = useState<FacultyGraphData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatSemester = (sem: unknown) => {
    if (sem && typeof sem === "object" && "low" in (sem as any)) {
      return (sem as any).low;
    }
    return sem as number | string;
  };

  useEffect(() => {
    const load = async () => {
      if (!selectedFacultyId) {
        setData(null);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const graph = await fetchFacultyGraph(selectedFacultyId);
        setData(graph);
      } catch (err) {
        setError("Failed to run graph query.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [selectedFacultyId]);

  return (
    <section className="grid-layout">
      <div className="card sidebar-card">
        <h2 className="card-title">Graph Query Demo</h2>
        <p className="card-text">
          This page runs a single Neo4j query to find all students connected to a faculty
          through the subjects they teach.
        </p>
        <label className="field-label" htmlFor="faculty-graph-select">
          Select faculty
        </label>
        <select
          id="faculty-graph-select"
          className="select-input"
          value={selectedFacultyId ?? ""}
          onChange={(e) =>
            onSelectFaculty(e.target.value || null)
          }
        >
          <option value="">Choose a faculty…</option>
          {faculty.map((f) => (
            <option key={f.facultyId} value={f.facultyId}>
              {f.name} ({f.department})
            </option>
          ))}
        </select>
        <p className="hint-text">
          You can show this along with the Cypher query in Neo4j Browser during viva.
        </p>
      </div>

      <div className="content-column">
        {loading && <p className="muted-text">Running query…</p>}
        {error && <p className="error-text">{error}</p>}

        {!loading && !data && (
          <p className="muted-text">
            Choose a faculty from the left to visualize their teaching network.
          </p>
        )}

        {data && (
          <>
            <div className="card profile-card">
              <h2 className="card-title">
                {data.faculty.name}
              </h2>
              <p className="card-text">
                Connected subjects:{" "}
                <strong>{data.subjects.length}</strong> • Connected students:{" "}
                <strong>{data.students.length}</strong>
              </p>
            </div>

            <div className="graph-layout card">
              <div className="graph-column">
                <h3 className="card-title">Subjects</h3>
                <ul className="graph-list">
                  {data.subjects.map((sub) => (
                    <li key={sub.subjectId} className="graph-node subject-node">
                      <span>{sub.name}</span>
                      <span className="tag">Sem {formatSemester(sub.semester)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="graph-column">
                <h3 className="card-title">Students</h3>
                <ul className="graph-list">
                  {data.students.map((s) => (
                    <li key={s.studentId} className="graph-node student-node">
                      <span>{s.name}</span>
                      <span className="tag">{s.usn}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="hint-text">
              This corresponds to the Cypher pattern:
              <code>
                {" MATCH (f:Faculty)-[:TEACHES]->(sub:Subject)<-[:ENROLLED_IN]-(s:Student) "}
              </code>
            </p>
          </>
        )}
      </div>
    </section>
  );
};

export default GraphDemo;



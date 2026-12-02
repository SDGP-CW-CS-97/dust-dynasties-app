import { useNavigate } from "react-router-dom";
// Grade select screen. Placeholder until Imako builds the real one.
function GradeSelect() {
    const navigate = useNavigate();

    const grades = [7, 8, 9];

    return (
        <div className="page">
            <h2>Choose your grade</h2>
            <p>Pick the grade you study in.</p>
            <div className="grade-row">
                {grades.map((grade) => (
                    <button key={grade} className="grade-card" onClick={() => navigate("/")}>
                        <span>{grade}</span>
                        Grade {grade}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default GradeSelect;

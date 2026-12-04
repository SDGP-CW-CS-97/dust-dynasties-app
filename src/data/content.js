// Loads Dinuthara's content sheets (the CSV files in the main project folder)
// and turns them into lists the chapter screens can use.
// To change the story or the questions, edit the CSV files. No code changes needed.
import chaptersCsv from "../../content sheet - Chapters.csv?raw";
import scenesCsv from "../../content sheet - Scenes.csv?raw";
import questionsCsv from "../../content sheet - Questions.csv?raw";

// Reads CSV text into a list of rows. Handles commas and line breaks inside "quotes".
function parseCsv(text) {
    // Excel sometimes adds an invisible mark at the very start of the file, remove it
    text = text.replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (inQuotes) {
            if (char === '"' && text[i + 1] === '"') {
                cell += '"';
                i++;
            } else if (char === '"') {
                inQuotes = false;
            } else {
                cell += char;
            }
        } else if (char === '"') {
            inQuotes = true;
        } else if (char === ",") {
            row.push(cell);
            cell = "";
        } else if (char === "\n" || char === "\r") {
            if (char === "\r" && text[i + 1] === "\n") i++;
            row.push(cell);
            rows.push(row);
            row = [];
            cell = "";
        } else {
            cell += char;
        }
    }
    row.push(cell);
    rows.push(row);

    // First row is the headings. Every other row becomes { heading: value }
    const [headings, ...data] = rows;
    return data
        .filter((r) => r.some((value) => value.trim() !== ""))
        .map((r) => Object.fromEntries(headings.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const chapterRows = parseCsv(chaptersCsv);
const sceneRows = parseCsv(scenesCsv);
const questionRows = parseCsv(questionsCsv);

// "TRUE" and "FALSE" look shouty on screen, show them as "True" and "False"
function niceText(text) {
    return /^(true|false)$/i.test(text) ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : text;
}

// One question, ready for the quiz screen
function toQuestion(row) {
    const options = ["a", "b", "c", "d"]
        .filter((letter) => row[letter])
        .map((letter) => ({ letter, text: niceText(row[letter]) }));

    // "a, b, c" becomes ["a", "b", "c"]
    const correct = row.correct.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);

    return {
        id: row.q_id,
        type: row.type, // "mcq", "true_false" or "pick_all"
        question: row.question_en,
        options,
        correct,
        explanation: row.explanation_en,
    };
}

// Every chapter with its scenes, and each scene with its dialogue and questions
export const chapters = chapterRows.map((chapter) => {
    const sceneIds = [...new Set(sceneRows.filter((s) => s.chapter_id === chapter.chapter_id).map((s) => s.scene_id))];

    return {
        id: chapter.chapter_id,
        grade: Number(chapter.grade),
        title: chapter.title,
        tier: chapter.tier,
        part: chapter.part,
        summary: chapter.summary,
        scenes: sceneIds.map((sceneId) => ({
            id: sceneId,
            lines: sceneRows
                .filter((s) => s.scene_id === sceneId)
                .sort((a, b) => Number(a.line_no) - Number(b.line_no))
                .map((s) => ({ speaker: s.speaker, text: s.line_en, notes: s.notes })),
            questions: questionRows.filter((q) => q.scene_id === sceneId).map(toQuestion),
        })),
    };
});

export function getChapter(id) {
    return chapters.find((chapter) => chapter.id === id);
}

export function chaptersForGrade(grade) {
    return chapters.filter((chapter) => chapter.grade === Number(grade));
}

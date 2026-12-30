import { test } from "node:test";
import assert from "node:assert/strict";
import { validateCurriculum } from "./check-content.mjs";

const body =
  "# Bài học\n" +
  [
    "Mục tiêu",
    "Hiểu nhanh",
    "Thực hành",
    "Kiểm tra kết quả",
    "Lỗi thường gặp",
    "Dọn dẹp",
    "Tài liệu",
  ]
    .map(
      (h) =>
        `## ${h}\n${"Giải thích một tình huống và kiểm tra kết quả. ".repeat(8)}\n`,
    )
    .join("\n") +
  "\nhttps://docs.aws.amazon.com/ec2/";
const lesson = {
  id: "01-1",
  title: "AWS",
  minutes: 10,
  kind: "concept",
  services: ["EC2"],
  prerequisites: [],
  quiz: {
    question: "Q?",
    options: ["A", "B", "C"],
    answer: 0,
    explanation: "Because.",
  },
};
const day = {
  day: 1,
  title: "First",
  summary: "Intro",
  track: "core",
  lessons: [lesson],
};
test("accepts complete content against an explicit small test curriculum", () => {
  assert.deepEqual(
    validateCurriculum([day], { "01-1": body }, { days: 1, lessonsPerDay: 1 }),
    [],
  );
});
test("rejects missing sections, bad prerequisites and invalid quiz options", () => {
  const invalid = {
    ...day,
    lessons: [
      {
        ...lesson,
        prerequisites: ["99-1"],
        quiz: { ...lesson.quiz, answer: 8 },
      },
    ],
  };
  const errors = validateCurriculum(
    [invalid],
    { "01-1": body.replace("## Dọn dẹp", "## Missing") },
    { days: 1, lessonsPerDay: 1 },
  );
  assert.ok(errors.some((e) => e.includes("Dọn dẹp")));
  assert.ok(errors.some((e) => e.includes("prerequisite")));
  assert.ok(errors.some((e) => e.includes("quiz")));
});
test("rejects duplicate IDs and missing lesson files", () => {
  const errors = validateCurriculum(
    [{ ...day, lessons: [lesson, lesson] }],
    {},
    { days: 1, lessonsPerDay: 2 },
  );
  assert.ok(errors.some((e) => e.includes("duplicate")));
  assert.ok(errors.some((e) => e.includes("Markdown")));
});

function extendedCurriculum() {
  const bodies = {};
  const days = Array.from({ length: 21 }, (_, index) => {
    const number = index + 1;
    return {
      ...day,
      day: number,
      track: number <= 12 ? "core" : "extension",
      lessons: Array.from({ length: 5 }, (_, order) => {
        const id = `${String(number).padStart(2, "0")}-${order + 1}`;
        bodies[id] = body;
        return { ...lesson, id };
      }),
    };
  });
  return { days, bodies };
}

test("accepts additional complete days without a fixed roadmap ceiling", () => {
  const { days, bodies } = extendedCurriculum();
  assert.deepEqual(validateCurriculum(days, bodies), []);
});

test("an extensible curriculum still rejects empty content and gaps", () => {
  assert.ok(validateCurriculum([], {}).length > 0);
  const { days, bodies } = extendedCurriculum();
  days.splice(19, 1);
  assert.ok(validateCurriculum(days, bodies).some((e) => e.includes("metadata")));
});

test("additional days still require five lessons and their Markdown", () => {
  const { days, bodies } = extendedCurriculum();
  delete bodies["21-5"];
  assert.ok(validateCurriculum(days, bodies).includes("21-5: missing Markdown"));
  days[20].lessons.pop();
  assert.ok(validateCurriculum(days, bodies).some((e) => e.includes("expected 5 lessons")));
});

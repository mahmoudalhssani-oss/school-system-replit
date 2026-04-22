export const ARABIC_TRANSLATIONS = {
  gender: {
    male: "ذكر",
    female: "أنثى",
  },
  attendance: {
    present: "حاضر",
    absent: "غائب",
    late: "متأخر",
    excused: "بعذر",
  },
  term: {
    first: "الفصل الأول",
    second: "الفصل الثاني",
    third: "الفصل الثالث",
    final: "النهائي",
  },
  activity: {
    enrollment: "تسجيل",
    grade: "درجة",
  }
};

export const translateGender = (val?: string | null) => val ? (ARABIC_TRANSLATIONS.gender[val as keyof typeof ARABIC_TRANSLATIONS.gender] || val) : "";
export const translateAttendance = (val?: string | null) => val ? (ARABIC_TRANSLATIONS.attendance[val as keyof typeof ARABIC_TRANSLATIONS.attendance] || val) : "";
export const translateTerm = (val?: string | null) => val ? (ARABIC_TRANSLATIONS.term[val as keyof typeof ARABIC_TRANSLATIONS.term] || val) : "";
export const translateActivity = (val?: string | null) => val ? (ARABIC_TRANSLATIONS.activity[val as keyof typeof ARABIC_TRANSLATIONS.activity] || val) : "";
export const translateGradeTerm = translateTerm;
export const translateGradeLevel = (n?: number | null) => (n != null ? `الصف ${n}` : "");
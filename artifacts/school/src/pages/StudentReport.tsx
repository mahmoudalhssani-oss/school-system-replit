import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useGetStudent } from "@workspace/api-client-react";
import { format } from "date-fns";
import { ArrowRight, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { translateAttendance, translateGradeTerm } from "@/lib/constants";

export default function StudentReport() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const studentId = parseInt(params.id || "0");

  const { data: student, isLoading } = useGetStudent(studentId, {
    query: { enabled: !!studentId },
  });

  useEffect(() => {
    document.body.classList.add("report-mode");
    return () => document.body.classList.remove("report-mode");
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="w-64 h-8" />
        <Skeleton className="w-full h-96" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <h2 className="text-xl font-bold">الطالب غير موجود</h2>
        <Button onClick={() => setLocation("/students")}>العودة لقائمة الطلاب</Button>
      </div>
    );
  }

  const grades = student.grades || [];
  const attendance = student.attendance || [];

  const totalGrades = grades.length;
  const avgPercent =
    totalGrades > 0
      ? grades.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / totalGrades
      : 0;

  const present = attendance.filter((a) => a.status === "present").length;
  const absent = attendance.filter((a) => a.status === "absent").length;
  const late = attendance.filter((a) => a.status === "late").length;
  const excused = attendance.filter((a) => a.status === "excused").length;
  const totalAttendance = attendance.length;
  const attendanceRate =
    totalAttendance > 0 ? ((present + late) / totalAttendance) * 100 : 0;

  // group grades by term
  const termGroups = grades.reduce<Record<string, typeof grades>>((acc, g) => {
    const key = g.term || "غير محدد";
    if (!acc[key]) acc[key] = [];
    acc[key].push(g);
    return acc;
  }, {});

  const overallGrade =
    avgPercent >= 90
      ? "ممتاز"
      : avgPercent >= 80
      ? "جيد جداً"
      : avgPercent >= 70
      ? "جيد"
      : avgPercent >= 60
      ? "مقبول"
      : "ضعيف";

  return (
    <div className="bg-muted/30 min-h-screen p-4 print:p-0 print:bg-white">
      <div className="max-w-4xl mx-auto space-y-4 print:max-w-none">
        <div className="flex items-center justify-between print:hidden">
          <Button variant="outline" onClick={() => setLocation(`/students/${studentId}`)}>
            <ArrowRight className="w-4 h-4 ml-2" />
            رجوع
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="w-4 h-4 ml-2" />
            طباعة التقرير
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow print:shadow-none print:rounded-none p-8 print:p-6 space-y-6 text-black">
          {/* Header */}
          <div className="flex items-start justify-between border-b-2 border-primary pb-4">
            <div>
              <h1 className="text-2xl font-bold">مدارس المستقبل</h1>
              <p className="text-sm text-gray-600 mt-1">بطاقة تقرير الطالب</p>
            </div>
            <div className="text-left text-sm text-gray-600">
              <p>تاريخ الإصدار</p>
              <p dir="ltr" className="font-medium">
                {format(new Date(), "yyyy/MM/dd")}
              </p>
            </div>
          </div>

          {/* Student info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <InfoBlock label="الاسم" value={`${student.firstName} ${student.lastName}`} />
            <InfoBlock label="الصف" value={`الصف ${student.gradeLevel}`} />
            <InfoBlock label="الجنس" value={student.gender === "male" ? "ذكر" : "أنثى"} />
            <InfoBlock
              label="تاريخ الميلاد"
              value={format(new Date(student.dateOfBirth), "yyyy/MM/dd")}
              ltr
            />
            <InfoBlock label="ولي الأمر" value={student.guardianName || "-"} />
            <InfoBlock label="هاتف ولي الأمر" value={student.guardianPhone || "-"} ltr />
            <InfoBlock label="رقم الهاتف" value={student.phone || "-"} ltr />
            <InfoBlock
              label="تاريخ التسجيل"
              value={format(new Date(student.enrollmentDate), "yyyy/MM/dd")}
              ltr
            />
          </div>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <SummaryStat label="المعدل العام" value={`${avgPercent.toFixed(1)}%`} accent />
            <SummaryStat label="التقدير" value={overallGrade} accent />
            <SummaryStat label="نسبة الحضور" value={`${attendanceRate.toFixed(1)}%`} accent />
          </div>

          {/* Grades by term */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold border-b pb-2">سجل الدرجات</h2>
            {Object.keys(termGroups).length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">لا توجد درجات مسجلة</p>
            ) : (
              Object.entries(termGroups).map(([term, list]) => {
                const termAvg =
                  list.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / list.length;
                return (
                  <div key={term}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{translateGradeTerm(term)}</h3>
                      <span className="text-sm text-gray-600">
                        المتوسط: {termAvg.toFixed(1)}%
                      </span>
                    </div>
                    <table className="w-full text-sm border border-gray-300">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="text-right p-2 border border-gray-300">المادة</th>
                          <th className="text-right p-2 border border-gray-300">الدرجة</th>
                          <th className="text-right p-2 border border-gray-300">من</th>
                          <th className="text-right p-2 border border-gray-300">النسبة</th>
                          <th className="text-right p-2 border border-gray-300">ملاحظات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {list.map((g) => {
                          const pct = (g.score / g.maxScore) * 100;
                          return (
                            <tr key={g.id}>
                              <td className="p-2 border border-gray-300 font-medium">
                                {g.subjectName}
                              </td>
                              <td className="p-2 border border-gray-300" dir="ltr">
                                {g.score}
                              </td>
                              <td className="p-2 border border-gray-300" dir="ltr">
                                {g.maxScore}
                              </td>
                              <td className="p-2 border border-gray-300">{pct.toFixed(1)}%</td>
                              <td className="p-2 border border-gray-300">{g.notes || "-"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })
            )}
          </div>

          {/* Attendance summary */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold border-b pb-2">ملخص الحضور</h2>
            <div className="grid grid-cols-4 gap-3 text-sm">
              <AttendStat label="حاضر" value={present} />
              <AttendStat label="غائب" value={absent} />
              <AttendStat label="متأخر" value={late} />
              <AttendStat label="بعذر" value={excused} />
            </div>
            {attendance.length > 0 && (
              <table className="w-full text-sm border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-right p-2 border border-gray-300">التاريخ</th>
                    <th className="text-right p-2 border border-gray-300">الفصل</th>
                    <th className="text-right p-2 border border-gray-300">الحالة</th>
                    <th className="text-right p-2 border border-gray-300">ملاحظات</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.slice(0, 20).map((a) => (
                    <tr key={a.id}>
                      <td className="p-2 border border-gray-300" dir="ltr">
                        {format(new Date(a.date), "yyyy/MM/dd")}
                      </td>
                      <td className="p-2 border border-gray-300">{a.className}</td>
                      <td className="p-2 border border-gray-300">
                        {translateAttendance(a.status)}
                      </td>
                      <td className="p-2 border border-gray-300">{a.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-3 gap-8 pt-12 text-sm text-center">
            <div>
              <div className="border-t border-gray-400 pt-2">توقيع المعلم</div>
            </div>
            <div>
              <div className="border-t border-gray-400 pt-2">توقيع ولي الأمر</div>
            </div>
            <div>
              <div className="border-t border-gray-400 pt-2">توقيع المدير</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoBlock({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div>
      <p className="text-gray-500 text-xs">{label}</p>
      <p className="font-medium mt-1" dir={ltr ? "ltr" : undefined} style={ltr ? { textAlign: "right" } : undefined}>
        {value}
      </p>
    </div>
  );
}

function SummaryStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      className={`rounded-lg p-4 text-center border ${
        accent ? "bg-primary/5 border-primary/30" : "bg-gray-50 border-gray-200"
      }`}
    >
      <p className="text-xs text-gray-600">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function AttendStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-gray-200 p-3 text-center bg-gray-50">
      <p className="text-xs text-gray-600">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

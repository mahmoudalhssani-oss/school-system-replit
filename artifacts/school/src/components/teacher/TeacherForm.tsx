import { useForm, type UseFormReturn, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const optStr = z.string().optional().or(z.literal(""));
const optInt = z.union([z.coerce.number().int().nonnegative(), z.literal("")]).optional();

export const teacherFormSchema = z.object({
  firstName: z.string().min(1, "الاسم مطلوب"),
  lastName: z.string().min(1, "الكنية مطلوبة"),
  specialty: z.string().min(1, "الإختصاص مطلوب"),
  hireDate: z.string().min(1, "تاريخ التعيين مطلوب"),
  email: z.string().email("بريد إلكتروني غير صالح").optional().or(z.literal("")),
  phone: optStr,

  serialNumber: optStr,
  cashAccountNumber: optStr,
  selfNumber: optStr,
  ministry: optStr,
  publicEntity: optStr,

  fatherName: optStr,
  surname: optStr,
  fullTripleName: optStr,
  motherTripleName: optStr,
  spouseTripleName: optStr,
  spousePhone: optStr,
  spouseJob: optStr,

  birthPlace: optStr,
  birthDay: optStr,
  birthMonth: optStr,
  birthYear: optStr,
  birthCohort: optStr,
  bloodType: optStr,
  registryAndEntry: optStr,
  trust: optStr,
  gender: optStr,
  nationalNumber: optStr,
  idCardNumber: optStr,
  maritalStatus: optStr,
  familyBookNumber: optStr,
  wivesCount: optInt,
  childrenCount: optInt,
  childrenNames: optStr,

  mainOrgUnit: optStr,
  subOrgUnit: optStr,
  category: optStr,
  jobTitle: optStr,
  currentJobName: optStr,
  workNature: optStr,
  workLocationInOutClass: optStr,
  isPermanent: optStr,
  isContract: optStr,
  isAgency: optStr,
  isOnDuty: optStr,

  healthStatus: optStr,
  illnessDetails: optStr,

  isSecondment: optStr,
  isLoan: optStr,
  isUnpaidLeave: optStr,
  isHandSuspended: optStr,
  isResignedOrAbsent: optStr,
  outOfGovWorkCenter: optStr,
  jobStatusUpdateDate: optStr,
  isResignation: optStr,
  isContractTermination: optStr,

  certificate1: optStr,
  specialty1: optStr,
  certDate1: optStr,
  certSource1: optStr,
  certificate2: optStr,
  specialty2: optStr,
  certDate2: optStr,
  certSource2: optStr,
  certificate3: optStr,
  specialty3: optStr,
  certDate3: optStr,
  certSource3: optStr,

  appointmentType: optStr,
  appointmentTypeDetails: optStr,
  currentStudyStatus: optStr,
  studyStage: optStr,
  yearCompleted: optStr,
  collegeOrInstitute: optStr,
  university: optStr,

  educationSeniority: optStr,
  currentDeptStartDate: optStr,
  previousJobPositions: optStr,
  generalSeniority: optStr,
  stateAppointmentDate: optStr,
  previousStateWork: optStr,
  experiencePlace: optStr,
  workDuration: optStr,

  englishLevel: optStr,
  otherLanguages: optStr,
  selfAssessment: optStr,
  generalCourses: optStr,
  specialCourses: optStr,

  retirementAt60: optStr,
  retirementAfter25: optStr,
  serviceExtension: optStr,
  transferAnotherDirectorate: optStr,
  transferAnotherEntity: optStr,
  noTransferDesired: optStr,
  continueEducationNo: optStr,
  continueEducationYes: optStr,

  notes: optStr,
  currentAddress: optStr,
});

export type TeacherFormValues = z.infer<typeof teacherFormSchema>;

export const teacherDefaults: TeacherFormValues = {
  firstName: "",
  lastName: "",
  specialty: "",
  hireDate: format(new Date(), "yyyy-MM-dd"),
  email: "",
  phone: "",
  serialNumber: "",
  cashAccountNumber: "",
  selfNumber: "",
  ministry: "",
  publicEntity: "",
  fatherName: "",
  surname: "",
  fullTripleName: "",
  motherTripleName: "",
  spouseTripleName: "",
  spousePhone: "",
  spouseJob: "",
  birthPlace: "",
  birthDay: "",
  birthMonth: "",
  birthYear: "",
  birthCohort: "",
  bloodType: "",
  registryAndEntry: "",
  trust: "",
  gender: "",
  nationalNumber: "",
  idCardNumber: "",
  maritalStatus: "",
  familyBookNumber: "",
  wivesCount: "",
  childrenCount: "",
  childrenNames: "",
  mainOrgUnit: "",
  subOrgUnit: "",
  category: "",
  jobTitle: "",
  currentJobName: "",
  workNature: "",
  workLocationInOutClass: "",
  isPermanent: "",
  isContract: "",
  isAgency: "",
  isOnDuty: "",
  healthStatus: "",
  illnessDetails: "",
  isSecondment: "",
  isLoan: "",
  isUnpaidLeave: "",
  isHandSuspended: "",
  isResignedOrAbsent: "",
  outOfGovWorkCenter: "",
  jobStatusUpdateDate: "",
  isResignation: "",
  isContractTermination: "",
  certificate1: "",
  specialty1: "",
  certDate1: "",
  certSource1: "",
  certificate2: "",
  specialty2: "",
  certDate2: "",
  certSource2: "",
  certificate3: "",
  specialty3: "",
  certDate3: "",
  certSource3: "",
  appointmentType: "",
  appointmentTypeDetails: "",
  currentStudyStatus: "",
  studyStage: "",
  yearCompleted: "",
  collegeOrInstitute: "",
  university: "",
  educationSeniority: "",
  currentDeptStartDate: "",
  previousJobPositions: "",
  generalSeniority: "",
  stateAppointmentDate: "",
  previousStateWork: "",
  experiencePlace: "",
  workDuration: "",
  englishLevel: "",
  otherLanguages: "",
  selfAssessment: "",
  generalCourses: "",
  specialCourses: "",
  retirementAt60: "",
  retirementAfter25: "",
  serviceExtension: "",
  transferAnotherDirectorate: "",
  transferAnotherEntity: "",
  noTransferDesired: "",
  continueEducationNo: "",
  continueEducationYes: "",
  notes: "",
  currentAddress: "",
};

export function cleanTeacherPayload(values: TeacherFormValues) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) {
    if (v === "" || v === undefined) {
      out[k] = null;
    } else {
      out[k] = v;
    }
  }
  // required fields shouldn't be null
  out.firstName = values.firstName;
  out.lastName = values.lastName;
  out.specialty = values.specialty;
  out.hireDate = values.hireDate;
  return out;
}

type FieldDef = {
  name: Path<TeacherFormValues>;
  label: string;
  type?: "text" | "date" | "number" | "email" | "tel" | "textarea" | "select";
  options?: string[];
  ltr?: boolean;
  full?: boolean;
};

const SECTIONS: { id: string; title: string; fields: FieldDef[] }[] = [
  {
    id: "basic",
    title: "البيانات الأساسية",
    fields: [
      { name: "serialNumber", label: "م (رقم تسلسلي)" },
      { name: "cashAccountNumber", label: "رقم حساب كاش", ltr: true },
      { name: "selfNumber", label: "الرقم الذاتي", ltr: true },
      { name: "ministry", label: "الوزارة" },
      { name: "publicEntity", label: "الجهة العامة" },
    ],
  },
  {
    id: "name",
    title: "الاسم والعائلة",
    fields: [
      { name: "firstName", label: "الاسم *" },
      { name: "fatherName", label: "اسم الأب" },
      { name: "lastName", label: "الكنية *" },
      { name: "surname", label: "اللقب" },
      { name: "fullTripleName", label: "الاسم الثلاثي", full: true },
      { name: "motherTripleName", label: "اسم الأم الثلاثي", full: true },
      { name: "spouseTripleName", label: "اسم الزوج/ة الثلاثي" },
      { name: "spousePhone", label: "رقم هاتف الزوج/ة", ltr: true },
      {
        name: "spouseJob",
        label: "عمل الزوج/ة بالتفصيل (إذا أعزب/عزباء = 0)",
        type: "textarea",
        full: true,
      },
    ],
  },
  {
    id: "birth",
    title: "الميلاد والهوية",
    fields: [
      { name: "birthPlace", label: "مكان الولادة" },
      { name: "birthDay", label: "تاريخ الولادة - يوم", ltr: true },
      { name: "birthMonth", label: "تاريخ الولادة - شهر", ltr: true },
      { name: "birthYear", label: "تاريخ الولادة - سنة", ltr: true },
      { name: "birthCohort", label: "مواليد" },
      {
        name: "bloodType",
        label: "زمرة الدم",
        type: "select",
        options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      },
      { name: "registryAndEntry", label: "القيد والخانة" },
      { name: "trust", label: "الأمانة" },
      {
        name: "gender",
        label: "الجنس",
        type: "select",
        options: ["ذكر", "أنثى"],
      },
      { name: "nationalNumber", label: "الرقم الوطني", ltr: true },
      { name: "idCardNumber", label: "رقم البطاقة الشخصية", ltr: true },
      {
        name: "maritalStatus",
        label: "الحالة الاجتماعية",
        type: "select",
        options: ["أعزب", "عزباء", "متزوج", "متزوجة", "مطلق", "مطلقة", "أرمل", "أرملة"],
      },
      { name: "familyBookNumber", label: "رقم دفتر العائلة", ltr: true },
      { name: "wivesCount", label: "عدد الزوجات", type: "number" },
      { name: "childrenCount", label: "عدد الأولاد", type: "number" },
      {
        name: "childrenNames",
        label: "أسماء الأبناء + مواليد بالتفصيل",
        type: "textarea",
        full: true,
      },
    ],
  },
  {
    id: "job",
    title: "البيانات الوظيفية",
    fields: [
      { name: "mainOrgUnit", label: "الوحدة التنظيمية الرئيسية" },
      { name: "subOrgUnit", label: "الوحدة التنظيمية الفرعية" },
      { name: "category", label: "الفئة" },
      { name: "jobTitle", label: "الصفة الوظيفية" },
      {
        name: "currentJobName",
        label: "المسمى الوظيفي الحالي / العمل المكلف به بالتفصيل",
        type: "textarea",
        full: true,
      },
      {
        name: "workNature",
        label: "طبيعة العمل",
        type: "select",
        options: ["10%", "40%"],
      },
      {
        name: "workLocationInOutClass",
        label: "العمل المكلف به",
        type: "select",
        options: ["داخل الصف", "خارج الصف"],
      },
      { name: "isPermanent", label: "دائم", type: "select", options: ["نعم", "لا"] },
      { name: "isContract", label: "عقد", type: "select", options: ["نعم", "لا"] },
      { name: "isAgency", label: "وكالة", type: "select", options: ["نعم", "لا"] },
      {
        name: "isOnDuty",
        label: "قائم على رأس العمل",
        type: "select",
        options: ["نعم", "لا"],
      },
    ],
  },
  {
    id: "health",
    title: "الحالة الصحية",
    fields: [
      {
        name: "healthStatus",
        label: "الحالة الصحية",
        type: "select",
        options: ["سليم", "لديه مرض مزمن", "لديه إصابة"],
      },
      {
        name: "illnessDetails",
        label: "تفصيل المرض المزمن / الإصابة (سليم = 0)",
        type: "textarea",
        full: true,
      },
    ],
  },
  {
    id: "status",
    title: "الأوضاع الوظيفية الخاصة",
    fields: [
      { name: "isSecondment", label: "ندب", type: "select", options: ["نعم", "لا"] },
      { name: "isLoan", label: "إعارة", type: "select", options: ["نعم", "لا"] },
      { name: "isUnpaidLeave", label: "إجازة بلا أجر", type: "select", options: ["نعم", "لا"] },
      { name: "isHandSuspended", label: "مكفوف اليد", type: "select", options: ["نعم", "لا"] },
      {
        name: "isResignedOrAbsent",
        label: "بحكم المستقيل / منقطع",
        type: "select",
        options: ["نعم", "لا"],
      },
      {
        name: "outOfGovWorkCenter",
        label: "تحديد مركز عمل من خارج المحافظة",
      },
      { name: "jobStatusUpdateDate", label: "تاريخ تعديل الوضع الوظيفي", type: "date" },
      { name: "isResignation", label: "الاستقالة", type: "select", options: ["نعم", "لا"] },
      { name: "isContractTermination", label: "فسخ العقد", type: "select", options: ["نعم", "لا"] },
    ],
  },
  {
    id: "certs",
    title: "الشهادات العلمية",
    fields: [
      { name: "certificate1", label: "الشهادة 1 (المعين عليها)" },
      { name: "specialty1", label: "الإختصاص 1" },
      { name: "certDate1", label: "تاريخها 1", type: "date" },
      { name: "certSource1", label: "مصدر الشهادة 1" },
      { name: "certificate2", label: "الشهادة 2 (المعدل عليها)" },
      { name: "specialty2", label: "الإختصاص 2" },
      { name: "certDate2", label: "تاريخها 2", type: "date" },
      { name: "certSource2", label: "مصدر الشهادة 2" },
      { name: "certificate3", label: "الشهادة 3 (غير المعدل عليها)" },
      { name: "specialty3", label: "الإختصاص 3" },
      { name: "certDate3", label: "تاريخها 3", type: "date" },
      { name: "certSource3", label: "مصدر الشهادة 3" },
    ],
  },
  {
    id: "appointment",
    title: "نمط التعيين والدراسة",
    fields: [
      {
        name: "appointmentType",
        label: "نمط التعيين أو التعاقد",
        type: "select",
        options: ["مسابقة", "تعاقد مباشر", "وكالة", "غير ذلك"],
      },
      { name: "appointmentTypeDetails", label: "نمط التعيين / توضيح غير ذلك", full: true },
      {
        name: "currentStudyStatus",
        label: "الوضع الحالي للدراسة",
        type: "select",
        options: ["أدرس حالياً", "لا أدرس"],
      },
      { name: "studyStage", label: "المرحلة" },
      { name: "yearCompleted", label: "السنة التي أتمها" },
      { name: "collegeOrInstitute", label: "الكلية / المعهد" },
      { name: "university", label: "الجامعة" },
    ],
  },
  {
    id: "experience",
    title: "القدم والخبرة",
    fields: [
      {
        name: "educationSeniority",
        label: "القدم الوظيفي في التربية مفصل (يوم، شهر، سنة)",
        full: true,
      },
      {
        name: "currentDeptStartDate",
        label: "تاريخ المباشرة في الدائرة الحالية",
        type: "date",
      },
      {
        name: "previousJobPositions",
        label: "المواقع الوظيفية السابقة التي شغلها",
        type: "textarea",
        full: true,
      },
      { name: "generalSeniority", label: "القدم الوظيفي عام" },
      {
        name: "stateAppointmentDate",
        label: "تاريخ التعيين في الدولة عموماً",
        type: "date",
      },
      {
        name: "previousStateWork",
        label: "هل لديك أعمال سابقة في الدولة؟ ما هو العمل؟",
        type: "textarea",
        full: true,
      },
      { name: "experiencePlace", label: "الجهة / مكان اكتساب الخبرة" },
      { name: "workDuration", label: "مدة العمل" },
    ],
  },
  {
    id: "languages",
    title: "اللغات والدورات",
    fields: [
      {
        name: "englishLevel",
        label: "اللغة الإنكليزية - تقييمك",
        type: "select",
        options: ["ضعيف", "مقبول", "جيد", "جيد جداً", "ممتاز"],
      },
      { name: "otherLanguages", label: "اللغات الأخرى وتقييمك" },
      { name: "selfAssessment", label: "تقييمك العام" },
      {
        name: "generalCourses",
        label: "الدورات التدريبية العامة",
        type: "textarea",
        full: true,
      },
      {
        name: "specialCourses",
        label: "الدورات التدريبية الخاصة",
        type: "textarea",
        full: true,
      },
    ],
  },
  {
    id: "future",
    title: "التقاعد والانتقال والرغبات",
    fields: [
      { name: "retirementAt60", label: "تقاعد في سن 60", type: "select", options: ["نعم", "لا"] },
      {
        name: "retirementAfter25",
        label: "تقاعد بعد 25 سنة خدمة",
        type: "select",
        options: ["نعم", "لا"],
      },
      { name: "serviceExtension", label: "تمديد الخدمة", type: "select", options: ["نعم", "لا"] },
      {
        name: "transferAnotherDirectorate",
        label: "هل ترغب بالانتقال إلى مديرية أخرى؟",
        type: "select",
        options: ["نعم", "لا"],
      },
      {
        name: "transferAnotherEntity",
        label: "هل ترغب بالانتقال إلى جهة أخرى؟",
        type: "select",
        options: ["نعم", "لا"],
      },
      {
        name: "noTransferDesired",
        label: "لا أرغب بالانتقال",
        type: "select",
        options: ["نعم", "لا"],
      },
      {
        name: "continueEducationYes",
        label: "أرغب باستكمال التحصيل العلمي - نعم",
        type: "select",
        options: ["نعم", "لا"],
      },
      {
        name: "continueEducationNo",
        label: "أرغب باستكمال التحصيل العلمي - لا",
        type: "select",
        options: ["نعم", "لا"],
      },
    ],
  },
  {
    id: "contact",
    title: "الاتصال والملاحظات",
    fields: [
      { name: "phone", label: "رقم الهاتف / الجوال", ltr: true, type: "tel" },
      { name: "email", label: "البريد الإلكتروني", ltr: true, type: "email" },
      { name: "hireDate", label: "تاريخ التعيين *", type: "date" },
      { name: "specialty", label: "الإختصاص (مختصر) *" },
      { name: "currentAddress", label: "عنوان السكن الحالي بالتفصيل", type: "textarea", full: true },
      { name: "notes", label: "الملاحظات", type: "textarea", full: true },
    ],
  },
];

function FieldRenderer({
  form,
  fld,
}: {
  form: UseFormReturn<TeacherFormValues>;
  fld: FieldDef;
}) {
  return (
    <FormField
      control={form.control}
      name={fld.name}
      render={({ field }) => (
        <FormItem className={fld.full ? "md:col-span-2" : ""}>
          <FormLabel>{fld.label}</FormLabel>
          <FormControl>
            {fld.type === "textarea" ? (
              <Textarea {...field} value={(field.value as string) ?? ""} rows={3} />
            ) : fld.type === "select" && fld.options ? (
              <Select
                value={(field.value as string) ?? ""}
                onValueChange={(v) => field.onChange(v)}
                dir="rtl"
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر..." />
                </SelectTrigger>
                <SelectContent>
                  {fld.options.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                {...field}
                value={(field.value as string | number) ?? ""}
                type={fld.type ?? "text"}
                dir={fld.ltr ? "ltr" : undefined}
                className={fld.ltr ? "text-right" : undefined}
              />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function useTeacherForm(initial?: Partial<TeacherFormValues>) {
  return useForm<TeacherFormValues>({
    resolver: zodResolver(teacherFormSchema),
    defaultValues: { ...teacherDefaults, ...initial },
  });
}

export function TeacherForm({
  form,
  onSubmit,
  isPending,
  submitLabel = "حفظ",
}: {
  form: UseFormReturn<TeacherFormValues>;
  onSubmit: (values: TeacherFormValues) => void;
  isPending?: boolean;
  submitLabel?: string;
}) {
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Accordion type="multiple" defaultValue={["basic", "name", "contact"]}>
          {SECTIONS.map((section) => (
            <AccordionItem key={section.id} value={section.id}>
              <AccordionTrigger className="text-base font-semibold">
                {section.title}
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {section.fields.map((fld) => (
                    <FieldRenderer key={fld.name} form={form} fld={fld} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="flex justify-end pt-4 sticky bottom-0 bg-background border-t -mx-6 px-6 py-3">
          <Button type="submit" disabled={isPending}>
            {isPending ? "جاري الحفظ..." : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}

import { useState } from "react";
import {
  useListTeachers,
  useCreateTeacher,
  useUpdateTeacher,
  useDeleteTeacher,
  getListTeachersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TeacherForm,
  useTeacherForm,
  cleanTeacherPayload,
  teacherDefaults,
  type TeacherFormValues,
} from "@/components/teacher/TeacherForm";

export default function Teachers() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any>(null);

  const { data: teachers, isLoading } = useListTeachers();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListTeachersQueryKey() });

  const createMutation = useCreateTeacher({
    mutation: {
      onSuccess: () => {
        invalidate();
        toast.success("تم إضافة المعلم بنجاح");
        setIsCreateOpen(false);
        createForm.reset(teacherDefaults);
      },
      onError: (e: any) =>
        toast.error(e?.response?.data?.error || "حدث خطأ أثناء إضافة المعلم"),
    },
  });

  const updateMutation = useUpdateTeacher({
    mutation: {
      onSuccess: () => {
        invalidate();
        toast.success("تم تحديث بيانات المعلم بنجاح");
        setEditingTeacher(null);
      },
      onError: (e: any) =>
        toast.error(e?.response?.data?.error || "حدث خطأ أثناء التحديث"),
    },
  });

  const deleteMutation = useDeleteTeacher({
    mutation: {
      onSuccess: () => {
        invalidate();
        toast.success("تم حذف المعلم بنجاح");
      },
      onError: () => toast.error("حدث خطأ أثناء الحذف"),
    },
  });

  const createForm = useTeacherForm();
  const editForm = useTeacherForm();

  const onSubmitCreate = (data: TeacherFormValues) => {
    createMutation.mutate({ data: cleanTeacherPayload(data) as any });
  };

  const onSubmitEdit = (data: TeacherFormValues) => {
    if (editingTeacher) {
      updateMutation.mutate({
        id: editingTeacher.id,
        data: cleanTeacherPayload(data) as any,
      });
    }
  };

  const handleEditClick = (teacher: any) => {
    setEditingTeacher(teacher);
    const filled: TeacherFormValues = { ...teacherDefaults };
    for (const k of Object.keys(filled) as (keyof TeacherFormValues)[]) {
      const v = teacher[k];
      if (v !== null && v !== undefined) {
        (filled as any)[k] = typeof v === "number" ? v : String(v);
      }
    }
    if (filled.hireDate) filled.hireDate = filled.hireDate.split("T")[0];
    editForm.reset(filled);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">قائمة المعلمين</h1>
          <p className="text-muted-foreground mt-1">
            إدارة بيانات المعلمين الشخصية والوظيفية والعلمية.
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              إضافة معلم
            </Button>
          </DialogTrigger>
          <DialogContent
            className="max-w-4xl max-h-[90vh] overflow-y-auto"
            dir="rtl"
          >
            <DialogHeader>
              <DialogTitle>إضافة معلم جديد - بطاقة بيانات شاملة</DialogTitle>
            </DialogHeader>
            <TeacherForm
              form={createForm}
              onSubmit={onSubmitCreate}
              isPending={createMutation.isPending}
              submitLabel="حفظ المعلم"
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right">الإختصاص</TableHead>
              <TableHead className="text-right">الرقم الوطني</TableHead>
              <TableHead className="text-right">الفئة</TableHead>
              <TableHead className="text-right">تاريخ التعيين</TableHead>
              <TableHead className="text-right">الهاتف</TableHead>
              <TableHead className="text-right w-[120px]">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : teachers?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-muted-foreground"
                >
                  لا يوجد معلمون مسجلون
                </TableCell>
              </TableRow>
            ) : (
              teachers?.map((teacher: any) => (
                <TableRow
                  key={teacher.id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="font-medium">
                    {teacher.fullTripleName ||
                      `${teacher.firstName} ${teacher.lastName}`}
                  </TableCell>
                  <TableCell>{teacher.specialty}</TableCell>
                  <TableCell dir="ltr" className="text-right">
                    {teacher.nationalNumber || "-"}
                  </TableCell>
                  <TableCell>{teacher.category || "-"}</TableCell>
                  <TableCell dir="ltr" className="text-right">
                    {format(new Date(teacher.hireDate), "yyyy/MM/dd")}
                  </TableCell>
                  <TableCell dir="ltr" className="text-right">
                    {teacher.phone || "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog
                        open={editingTeacher?.id === teacher.id}
                        onOpenChange={(open) => !open && setEditingTeacher(null)}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                            onClick={() => handleEditClick(teacher)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent
                          className="max-w-4xl max-h-[90vh] overflow-y-auto"
                          dir="rtl"
                        >
                          <DialogHeader>
                            <DialogTitle>تعديل بيانات المعلم</DialogTitle>
                          </DialogHeader>
                          <TeacherForm
                            form={editForm}
                            onSubmit={onSubmitEdit}
                            isPending={updateMutation.isPending}
                            submitLabel="حفظ التعديلات"
                          />
                        </DialogContent>
                      </Dialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent dir="rtl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
                            <AlertDialogDescription>
                              هل أنت متأكد من حذف المعلم "
                              {teacher.firstName} {teacher.lastName}"؟ لا يمكن
                              التراجع عن هذا الإجراء.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-row-reverse sm:space-x-reverse space-x-2">
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() =>
                                deleteMutation.mutate({ id: teacher.id })
                              }
                            >
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}

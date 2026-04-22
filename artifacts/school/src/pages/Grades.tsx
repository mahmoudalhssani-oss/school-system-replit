import React, { useState } from "react";
import { 
  useListGrades, 
  useCreateGrade, 
  useUpdateGrade, 
  useDeleteGrade,
  getListGradesQueryKey,
  useListStudents,
  useListSubjects
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { translateGradeTerm } from "@/lib/constants";

const gradeSchema = z.object({
  studentId: z.coerce.number().min(1, "الرجاء اختيار الطالب"),
  subjectId: z.coerce.number().min(1, "الرجاء اختيار المادة"),
  score: z.coerce.number().min(0, "الدرجة يجب أن تكون 0 أو أكثر"),
  maxScore: z.coerce.number().min(1, "الدرجة العظمى يجب أن تكون 1 أو أكثر"),
  term: z.enum(["first", "second", "third", "final"], { required_error: "الرجاء اختيار الفصل الدراسي" }),
  notes: z.string().optional().or(z.literal("")),
});

type GradeFormValues = z.infer<typeof gradeSchema>;

export default function Grades() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<any>(null);
  
  const [filterSubjectId, setFilterSubjectId] = useState<string>("all");
  const [filterStudentId, setFilterStudentId] = useState<string>("all");

  const { data: grades, isLoading } = useListGrades({
    subjectId: filterSubjectId !== "all" ? parseInt(filterSubjectId) : undefined,
    studentId: filterStudentId !== "all" ? parseInt(filterStudentId) : undefined,
  });
  
  const { data: students } = useListStudents();
  const { data: subjects } = useListSubjects();

  const createMutation = useCreateGrade({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGradesQueryKey() });
        toast.success("تم إضافة الدرجة بنجاح");
        setIsCreateOpen(false);
      },
      onError: () => toast.error("حدث خطأ أثناء إضافة الدرجة"),
    }
  });

  const updateMutation = useUpdateGrade({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGradesQueryKey() });
        toast.success("تم تحديث الدرجة بنجاح");
        setEditingGrade(null);
      },
      onError: () => toast.error("حدث خطأ أثناء تحديث الدرجة"),
    }
  });

  const deleteMutation = useDeleteGrade({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGradesQueryKey() });
        toast.success("تم حذف الدرجة بنجاح");
      },
      onError: () => toast.error("حدث خطأ أثناء حذف الدرجة"),
    }
  });

  const form = useForm<GradeFormValues>({
    resolver: zodResolver(gradeSchema),
    defaultValues: {
      score: 0,
      maxScore: 100,
      term: "first",
      notes: "",
    }
  });

  const editForm = useForm<GradeFormValues>({
    resolver: zodResolver(gradeSchema),
  });

  const onSubmitCreate = (data: GradeFormValues) => {
    createMutation.mutate({ data });
  };

  const onSubmitEdit = (data: GradeFormValues) => {
    if (editingGrade) {
      updateMutation.mutate({ id: editingGrade.id, data });
    }
  };

  const handleEditClick = (grade: any) => {
    setEditingGrade(grade);
    editForm.reset({
      studentId: grade.studentId,
      subjectId: grade.subjectId,
      score: grade.score,
      maxScore: grade.maxScore,
      term: grade.term,
      notes: grade.notes || "",
    });
  };

  const handleDeleteClick = (id: number) => {
    deleteMutation.mutate({ id });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">سجل الدرجات</h1>
          <p className="text-muted-foreground mt-1">إدارة ورصد درجات الطلاب.</p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              رصد درجة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>رصد درجة جديدة</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmitCreate)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="studentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الطالب</FormLabel>
                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الطالب" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {students?.map(s => (
                            <SelectItem key={s.id} value={s.id.toString()}>{s.firstName} {s.lastName}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المادة</FormLabel>
                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر المادة" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subjects?.map(s => (
                            <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="score"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الدرجة المكتسبة</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="maxScore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الدرجة العظمى</FormLabel>
                        <FormControl>
                          <Input type="number" step="1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="term"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الفصل الدراسي</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الفصل" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="first">الفصل الأول</SelectItem>
                          <SelectItem value="second">الفصل الثاني</SelectItem>
                          <SelectItem value="third">الفصل الثالث</SelectItem>
                          <SelectItem value="final">النهائي</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ملاحظات (اختياري)</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "جاري الحفظ..." : "حفظ الدرجة"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-xl border">
        <Select value={filterStudentId} onValueChange={setFilterStudentId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="تصفية حسب الطالب" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الطلاب</SelectItem>
            {students?.map(s => (
              <SelectItem key={s.id} value={s.id.toString()}>{s.firstName} {s.lastName}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterSubjectId} onValueChange={setFilterSubjectId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="تصفية حسب المادة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع المواد</SelectItem>
            {subjects?.map(s => (
              <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="text-right">الطالب</TableHead>
              <TableHead className="text-right">المادة</TableHead>
              <TableHead className="text-right">الدرجة</TableHead>
              <TableHead className="text-right">النسبة</TableHead>
              <TableHead className="text-right">الفصل الدراسي</TableHead>
              <TableHead className="text-right w-[150px]">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                </TableRow>
              ))
            ) : grades?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  لا توجد درجات مسجلة
                </TableCell>
              </TableRow>
            ) : (
              grades?.map((grade) => {
                const percentage = (grade.score / grade.maxScore) * 100;
                let badgeVariant: "default" | "destructive" | "secondary" | "outline" = "default";
                if (percentage >= 85) badgeVariant = "default";
                else if (percentage >= 60) badgeVariant = "secondary";
                else badgeVariant = "destructive";

                return (
                  <TableRow key={grade.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-medium">{grade.studentName}</TableCell>
                    <TableCell>{grade.subjectName}</TableCell>
                    <TableCell dir="ltr" className="text-right">{grade.score} / {grade.maxScore}</TableCell>
                    <TableCell>
                      <Badge variant={badgeVariant}>{percentage.toFixed(1)}%</Badge>
                    </TableCell>
                    <TableCell>{translateGradeTerm(grade.term)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog open={editingGrade?.id === grade.id} onOpenChange={(open) => !open && setEditingGrade(null)}>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                              onClick={() => handleEditClick(grade)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-md" dir="rtl">
                            <DialogHeader>
                              <DialogTitle>تعديل الدرجة</DialogTitle>
                            </DialogHeader>
                            <Form {...editForm}>
                              <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4">
                                <FormField
                                  control={editForm.control}
                                  name="studentId"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>الطالب</FormLabel>
                                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="اختر الطالب" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          {students?.map(s => (
                                            <SelectItem key={s.id} value={s.id.toString()}>{s.firstName} {s.lastName}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={editForm.control}
                                  name="subjectId"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>المادة</FormLabel>
                                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="اختر المادة" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          {subjects?.map(s => (
                                            <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                
                                <div className="grid grid-cols-2 gap-4">
                                  <FormField
                                    control={editForm.control}
                                    name="score"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>الدرجة المكتسبة</FormLabel>
                                        <FormControl>
                                          <Input type="number" step="0.1" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={editForm.control}
                                    name="maxScore"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>الدرجة العظمى</FormLabel>
                                        <FormControl>
                                          <Input type="number" step="1" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>

                                <FormField
                                  control={editForm.control}
                                  name="term"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>الفصل الدراسي</FormLabel>
                                      <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="اختر الفصل" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          <SelectItem value="first">الفصل الأول</SelectItem>
                                          <SelectItem value="second">الفصل الثاني</SelectItem>
                                          <SelectItem value="third">الفصل الثالث</SelectItem>
                                          <SelectItem value="final">النهائي</SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                
                                <FormField
                                  control={editForm.control}
                                  name="notes"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>ملاحظات (اختياري)</FormLabel>
                                      <FormControl>
                                        <Textarea {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                
                                <div className="flex justify-end pt-4">
                                  <Button type="submit" disabled={updateMutation.isPending}>
                                    {updateMutation.isPending ? "جاري الحفظ..." : "حفظ التعديلات"}
                                  </Button>
                                </div>
                              </form>
                            </Form>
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
                                هل أنت متأكد من حذف هذه الدرجة؟
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="flex-row-reverse sm:space-x-reverse space-x-2">
                              <AlertDialogCancel>إلغاء</AlertDialogCancel>
                              <AlertDialogAction 
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => handleDeleteClick(grade.id)}
                              >
                                حذف
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}

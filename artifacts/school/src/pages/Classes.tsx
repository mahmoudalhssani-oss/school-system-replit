import React, { useState } from "react";
import { 
  useListClasses, 
  useCreateClass, 
  useUpdateClass, 
  useDeleteClass,
  useGetClass,
  getListClassesQueryKey,
  useListTeachers,
  useListSubjects
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Users } from "lucide-react";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const classSchema = z.object({
  name: z.string().min(1, "اسم الفصل مطلوب"),
  gradeLevel: z.coerce.number().min(1).max(12),
  room: z.string().optional().or(z.literal("")),
  teacherId: z.coerce.number().optional().or(z.literal(0).transform(() => undefined)),
  subjectId: z.coerce.number().optional().or(z.literal(0).transform(() => undefined)),
});

type ClassFormValues = z.infer<typeof classSchema>;

export default function Classes() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);

  const { data: classes, isLoading } = useListClasses();
  const { data: teachers } = useListTeachers();
  const { data: subjects } = useListSubjects();
  
  const { data: classDetails, isLoading: isLoadingDetails } = useGetClass(selectedClassId || 0, {
    query: { enabled: !!selectedClassId }
  });

  const createMutation = useCreateClass({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListClassesQueryKey() });
        toast.success("تم إضافة الفصل بنجاح");
        setIsCreateOpen(false);
      },
      onError: () => toast.error("حدث خطأ أثناء إضافة الفصل"),
    }
  });

  const updateMutation = useUpdateClass({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListClassesQueryKey() });
        toast.success("تم تحديث الفصل بنجاح");
        setEditingClass(null);
      },
      onError: () => toast.error("حدث خطأ أثناء تحديث الفصل"),
    }
  });

  const deleteMutation = useDeleteClass({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListClassesQueryKey() });
        toast.success("تم حذف الفصل بنجاح");
      },
      onError: () => toast.error("حدث خطأ أثناء الحذف"),
    }
  });

  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      name: "",
      gradeLevel: 1,
      room: "",
      teacherId: undefined,
      subjectId: undefined,
    },
  });

  const editForm = useForm<ClassFormValues>({
    resolver: zodResolver(classSchema),
  });

  const onSubmitCreate = (data: ClassFormValues) => {
    createMutation.mutate({ data });
  };

  const onSubmitEdit = (data: ClassFormValues) => {
    if (editingClass) {
      updateMutation.mutate({ id: editingClass.id, data });
    }
  };

  const handleEditClick = (cls: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingClass(cls);
    editForm.reset({
      name: cls.name,
      gradeLevel: cls.gradeLevel,
      room: cls.room || "",
      teacherId: cls.teacherId || undefined,
      subjectId: cls.subjectId || undefined,
    });
  };

  const handleDeleteClick = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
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
          <h1 className="text-2xl font-bold tracking-tight">الفصول الدراسية</h1>
          <p className="text-muted-foreground mt-1">إدارة الفصول والمواد المقررة.</p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              إضافة فصل
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>إضافة فصل جديد</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmitCreate)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اسم الفصل</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gradeLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الصف الدراسي</FormLabel>
                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الصف" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => (
                            <SelectItem key={g} value={g.toString()}>الصف {g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="room"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم/اسم القاعة</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="teacherId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المعلم (اختياري)</FormLabel>
                      <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر المعلم" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teachers?.map(t => (
                            <SelectItem key={t.id} value={t.id.toString()}>{t.firstName} {t.lastName}</SelectItem>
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
                      <FormLabel>المادة (اختياري)</FormLabel>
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
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "جاري الحفظ..." : "حفظ"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="text-right">الفصل</TableHead>
              <TableHead className="text-right">الصف</TableHead>
              <TableHead className="text-right">القاعة</TableHead>
              <TableHead className="text-right">المعلم</TableHead>
              <TableHead className="text-right">المادة</TableHead>
              <TableHead className="text-right">الطلاب</TableHead>
              <TableHead className="text-right w-[150px]">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-10 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                </TableRow>
              ))
            ) : classes?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  لا توجد فصول مسجلة
                </TableCell>
              </TableRow>
            ) : (
              classes?.map((cls) => (
                <TableRow 
                  key={cls.id} 
                  className="cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setSelectedClassId(cls.id)}
                >
                  <TableCell className="font-medium">{cls.name}</TableCell>
                  <TableCell>الصف {cls.gradeLevel}</TableCell>
                  <TableCell>{cls.room || "-"}</TableCell>
                  <TableCell>{cls.teacherName || "-"}</TableCell>
                  <TableCell>{cls.subjectName || "-"}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="px-2">
                      <Users className="w-3 h-3 ml-1" />
                      {cls.studentCount}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog open={editingClass?.id === cls.id} onOpenChange={(open) => !open && setEditingClass(null)}>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                            onClick={(e) => handleEditClick(cls, e)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md" dir="rtl" onClick={(e) => e.stopPropagation()}>
                          <DialogHeader>
                            <DialogTitle>تعديل بيانات الفصل</DialogTitle>
                          </DialogHeader>
                          <Form {...editForm}>
                            <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4">
                              <FormField
                                control={editForm.control}
                                name="name"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>اسم الفصل</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={editForm.control}
                                name="gradeLevel"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>الصف الدراسي</FormLabel>
                                    <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value.toString()}>
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder="اختر الصف" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => (
                                          <SelectItem key={g} value={g.toString()}>الصف {g}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={editForm.control}
                                name="room"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>رقم/اسم القاعة</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={editForm.control}
                                name="teacherId"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>المعلم (اختياري)</FormLabel>
                                    <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder="اختر المعلم" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        {teachers?.map(t => (
                                          <SelectItem key={t.id} value={t.id.toString()}>{t.firstName} {t.lastName}</SelectItem>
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
                                    <FormLabel>المادة (اختياري)</FormLabel>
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
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent dir="rtl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
                            <AlertDialogDescription>
                              هل أنت متأكد من حذف الفصل "{cls.name}"؟ سيتم حذف جميع تسجيلات الطلاب في هذا الفصل. لا يمكن التراجع عن هذا الإجراء.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-row-reverse sm:space-x-reverse space-x-2">
                            <AlertDialogCancel onClick={(e) => e.stopPropagation()}>إلغاء</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={(e) => handleDeleteClick(cls.id, e)}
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

      <Sheet open={!!selectedClassId} onOpenChange={(open) => !open && setSelectedClassId(null)}>
        <SheetContent side="right" className="w-full sm:w-[500px] overflow-y-auto" dir="rtl">
          <SheetHeader className="mb-6 border-b pb-4 text-right">
            <SheetTitle>تفاصيل الفصل</SheetTitle>
            <SheetDescription>
              {classDetails?.name} - الصف {classDetails?.gradeLevel}
            </SheetDescription>
          </SheetHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">المعلم</p>
                <p className="font-medium">{classDetails?.teacherName || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">المادة</p>
                <p className="font-medium">{classDetails?.subjectName || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">القاعة</p>
                <p className="font-medium">{classDetails?.room || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">عدد الطلاب</p>
                <p className="font-medium">{classDetails?.studentCount || 0}</p>
              </div>
            </div>

            <div>
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Users className="w-4 h-4" />
                الطلاب المسجلين
              </h3>
              
              {isLoadingDetails ? (
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : classDetails?.students?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8 bg-muted/20 rounded-lg border border-dashed">
                  لا يوجد طلاب مسجلين في هذا الفصل
                </p>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead className="text-right">الاسم</TableHead>
                        <TableHead className="text-right">الجنس</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classDetails?.students?.map(student => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.firstName} {student.lastName}</TableCell>
                          <TableCell>{student.gender === 'male' ? 'ذكر' : 'أنثى'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </motion.div>
  );
}

import React, { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useGetStudent } from "@workspace/api-client-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  Printer,
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Users,
  GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { translateAttendance, translateGradeTerm } from "@/lib/constants";

export default function StudentDetail() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const studentId = parseInt(params.id || "0");

  const { data: student, isLoading } = useGetStudent(studentId, {
    query: { enabled: !!studentId }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="w-10 h-10 rounded-full" />
          <Skeleton className="w-48 h-8" />
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4,5,6,7,8].map(i => (
                <div key={i} className="space-y-2">
                  <Skeleton className="w-20 h-4" />
                  <Skeleton className="w-32 h-6" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Skeleton className="w-full h-64" />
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => setLocation("/students")}>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">ملف الطالب: {student.firstName} {student.lastName}</h1>
        </div>
        <Button onClick={() => setLocation(`/students/${studentId}/report`)}>
          <Printer className="w-4 h-4 ml-2" />
          بطاقة التقرير
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">الجنس</p>
                <p className="font-medium mt-1">{student.gender === 'male' ? 'ذكر' : 'أنثى'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">الصف الدراسي</p>
                <p className="font-medium mt-1">الصف {student.gradeLevel}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">تاريخ الميلاد</p>
                <p className="font-medium mt-1" dir="ltr">
                  {format(new Date(student.dateOfBirth), 'yyyy/MM/dd')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">تاريخ التسجيل</p>
                <p className="font-medium mt-1" dir="ltr">
                  {format(new Date(student.enrollmentDate), 'yyyy/MM/dd')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ولي الأمر</p>
                <p className="font-medium mt-1">{student.guardianName || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">هاتف ولي الأمر</p>
                <p className="font-medium mt-1" dir="ltr">{student.guardianPhone || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                <p className="font-medium mt-1" dir="ltr">{student.phone || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                <p className="font-medium mt-1">{student.email || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 lg:col-span-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">العنوان</p>
                <p className="font-medium mt-1">{student.address || '-'}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="classes" className="w-full" dir="rtl">
        <TabsList className="w-full justify-start border-b rounded-none h-12 bg-transparent p-0">
          <TabsTrigger value="classes" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6">الفصول المسجل بها</TabsTrigger>
          <TabsTrigger value="grades" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6">سجل الدرجات</TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6">سجل الحضور</TabsTrigger>
        </TabsList>
        
        <TabsContent value="classes" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle>الفصول الدراسية</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-right">اسم الفصل</TableHead>
                    <TableHead className="text-right">الصف</TableHead>
                    <TableHead className="text-right">المعلم</TableHead>
                    <TableHead className="text-right">المادة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!student.classes || student.classes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        الطالب غير مسجل في أي فصل
                      </TableCell>
                    </TableRow>
                  ) : (
                    student.classes.map(cls => (
                      <TableRow key={cls.id}>
                        <TableCell className="font-medium">{cls.name}</TableCell>
                        <TableCell>الصف {cls.gradeLevel}</TableCell>
                        <TableCell>{cls.teacherName || '-'}</TableCell>
                        <TableCell>{cls.subjectName || '-'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grades" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle>الدرجات</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-right">المادة</TableHead>
                    <TableHead className="text-right">الدرجة</TableHead>
                    <TableHead className="text-right">النسبة</TableHead>
                    <TableHead className="text-right">الفصل الدراسي</TableHead>
                    <TableHead className="text-right">ملاحظات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!student.grades || student.grades.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        لا توجد درجات مسجلة
                      </TableCell>
                    </TableRow>
                  ) : (
                    student.grades.map(grade => {
                      const percentage = (grade.score / grade.maxScore) * 100;
                      let badgeVariant: "default" | "destructive" | "secondary" | "outline" = "default";
                      if (percentage >= 85) badgeVariant = "default";
                      else if (percentage >= 60) badgeVariant = "secondary";
                      else badgeVariant = "destructive";

                      return (
                        <TableRow key={grade.id}>
                          <TableCell className="font-medium">{grade.subjectName}</TableCell>
                          <TableCell dir="ltr" className="text-right">{grade.score} / {grade.maxScore}</TableCell>
                          <TableCell>
                            <Badge variant={badgeVariant}>{percentage.toFixed(1)}%</Badge>
                          </TableCell>
                          <TableCell>{translateGradeTerm(grade.term)}</TableCell>
                          <TableCell>{grade.notes || '-'}</TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle>الحضور والغياب</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">الفصل</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">ملاحظات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!student.attendance || student.attendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        لا يوجد سجل حضور
                      </TableCell>
                    </TableRow>
                  ) : (
                    student.attendance.map(record => {
                      let badgeVariant: "default" | "destructive" | "secondary" | "outline" = "outline";
                      if (record.status === 'present') badgeVariant = "default";
                      else if (record.status === 'absent') badgeVariant = "destructive";
                      else if (record.status === 'late') badgeVariant = "secondary";
                      else if (record.status === 'excused') badgeVariant = "outline";

                      return (
                        <TableRow key={record.id}>
                          <TableCell dir="ltr" className="text-right">
                            {format(new Date(record.date), 'yyyy/MM/dd')}
                          </TableCell>
                          <TableCell>{record.className}</TableCell>
                          <TableCell>
                            <Badge variant={badgeVariant}>{translateAttendance(record.status)}</Badge>
                          </TableCell>
                          <TableCell>{record.notes || '-'}</TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Upload, Loader2, Home as HomeIcon, Link as LinkIcon, Share2, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useLocation } from "wouter";

export default function Admin() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteActivityId, setDeleteActivityId] = useState<number | null>(null);
  const [editingActivity, setEditingActivity] = useState<any>(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventDate: "",
    year: new Date().getFullYear(),
    location: "",
    coverImageUrl: "",
    coverImageKey: "",
    ticketUrl: "",
  });

  const utils = trpc.useUtils();
  const { data: activities, isLoading: activitiesLoading } = trpc.activities.list.useQuery();
  const createMutation = trpc.activities.create.useMutation({
    onSuccess: () => {
      utils.activities.list.invalidate();
      setIsCreateDialogOpen(false);
      resetForm();
      toast.success("活动创建成功");
    },
    onError: (error) => {
      toast.error(`创建失败: ${error.message}`);
    },
  });

  const updateMutation = trpc.activities.update.useMutation({
    onSuccess: () => {
      utils.activities.list.invalidate();
      setIsEditDialogOpen(false);
      setEditingActivity(null);
      resetForm();
      toast.success("活动更新成功");
    },
    onError: (error) => {
      toast.error(`更新失败: ${error.message}`);
    },
  });

  const deleteMutation = trpc.activities.delete.useMutation({
    onSuccess: () => {
      utils.activities.list.invalidate();
      setDeleteActivityId(null);
      toast.success("活动删除成功");
    },
    onError: (error) => {
      toast.error(`删除失败: ${error.message}`);
    },
  });

  const uploadImageMutation = trpc.activities.uploadImage.useMutation({
    onSuccess: (data) => {
      setFormData(prev => ({
        ...prev,
        coverImageUrl: data.url,
        coverImageKey: data.fileKey,
      }));
      setUploading(false);
      toast.success("图片上传成功");
    },
    onError: (error) => {
      setUploading(false);
      toast.error(`上传失败: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      eventDate: "",
      year: new Date().getFullYear(),
      location: "",
      coverImageUrl: "",
      coverImageKey: "",
      ticketUrl: "",
    });
    setEditingActivity(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("图片大小不能超过5MB");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target?.result as string;
      const base64Content = base64Data.split(",")[1];
      
      uploadImageMutation.mutate({
        base64Data: base64Content,
        mimeType: file.type,
        filename: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = () => {
    if (!formData.title || !formData.description || !formData.eventDate) {
      toast.error("请填写所有必填字段");
      return;
    }

    createMutation.mutate({
      ...formData,
      eventDate: new Date(formData.eventDate),
    });
  };

  const handleEdit = (activity: any) => {
    setEditingActivity(activity);
    setFormData({
      title: activity.title,
      description: activity.description,
      eventDate: format(new Date(activity.eventDate), "yyyy-MM-dd"),
      year: activity.year,
      location: activity.location || "",
      coverImageUrl: activity.coverImageUrl || "",
      coverImageKey: activity.coverImageKey || "",
      ticketUrl: activity.ticketUrl || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = () => {
    if (!editingActivity) return;
    
    if (!formData.title || !formData.description || !formData.eventDate) {
      toast.error("请填写所有必填字段");
      return;
    }

    updateMutation.mutate({
      id: editingActivity.id,
      ...formData,
      eventDate: new Date(formData.eventDate),
    });
  };

  const handleDelete = (id: number) => {
    setDeleteActivityId(id);
  };

  const confirmDelete = () => {
    if (deleteActivityId) {
      deleteMutation.mutate({ id: deleteActivityId });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>需要登录</CardTitle>
            <CardDescription>请登录以访问管理后台</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = getLoginUrl()} className="w-full">
              登录
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>权限不足</CardTitle>
            <CardDescription>您没有访问管理后台的权限</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} className="w-full">
              返回首页
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground">活动管理</h1>
            <p className="text-muted-foreground mt-2">管理演出活动信息</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setLocation("/")}>
              <HomeIcon className="w-4 h-4 mr-2" />
              返回首页
            </Button>
            <Button variant="outline" onClick={() => setLocation("/admin/quicklinks")}>
              <LinkIcon className="w-4 h-4 mr-2" />
              快捷入口管理
            </Button>
            <Button variant="outline" onClick={() => setLocation("/admin/socialmedia")}>
              <Share2 className="w-4 h-4 mr-2" />
              社交媒体管理
            </Button>
            <Button variant="outline" onClick={() => setLocation("/admin/appdownloads")}>
              <Smartphone className="w-4 h-4 mr-2" />
              App下载管理
            </Button>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              添加活动
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            {activitiesLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : activities && activities.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>封面</TableHead>
                    <TableHead>标题</TableHead>
                    <TableHead>日期</TableHead>
                    <TableHead>年份</TableHead>
                    <TableHead>地点</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activities.map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell>
                        {activity.coverImageUrl ? (
                          <img 
                            src={activity.coverImageUrl} 
                            alt={activity.title}
                            className="w-16 h-16 object-cover rounded"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-muted rounded flex items-center justify-center text-muted-foreground text-xs">
                            无图片
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{activity.title}</TableCell>
                      <TableCell>{format(new Date(activity.eventDate), "yyyy-MM-dd")}</TableCell>
                      <TableCell>{activity.year}</TableCell>
                      <TableCell>{activity.location || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(activity)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(activity.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">暂无活动数据</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>添加新活动</DialogTitle>
            <DialogDescription>填写活动信息并上传封面图片</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="title">标题 *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="活动标题"
              />
            </div>
            <div>
              <Label htmlFor="description">描述 *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="活动描述"
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="eventDate">活动日期 *</Label>
                <Input
                  id="eventDate"
                  type="date"
                  value={formData.eventDate}
                  onChange={(e) => {
                    const date = e.target.value;
                    const year = new Date(date).getFullYear();
                    setFormData({ ...formData, eventDate: date, year });
                  }}
                />
              </div>
              <div>
                <Label htmlFor="year">年份</Label>
                <Input
                  id="year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="location">地点</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="活动地点"
              />
            </div>
            <div>
              <Label htmlFor="ticketUrl">购票链接</Label>
              <Input
                id="ticketUrl"
                value={formData.ticketUrl}
                onChange={(e) => setFormData({ ...formData, ticketUrl: e.target.value })}
                placeholder="购票页面URL（可选）"
              />
            </div>
            <div>
              <Label htmlFor="coverImage">封面图片</Label>
              <div className="mt-2">
                <Input
                  id="coverImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                {uploading && (
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    上传中...
                  </p>
                )}
                {formData.coverImageUrl && (
                  <div className="mt-4">
                    <img 
                      src={formData.coverImageUrl} 
                      alt="Preview"
                      className="max-w-full h-48 object-cover rounded border"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateDialogOpen(false);
              resetForm();
            }}>
              取消
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑活动</DialogTitle>
            <DialogDescription>修改活动信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-title">标题 *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="活动标题"
              />
            </div>
            <div>
              <Label htmlFor="edit-description">描述 *</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="活动描述"
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-eventDate">活动日期 *</Label>
                <Input
                  id="edit-eventDate"
                  type="date"
                  value={formData.eventDate}
                  onChange={(e) => {
                    const date = e.target.value;
                    const year = new Date(date).getFullYear();
                    setFormData({ ...formData, eventDate: date, year });
                  }}
                />
              </div>
              <div>
                <Label htmlFor="edit-year">年份</Label>
                <Input
                  id="edit-year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-location">地点</Label>
              <Input
                id="edit-location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="活动地点"
              />
            </div>
            <div>
              <Label htmlFor="edit-ticketUrl">购票链接</Label>
              <Input
                id="edit-ticketUrl"
                value={formData.ticketUrl}
                onChange={(e) => setFormData({ ...formData, ticketUrl: e.target.value })}
                placeholder="购票页面URL（可选）"
              />
            </div>
            <div>
              <Label htmlFor="edit-coverImage">封面图片</Label>
              <div className="mt-2">
                <Input
                  id="edit-coverImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                {uploading && (
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    上传中...
                  </p>
                )}
                {formData.coverImageUrl && (
                  <div className="mt-4">
                    <img 
                      src={formData.coverImageUrl} 
                      alt="Preview"
                      className="max-w-full h-48 object-cover rounded border"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsEditDialogOpen(false);
              setEditingActivity(null);
              resetForm();
            }}>
              取消
            </Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteActivityId !== null} onOpenChange={() => setDeleteActivityId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              此操作无法撤销。确定要删除这个活动吗?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

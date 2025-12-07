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
import { Plus, Pencil, Trash2, Home as HomeIcon, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function QuickLinksAdmin() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteLinkId, setDeleteLinkId] = useState<number | null>(null);
  const [editingLink, setEditingLink] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    url: "",
    icon: "",
    sortOrder: 0,
  });

  const utils = trpc.useUtils();
  const { data: quickLinks, isLoading: linksLoading } = trpc.quickLinks.list.useQuery();
  
  const createMutation = trpc.quickLinks.create.useMutation({
    onSuccess: () => {
      utils.quickLinks.list.invalidate();
      setIsCreateDialogOpen(false);
      resetForm();
      toast.success("快捷入口创建成功");
    },
    onError: (error) => {
      toast.error(`创建失败: ${error.message}`);
    },
  });

  const updateMutation = trpc.quickLinks.update.useMutation({
    onSuccess: () => {
      utils.quickLinks.list.invalidate();
      setIsEditDialogOpen(false);
      resetForm();
      toast.success("快捷入口更新成功");
    },
    onError: (error) => {
      toast.error(`更新失败: ${error.message}`);
    },
  });

  const deleteMutation = trpc.quickLinks.delete.useMutation({
    onSuccess: () => {
      utils.quickLinks.list.invalidate();
      setDeleteLinkId(null);
      toast.success("快捷入口删除成功");
    },
    onError: (error) => {
      toast.error(`删除失败: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      url: "",
      icon: "",
      sortOrder: 0,
    });
    setEditingLink(null);
  };

  const handleCreate = () => {
    createMutation.mutate({
      title: formData.title,
      description: formData.description || undefined,
      url: formData.url,
      icon: formData.icon || undefined,
      sortOrder: formData.sortOrder,
    });
  };

  const handleEdit = (link: any) => {
    setEditingLink(link);
    setFormData({
      title: link.title,
      description: link.description || "",
      url: link.url,
      icon: link.icon || "",
      sortOrder: link.sortOrder,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = () => {
    if (!editingLink) return;
    
    updateMutation.mutate({
      id: editingLink.id,
      title: formData.title,
      description: formData.description || undefined,
      url: formData.url,
      icon: formData.icon || undefined,
      sortOrder: formData.sortOrder,
    });
  };

  const handleDelete = () => {
    if (deleteLinkId) {
      deleteMutation.mutate({ id: deleteLinkId });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>加载中...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>权限不足</CardTitle>
            <CardDescription>您需要管理员权限才能访问此页面</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")}>返回首页</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="container max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setLocation("/")}
            >
              <HomeIcon className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">快捷入口管理</h1>
              <p className="text-muted-foreground">管理首页快捷入口链接</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setLocation("/admin")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回活动管理
            </Button>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              添加快捷入口
            </Button>
          </div>
        </div>

        {/* Quick Links Table */}
        <Card>
          <CardHeader>
            <CardTitle>快捷入口列表</CardTitle>
            <CardDescription>当前共有 {quickLinks?.length || 0} 个快捷入口</CardDescription>
          </CardHeader>
          <CardContent>
            {linksLoading ? (
              <p>加载中...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>排序</TableHead>
                    <TableHead>标题</TableHead>
                    <TableHead>描述</TableHead>
                    <TableHead>URL</TableHead>
                    <TableHead>图标</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quickLinks?.map((link) => (
                    <TableRow key={link.id}>
                      <TableCell>{link.sortOrder}</TableCell>
                      <TableCell className="font-medium">{link.title}</TableCell>
                      <TableCell className="max-w-xs truncate">{link.description}</TableCell>
                      <TableCell className="max-w-xs truncate text-blue-600">{link.url}</TableCell>
                      <TableCell>{link.icon}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleEdit(link)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => setDeleteLinkId(link.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Create Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>添加快捷入口</DialogTitle>
              <DialogDescription>创建新的首页快捷入口链接</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">标题 *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="例如：企业邮箱"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">描述</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="例如：访问官方企业邮箱系统"
                  rows={2}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="url">URL *</Label>
                <Input
                  id="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="icon">图标名称（Lucide图标）</Label>
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="例如：Mail, Globe, ExternalLink"
                />
                <p className="text-xs text-muted-foreground">
                  参考：<a href="https://lucide.dev/icons/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">https://lucide.dev/icons/</a>
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sortOrder">排序</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleCreate} disabled={!formData.title || !formData.url}>
                创建
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>编辑快捷入口</DialogTitle>
              <DialogDescription>修改快捷入口信息</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-title">标题 *</Label>
                <Input
                  id="edit-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-description">描述</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-url">URL *</Label>
                <Input
                  id="edit-url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-icon">图标名称（Lucide图标）</Label>
                <Input
                  id="edit-icon"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  参考：<a href="https://lucide.dev/icons/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">https://lucide.dev/icons/</a>
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-sortOrder">排序</Label>
                <Input
                  id="edit-sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleUpdate} disabled={!formData.title || !formData.url}>
                更新
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteLinkId !== null} onOpenChange={() => setDeleteLinkId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除</AlertDialogTitle>
              <AlertDialogDescription>
                您确定要删除这个快捷入口吗？此操作无法撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

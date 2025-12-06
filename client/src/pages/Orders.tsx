import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, ShoppingBag, CheckCircle2, XCircle, Clock, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";

export default function Orders() {
  const { user, isAuthenticated, loading } = useAuth();
  const { data: orders, isLoading, refetch } = trpc.orders.myOrders.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Check for session_id in URL (redirect from Stripe)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    
    if (sessionId) {
      toast.success("支付成功！", {
        description: "您的订单已完成，感谢您的购买",
      });
      // Remove session_id from URL
      window.history.replaceState({}, "", "/orders");
      // Refetch orders to show the new one
      refetch();
    }
  }, [refetch]);

  const formatPrice = (cents: number, currency: string) => {
    const amount = cents / 100;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-500">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            已完成
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            待支付
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            失败
          </Badge>
        );
      case "refunded":
        return (
          <Badge variant="outline">
            <RotateCcw className="w-3 h-3 mr-1" />
            已退款
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[oklch(0.95_0.02_85)] to-white">
        <Card className="w-full max-w-md mx-4">
          <CardHeader className="text-center">
            <CardTitle>请先登录</CardTitle>
            <CardDescription>查看订单需要登录账号</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>登录</a>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <a href="/">返回首页</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[oklch(0.95_0.02_85)] to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center">
              <span className="text-2xl">🎵</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">CISUMVERSE</h1>
              <p className="text-sm text-muted-foreground">我的订单</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" asChild>
              <a href="/shop">继续购物</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="/">返回首页</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">我的订单</h2>
          <p className="text-muted-foreground">查看您的购买记录</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : orders && orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">订单 #{order.id}</CardTitle>
                      <CardDescription>{formatDate(order.createdAt)}</CardDescription>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">金额</span>
                      <span className="font-semibold">
                        {formatPrice(order.amount, order.currency)}
                      </span>
                    </div>
                    {order.customerEmail && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">邮箱</span>
                        <span>{order.customerEmail}</span>
                      </div>
                    )}
                    {order.stripePaymentIntentId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">支付ID</span>
                        <span className="text-sm font-mono">
                          {order.stripePaymentIntentId}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">暂无订单</h3>
            <p className="text-muted-foreground mb-6">您还没有购买任何商品</p>
            <Button asChild>
              <a href="/shop">去商店看看</a>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

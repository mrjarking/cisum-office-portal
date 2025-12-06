import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export default function Shop() {
  const { user, isAuthenticated } = useAuth();
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const createCheckoutMutation = trpc.stripe.createCheckoutSession.useMutation();

  const handlePurchase = async (productId: number) => {
    if (!isAuthenticated) {
      toast.error("请先登录", {
        description: "购买产品前需要登录账号",
        action: {
          label: "去登录",
          onClick: () => window.location.href = getLoginUrl(),
        },
      });
      return;
    }

    try {
      toast.info("正在创建支付会话...");
      const result = await createCheckoutMutation.mutateAsync({ productId });
      
      if (result.url) {
        toast.success("正在跳转到支付页面...");
        window.open(result.url, "_blank");
      }
    } catch (error: any) {
      toast.error("创建支付会话失败", {
        description: error.message || "请稍后重试",
      });
    }
  };

  const formatPrice = (cents: number, currency: string) => {
    const amount = cents / 100;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  };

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
              <p className="text-sm text-muted-foreground">商店</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Button variant="outline" asChild>
                  <a href="/orders">我的订单</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/">返回首页</a>
                </Button>
              </>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>登录</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">演出门票</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            购买Cisum精彩演出的门票，与艺术家近距离互动
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                {product.imageUrl && (
                  <div className="aspect-video overflow-hidden bg-muted">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                  {product.description && (
                    <CardDescription className="line-clamp-2">
                      {product.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {formatPrice(product.price, product.currency)}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => handlePurchase(product.id)}
                    disabled={createCheckoutMutation.isPending}
                  >
                    {createCheckoutMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        处理中...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        立即购买
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">暂无商品</h3>
            <p className="text-muted-foreground">敬请期待更多精彩演出</p>
          </div>
        )}
      </main>
    </div>
  );
}

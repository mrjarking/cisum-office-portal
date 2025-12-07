import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Music, Globe, Smartphone, Facebook, Instagram, Youtube, ShoppingCart, Mail } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { ActivityCarousel } from "@/components/ActivityCarousel";

export default function Home() {
  const { data: activities, isLoading } = trpc.activities.list.useQuery();
  const { data: quickLinks } = trpc.quickLinks.list.useQuery();
  const { data: socialMedia } = trpc.socialMedia.list.useQuery();
  const { data: appDownloads } = trpc.appDownloads.list.useQuery();

  const getIcon = (iconName?: string | null) => {
    if (!iconName) return ExternalLink;
    const Icon = (LucideIcons as any)[iconName];
    return Icon || ExternalLink;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="container max-w-6xl mx-auto text-center">
          {/* Logo */}
          <div className="mb-8 flex justify-center">
            <img 
              src="/cisum-logo.png" 
              alt="CISUM Logo" 
              className="w-48 h-48 object-contain"
            />
          </div>
          
          {/* Brand Name */}
          <h1 className="text-6xl font-bold mb-4 text-foreground">
            CISUM
          </h1>
          
          {/* Slogan */}
          <p className="text-2xl mb-12 text-foreground font-medium">
            Connecting Fans & Empowering Artists
          </p>
          
          {/* Quick Links Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {quickLinks?.map((link) => {
              const Icon = getIcon(link.icon);
              return (
                <Card key={link.id} className="bg-card hover:shadow-xl transition-shadow border-2 border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-card-foreground">
                      <Icon className="w-5 h-5 text-primary" />
                      {link.title}
                    </CardTitle>
                    {link.description && (
                      <CardDescription className="text-muted-foreground">
                        {link.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <Button 
                      variant="default" 
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => window.open(link.url, "_blank")}
                    >
                      访问
                    </Button>
                  </CardContent>
                </Card>
              );
            })}


          </div>

          {/* App Download Section */}
          <div className="mt-12 max-w-5xl mx-auto">
            <Card className="bg-card border-2 border-border">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2 text-card-foreground text-2xl">
                  <Smartphone className="w-6 h-6 text-primary" />
                  App 下载
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  下载CISUM移动应用
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap justify-center gap-4">
                  {appDownloads?.map((app) => (
                    <Button 
                      key={app.id}
                      variant="outline" 
                      className="min-w-[140px]"
                      onClick={() => window.open(app.url, "_blank")}
                    >
                      {app.platform}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Social Media Section */}
          <div className="mt-8 max-w-5xl mx-auto">
            <Card className="bg-card border-2 border-border">
              <CardHeader>
                <CardTitle className="text-center text-card-foreground text-xl">
                  社交媒体
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  关注我们的社交平台
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap justify-center gap-4">
                  {socialMedia?.map((social) => {
                    const Icon = getIcon(social.icon);
                    return (
                      <Button 
                        key={social.id}
                        variant="outline" 
                        size="lg"
                        onClick={() => window.open(social.url, "_blank")}
                        title={social.platform}
                      >
                        <Icon className="w-5 h-5 mr-2" />
                        {social.platform}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Activities Scrolling Section */}
      <section className="py-16 px-4 bg-card overflow-hidden">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-card-foreground">
              演出活动 Activities
            </h2>
            <p className="text-lg text-muted-foreground">
              最新的演出和活动信息
            </p>
          </div>

          {/* Scrolling Container */}
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">加载中...</p>
            </div>
          ) : activities && activities.length > 0 ? (
            <ActivityCarousel activities={activities} />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">暂无活动信息</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-secondary text-secondary-foreground">
        <div className="container max-w-6xl mx-auto text-center">
          <p className="text-sm">
            © 2025 Cisumverse. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Music, Globe, Smartphone, Facebook, Instagram, Youtube, ShoppingCart } from "lucide-react";

export default function Home() {
  const { data: activities, isLoading } = trpc.activities.list.useQuery();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="container max-w-6xl mx-auto text-center">
          {/* Logo */}
          <div className="mb-8 flex justify-center">
            <div className="w-32 h-32 bg-secondary rounded-full flex items-center justify-center shadow-lg">
              <Music className="w-16 h-16 text-primary" />
            </div>
          </div>
          
          {/* Brand Name */}
          <h1 className="text-6xl font-bold mb-4 text-foreground">
            CISUMVERSE
          </h1>
          
          {/* Slogan */}
          <p className="text-2xl mb-12 text-foreground font-medium">
            Connecting Fans & Empowering Artists
          </p>
          
          {/* Quick Links Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Official Website */}
            <Card className="bg-card hover:shadow-xl transition-shadow border-2 border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <Globe className="w-5 h-5 text-primary" />
                  官方网站
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  访问Cisumverse官方网站
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="default" 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => window.open("http://www.cisumverse.com", "_blank")}
                >
                  进入官网
                </Button>
              </CardContent>
            </Card>

            {/* Lark Suite */}
            <Card className="bg-card hover:shadow-xl transition-shadow border-2 border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <ExternalLink className="w-5 h-5 text-primary" />
                  飞书办公系统
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  访问官方办公协作平台
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="default" 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => window.open("https://larksuite.com", "_blank")}
                >
                  进入飞书
                </Button>
              </CardContent>
            </Card>

            {/* Enterprise Email */}
            <Card className="bg-card hover:shadow-xl transition-shadow border-2 border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <ExternalLink className="w-5 h-5 text-primary" />
                  企业邮箱
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  访问官方企业邮箱系统
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="default" 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => window.open("https://mail.cisum.hk", "_blank")}
                >
                  进入邮箱
                </Button>
              </CardContent>
            </Card>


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
                  下载Cisumverse移动应用
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button 
                    variant="outline" 
                    className="min-w-[140px]"
                    onClick={() => window.open("https://apps.apple.com/hk/app/cisumverse/id6752841151", "_blank")}
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.1 22C7.79 22.05 6.8 20.68 5.96 19.47C4.25 17 2.94 12.45 4.7 9.39C5.57 7.87 7.13 6.91 8.82 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.09 16.67C20.06 16.74 19.67 18.11 18.71 19.5M13 3.5C13.73 2.67 14.94 2.04 15.94 2C16.07 3.17 15.6 4.35 14.9 5.19C14.21 6.04 13.07 6.7 11.95 6.61C11.8 5.46 12.36 4.26 13 3.5Z"/>
                    </svg>
                    iOS
                  </Button>
                  <Button 
                    variant="outline" 
                    className="min-w-[140px]"
                    onClick={() => window.open("https://play.google.com/store/apps/details?id=com.cisum.verse", "_blank")}
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                    </svg>
                    Android
                  </Button>
                  <Button 
                    variant="outline" 
                    className="min-w-[140px]"
                    onClick={() => window.open("https://cdn.cisumverse.com/app/cisum/apk/prod/cisumverse-latest.apk", "_blank")}
                  >
                    <Smartphone className="w-5 h-5 mr-2" />
                    APK
                  </Button>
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
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={() => window.open("https://www.facebook.com/people/Cisumverse/61578931391138/", "_blank")}
                  >
                    <Facebook className="w-5 h-5 mr-2" />
                    Facebook
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={() => window.open("https://www.instagram.com/cisum.verse", "_blank")}
                  >
                    <Instagram className="w-5 h-5 mr-2" />
                    Instagram
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={() => window.open("https://x.com/Cisumverse", "_blank")}
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    X
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={() => window.open("https://www.youtube.com/@Cisumverse", "_blank")}
                  >
                    <Youtube className="w-5 h-5 mr-2" />
                    YouTube
                  </Button>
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
            <div className="relative">
              <div className="overflow-hidden">
                <div className="flex animate-scroll-left gap-6">
                  {/* First set of activities */}
                  {activities.map((activity) => (
                    <div 
                      key={`first-${activity.id}`}
                      className="flex-shrink-0 w-[350px]"
                    >
                      <Card className="bg-background border-2 border-border hover:shadow-xl transition-all duration-300 h-[480px] flex flex-col overflow-hidden">
                        {activity.coverImageUrl && (
                          <div className="w-full h-[240px] overflow-hidden">
                            <img 
                              src={activity.coverImageUrl} 
                              alt={activity.title}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <CardHeader className="flex-shrink-0 pb-3">
                          <CardTitle className="text-lg text-foreground line-clamp-2 leading-tight">
                            {activity.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-hidden">
                          <p className="text-muted-foreground text-sm line-clamp-4 leading-relaxed">
                            {activity.description}
                          </p>
                          {activity.location && (
                            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <span className="line-clamp-1">{activity.location}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                  {/* Duplicate set for seamless loop */}
                  {activities.map((activity) => (
                    <div 
                      key={`second-${activity.id}`}
                      className="flex-shrink-0 w-[350px]"
                    >
                      <Card className="bg-background border-2 border-border hover:shadow-xl transition-all duration-300 h-[480px] flex flex-col overflow-hidden">
                        {activity.coverImageUrl && (
                          <div className="w-full h-[240px] overflow-hidden">
                            <img 
                              src={activity.coverImageUrl} 
                              alt={activity.title}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <CardHeader className="flex-shrink-0 pb-3">
                          <CardTitle className="text-lg text-foreground line-clamp-2 leading-tight">
                            {activity.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-hidden">
                          <p className="text-muted-foreground text-sm line-clamp-4 leading-relaxed">
                            {activity.description}
                          </p>
                          {activity.location && (
                            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <span className="line-clamp-1">{activity.location}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            </div>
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

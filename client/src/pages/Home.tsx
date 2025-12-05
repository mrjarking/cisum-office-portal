import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExternalLink, Calendar, MapPin, Music } from "lucide-react";
import { format } from "date-fns";

export default function Home() {
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const { data: activities, isLoading } = trpc.activities.list.useQuery({ year: selectedYear });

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
          
          {/* Quick Links */}
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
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
        </div>
      </section>

      {/* Activities Timeline Section */}
      <section className="py-16 px-4 bg-card">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-card-foreground">
              演出活动 Activities
            </h2>
            <p className="text-lg text-muted-foreground">
              最新的演出和活动信息
            </p>
          </div>

          {/* Year Filter */}
          <div className="flex justify-center mb-8">
            <Tabs value={selectedYear.toString()} onValueChange={(val) => setSelectedYear(Number(val))}>
              <TabsList className="bg-muted">
                <TabsTrigger value="2025" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  2025
                </TabsTrigger>
                <TabsTrigger value="2024" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  2024
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Activities Timeline */}
          <div className="space-y-6">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">加载中...</p>
              </div>
            ) : activities && activities.length > 0 ? (
              activities.map((activity) => (
                <Card key={activity.id} className="bg-background border-2 border-border hover:shadow-lg transition-shadow">
                  <div className="md:flex">
                    {activity.coverImageUrl && (
                      <div className="md:w-1/3">
                        <img 
                          src={activity.coverImageUrl} 
                          alt={activity.title}
                          className="w-full h-64 md:h-full object-cover rounded-t-lg md:rounded-l-lg md:rounded-t-none"
                        />
                      </div>
                    )}
                    <div className={activity.coverImageUrl ? "md:w-2/3" : "w-full"}>
                      <CardHeader>
                        <CardTitle className="text-2xl text-foreground">{activity.title}</CardTitle>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(activity.eventDate), "yyyy-MM-dd")}
                          </span>
                          {activity.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {activity.location}
                            </span>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-foreground whitespace-pre-wrap">{activity.description}</p>
                      </CardContent>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">暂无{selectedYear}年的活动信息</p>
              </div>
            )}
          </div>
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

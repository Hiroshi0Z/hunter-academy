import Link from "next/link";
import { Building2, Phone, FileSearch, Map, ChevronRight, Sparkles, Layers } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const modules = [
  {
    title: "大厂职级体系",
    description: "互联网公司办公园区地图 + 各厂职级对照与晋升路线图",
    icon: Map,
    href: "/modules/company",
    badge: "核心",
  },
  {
    title: "职位分类",
    description: "AI 公司典型职位类型、级别范围与猎头关注要点",
    icon: Layers,
    href: "/modules/job-types",
    badge: "核心",
  },
  {
    title: "大厂绩效说明",
    description: "各厂绩效制度、考核周期、奖金结构与潜规则",
    icon: FileSearch,
    href: "/modules/performance",
    badge: "核心",
  },
  {
    title: "打电话训练营",
    description: "模拟真实猎头电话，挖掘候选人 7 项关键信息，通话后评估覆盖度",
    icon: Phone,
    href: "/modules/call-training",
    badge: "互动",
  },
  {
    title: "简历筛选闯关",
    description: "真实简历案例，逐级挑战，练就火眼金睛",
    icon: FileSearch,
    href: "/modules/resume",
    badge: "闯关",
  },
  {
    title: "更多模块即将上线",
    description: "面试辅导、Offer 谈判、BD 话术……持续更新中",
    icon: Sparkles,
    href: "#",
    badge: "预告",
    disabled: true,
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="border-b bg-background">
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <div className="flex flex-col items-center text-center gap-4">
            <Badge variant="secondary" className="mb-2">
              Beta
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              Hunter Academy
            </h1>
            <p className="max-w-[600px] text-muted-foreground text-lg md:text-xl leading-relaxed">
              猎头新人成长平台 — 从大厂认知到实战技能，一站式互动学习
            </p>
          </div>
        </div>
      </section>

      {/* Module Grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="mb-10">
          <h2 className="text-2xl font-semibold tracking-tight">学习模块</h2>
          <p className="text-muted-foreground mt-1">选择模块开始你的猎头成长之旅</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => (
            <Link
              key={mod.title}
              href={mod.href}
              className={mod.disabled ? "pointer-events-none" : ""}
            >
              <Card
                className={`group h-full transition-shadow hover:shadow-md ${
                  mod.disabled ? "opacity-50" : "cursor-pointer"
                }`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                      <mod.icon className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px]">
                        {mod.badge}
                      </Badge>
                      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                  <CardTitle className="mt-3 text-base">{mod.title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {mod.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <p className="text-center text-xs text-muted-foreground">
            Hunter Academy · 猎头新人成长平台 · Built with shadcn/ui
          </p>
        </div>
      </footer>
    </main>
  );
}

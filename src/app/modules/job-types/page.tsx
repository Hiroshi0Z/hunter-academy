import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Code, Lightbulb, Briefcase, Calculator } from "lucide-react";

const categories = [
  {
    title: "技术类",
    icon: Code,
    color: "text-blue-600 bg-blue-50 dark:bg-blue-950",
    desc: "研发与工程岗位，是 AI 公司的核心生产力。",
    roles: [
      { name: "算法工程师（NLP/CV/语音/推荐）", desc: "模型研发、训练、优化，顶会论文与开源贡献是硬通货", level: "P6-P10" },
      { name: "大模型训练/微调工程师", desc: "预训练、SFT、RLHF、模型压缩与部署", level: "P7-P10" },
      { name: "后端开发工程师", desc: "服务端架构、API 设计、高并发系统", level: "P5-P9" },
      { name: "前端开发工程师", desc: "Web/移动端界面、交互体验、数据可视化", level: "P5-P8" },
      { name: "全栈工程师", desc: "前后端打通，快速迭代产品原型", level: "P6-P8" },
      { name: "测试开发 / QA", desc: "自动化测试框架、性能测试、质量保障", level: "P5-P8" },
      { name: "数据工程师", desc: "数据管道、ETL、数据仓库、实时计算", level: "P6-P9" },
      { name: "MLOps / 运维工程师", desc: "模型部署监控、CI/CD、GPU 集群调度", level: "P7-P9" },
      { name: "安全工程师", desc: "模型安全、对抗攻击防御、数据隐私合规", level: "P7-P9" },
      { name: "研究科学家 / 研究员", desc: "基础模型研究、新架构探索、顶会论文产出", level: "P8-P12" },
    ],
  },
  {
    title: "产运类",
    icon: Lightbulb,
    color: "text-amber-600 bg-amber-50 dark:bg-amber-950",
    desc: "定义产品方向，驱动增长与用户价值。",
    roles: [
      { name: "AI 产品经理", desc: "理解模型能力边界，设计 AI 产品形态与交互", level: "P6-P9" },
      { name: "策略产品经理", desc: "搜索/推荐策略、A/B 实验、效果评估", level: "P6-P9" },
      { name: "用户运营", desc: "用户增长、留存、激活，社群与活动运营", level: "P4-P7" },
      { name: "内容运营", desc: "技术博客、文档、开发者社区、新媒体运营", level: "P4-P7" },
      { name: "数据运营 / 数据分析师", desc: "业务数据分析、指标体系搭建、AB 实验", level: "P5-P8" },
      { name: "AI 训练师 / 标注管理", desc: "数据标注规范、质量管控、标注平台管理", level: "P4-P6" },
      { name: "解决方案架构师", desc: "客户技术方案设计、POC、落地交付", level: "P7-P9" },
    ],
  },
  {
    title: "销售类",
    icon: Briefcase,
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950",
    desc: "把技术产品卖出去，直接对营收负责。",
    roles: [
      { name: "大客户销售 (KA)", desc: "攻克头部客户，年单百万级以上，长周期复杂项目", level: "P6-P9" },
      { name: "行业销售总监", desc: "带领行业线 team 完成业绩，需深厚行业资源", level: "P8-P10" },
      { name: "区域销售经理", desc: "负责区域市场开拓与客户关系维护", level: "P6-P8" },
      { name: "FA（融资顾问）", desc: "为 AI 创业公司对接资本，需财务 + 行业双重认知", level: "VP 级" },
      { name: "商务拓展 (BD)", desc: "生态合作、渠道建设、战略伙伴关系", level: "P6-P9" },
      { name: "售前工程师", desc: "技术方案讲解、Demo 演示、POC 支持", level: "P6-P8" },
      { name: "客户成功 (CSM)", desc: "签约后客户持续服务、续费与增购", level: "P5-P7" },
    ],
  },
  {
    title: "职能类",
    icon: Calculator,
    color: "text-slate-600 bg-slate-50 dark:bg-slate-800",
    desc: "支撑公司运转的中后台岗位。",
    roles: [
      { name: "HRBP", desc: "业务搭档，招聘、绩效、人才盘点、文化建设", level: "P6-P9" },
      { name: "招聘专员 / TA", desc: "执行招聘流程，人才 sourcing 与面试协调", level: "P4-P7" },
      { name: "薪酬绩效 (C&B)", desc: "薪酬体系设计、期权方案、绩效考核制度", level: "P6-P8" },
      { name: "财务经理 / FP&A", desc: "预算管理、财务分析、现金流管控", level: "P6-P9" },
      { name: "法务", desc: "合同审核、知识产权、数据合规、融资支持", level: "P6-P9" },
      { name: "行政经理", desc: "办公空间管理、采购、员工福利与企业活动", level: "P4-P6" },
      { name: "GR / 政府关系", desc: "政策对接、资质申请、补贴申报", level: "P7-P10" },
      { name: "PR / 品牌", desc: "媒体关系、品牌传播、危机公关", level: "P6-P9" },
    ],
  },
];

export default function JobTypesPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI 公司职位分类</h1>
        <p className="text-muted-foreground mt-2">
          四大类职位体系，帮你在接触新岗位时快速定位类型、级别与筛选要点。
        </p>
      </div>

      {categories.map((cat) => (
        <Card key={cat.title}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${cat.color}`}>
                <cat.icon className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">{cat.title}</CardTitle>
                <CardDescription>{cat.desc}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 px-3 font-medium text-xs uppercase tracking-wider">职位</th>
                    <th className="text-left py-2 px-3 font-medium text-xs uppercase tracking-wider hidden sm:table-cell">职责说明</th>
                  </tr>
                </thead>
                <tbody>
                  {cat.roles.map((role) => (
                    <tr key={role.name} className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 px-3 font-medium">{role.name}</td>
                      <td className="py-2.5 px-3 text-muted-foreground hidden sm:table-cell">{role.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

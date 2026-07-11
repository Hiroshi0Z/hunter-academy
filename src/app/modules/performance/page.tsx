"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

// ── 数据 ──

interface PerformanceGrade {
  grade: string;
  label: string;
  bonus: string;        // 年终奖月数
  ratio?: string;       // 分布比例
  note?: string;        // 补充说明
}

interface CompanyData {
  name: string;
  logo?: string;
  grades: PerformanceGrade[];
  structure: string;    // 薪酬结构简述
  payoutTime: string;   // 发放时间
  features: string[];   // 亮点/潜规则
  source?: string;
}

const companies: CompanyData[] = [
  {
    name: "腾讯",
    grades: [
      { grade: "Outstanding", label: "突出", bonus: "5 个月及以上", ratio: "头部 ~10%", note: "核心事业群(WXG/IEG)可更高，视频号优秀者达 20-30 个月" },
      { grade: "Good", label: "良好", bonus: "4 个月（基准，可上浮）", ratio: "主体 ~70-80%", note: "大部分员工在此档" },
      { grade: "Underperform", label: "欠佳", bonus: "1-2 个月", ratio: "末位 ~10%", note: "连续欠佳有优化风险" },
    ],
    structure: "2024 年 7 月取消「13 薪」，将其平摊入 12 个月月薪；年终奖全面浮动化，纯业绩激励。",
    payoutTime: "春节前（通常除夕前）",
    features: [
      "事业群差异悬殊：WXG（微信）核心 8 个月+，IEG（游戏）天美/光子 5-10 个月，PCG 约 4 个月，CDG 3-4 个月",
      "2024 年改革后月薪提升约 20%，但年终奖「保底」感减弱",
      "游戏/微信两大现金牛部门是猎头挖人重点"
    ],
    source: "公开报道 & 脉脉"
  },
  {
    name: "阿里巴巴",
    grades: [
      { grade: "4.0", label: "杰出", bonus: "8-12 个月", ratio: "极少数", note: "需事业部级认可" },
      { grade: "3.75", label: "优秀", bonus: "5.5-6.5 个月 + 股票", ratio: "约 30%", note: "P7 以下侧重股票，P8+ 侧重现金；阿里云可达 6-7 个月 + 30-40w 长期激励" },
      { grade: "3.5", label: "合格", bonus: "3-4 个月", ratio: "约 60%", note: "大多数员工。加上 13 薪合计年包 16-17 薪" },
      { grade: "3.25", label: "待改进", bonus: "0 或极少", ratio: "约 10%", note: "连续两轮 3.25 可能被辞退" },
    ],
    structure: "13 薪（固定）+ 年终奖（浮动）+ 调薪 + 股权。不同事业部差异大。",
    payoutTime: "次年 4 月（财年制，每年 3 月 31 日截止）",
    features: [
      "事业部差异极大：阿里云 > 淘天 > 钉钉 / 饿了么",
      "P7 及以下以股票激励为主，P8 及以上以现金为主",
      "绩效 3.5+ 额外有绩效股票激励（分 4 年归属）",
      "「财年 4 月发」意味着候选人跳槽时间窗口在 5-6 月为佳"
    ],
    source: "公开报道 & 脉脉"
  },
  {
    name: "字节跳动",
    grades: [
      { grade: "E", label: "卓越", bonus: "现金最高 3 个月 + 绩效期权（大幅加码）", ratio: "极少数", note: "2025 年下限+3.5 月、上限+3 月；期权按月总包计算" },
      { grade: "M+", label: "优秀", bonus: "现金 ≤3 个月 + 绩效期权（上限+2.5 月）", ratio: "头部", note: "半年奖基数由月薪改为月总包（含期权）" },
      { grade: "M", label: "达标", bonus: "现金 ≤3 个月 + 绩效期权（上限+1.5 月）", ratio: "主体", note: "2025 年度奖金总投入较上年提升 35%" },
      { grade: "M-", label: "待改进", bonus: "极少或无", ratio: "末位", note: "有优化风险" },
    ],
    structure: "2024 年起调整为「现金 + 绩效期权」组合；期权按月匀速归属，最长 2 年。2025 年进一步上调激励月数。",
    payoutTime: "次年 3 月",
    features: [
      "半年奖 + 年终奖双轨制，全年两次绩效评估",
      "期权回购价逐年提升，实际理财属性增强",
      "2025 年起激励力度大幅提升，M+ 下限增加 1.5 个月",
      "猎头关注：期权归属节奏加快（按季度甚至更快），候选人「等归属」周期缩短"
    ],
    source: "内部邮件 & 公开报道"
  },
  {
    name: "百度",
    grades: [
      { grade: "E", label: "卓越", bonus: "5.6-6.4 个月（系数 1.4-1.6）", ratio: "头部", note: "" },
      { grade: "M+", label: "优秀", bonus: "4.8-5.6 个月（系数 1.2-1.4）", ratio: "", note: "" },
      { grade: "M", label: "达标", bonus: "3.2-4.0 个月（系数 0.8-1.0）", ratio: "主体", note: "" },
      { grade: "M-", label: "待改进", bonus: "0（自 2024 年起不参与分配）", ratio: "", note: "可能面临优化" },
      { grade: "I", label: "不合格", bonus: "0（不参与分配）", ratio: "末位", note: "可能面临优化" },
    ],
    structure: "标准 16 薪（12 月月薪 + 4 月年终基数 × 绩效系数）。无额外加码，按绩效差异化。",
    payoutTime: "次年 3 月",
    features: [
      "体系最「机械」：纯系数乘法，无部门加码、无股票叠加",
      "IDG（智能驾驶）曾出现整部门无年终奖",
      "猎头挖百度人：年终奖可预测性强，候选人能精确算出现金损失"
    ],
    source: "公开报道"
  },
  {
    name: "美团",
    grades: [
      { grade: "超出预期", label: "超越预期", bonus: "3.85-7.0 个月（系数 1.1-2.0）", ratio: "约 20%", note: "系数 2.0 极少见" },
      { grade: "符合预期", label: "达成预期", bonus: "2.8-3.5 个月（系数 0.8-1.0）", ratio: "约 70%", note: "大部分拿满 3.5 个月" },
      { grade: "未达预期", label: "未达预期", bonus: "1.4-2.1 个月（系数 0.4-0.6），极端为 0", ratio: "约 10%", note: "连续未达有优化风险" },
    ],
    structure: "基础年终奖 3.5 个月 × 绩效系数。L5 约 3.3 倍，L6/L7 约 2.8 倍，L8 约 2 倍（高 base 低倍数）。",
    payoutTime: "次年 4 月（3 月出绩效结果）",
    features: [
      "高职级（L8+）base 高但倍数低，总包未必比 L7 高很多",
      "同职级奖金金额趋同，个体差异小",
      "部分岗位（销售/BD）有季度奖金，不在此体系"
    ],
    source: "公开报道 & 脉脉"
  },
  {
    name: "快手",
    grades: [
      { grade: "S", label: "卓越", bonus: "8-12 个月", ratio: "极少数", note: "需公司级公示；2025 年额外+3 个月（7 月发放）" },
      { grade: "A", label: "优秀", bonus: "5-8 个月", ratio: "头部", note: "2025 年额外+1 个月（7 月发放）" },
      { grade: "B", label: "达标", bonus: "2-5 个月", ratio: "主体", note: "部门效益差时偏下限" },
      { grade: "C", label: "待改进", bonus: "0-2 个月", ratio: "末位", note: "有末位淘汰风险" },
      { grade: "D", label: "不合格", bonus: "0", ratio: "极少", note: "触发优化" },
    ],
    structure: "常规奖金 + 绩效额外激励（2025 年新增）。大部门 × 小部门绩效系数叠加。",
    payoutTime: "次年 1 月（春节前）；额外激励部分 7 月发放",
    features: [
      "部门绩效系数双重叠加，大部门效益对个人影响大",
      "电商/商业化部门绩效普遍好于其他部门",
      "2025 年起额外激励分两次发放（1 月 + 7 月），意在长期留才",
      "猎头注意：1 月发年终奖，2-3 月是挖人窗口"
    ],
    source: "公开报道 & 内部消息"
  },
  {
    name: "京东",
    grades: [
      { grade: "A+", label: "卓越", bonus: "10 倍月奖金（全年 22 薪）", ratio: "极少数", note: "部分部门 19 薪制下的 A+" },
      { grade: "A", label: "优秀", bonus: "9 倍月奖金（全年 21 薪）", ratio: "头部", note: "" },
      { grade: "B+", label: "良好", bonus: "7 倍月奖金（全年 19 薪）", ratio: "", note: "92% 员工可拿满或超额" },
      { grade: "B", label: "达标", bonus: "按 19 薪标准发放", ratio: "主体", note: "" },
      { grade: "C", label: "待改进", bonus: "极少或无", ratio: "末位", note: "" },
    ],
    structure: "大部分部门升级为 19 薪制（12 月固定 + 7 月年终奖），核心部门实现 20 薪（12 + 8）。采销团队平均 25 薪，上不封顶。",
    payoutTime: "春节前",
    features: [
      "2025 年集团年终奖总投入同比涨 70%，92% 员工拿满或超额",
      "采销部门（京东零售核心）奖金远超其他部门",
      "「19 薪制」在互联网大厂中独树一帜",
      "猎头挖人注意：JD 年终奖占年包比例偏高，需精确计算"
    ],
    source: "公开报道"
  },
  {
    name: "华为",
    grades: [
      { grade: "A", label: "杰出", bonus: "6-12 个月 + 分红", ratio: "头部 ~10%", note: "含 TUP/ESOP 分红" },
      { grade: "B+", label: "优秀", bonus: "4-6 个月 + 分红", ratio: "约 30%", note: "" },
      { grade: "B", label: "良好", bonus: "2-4 个月 + 分红", ratio: "主体 ~50%", note: "大部分员工在此档" },
      { grade: "C", label: "待改进", bonus: "0-1 个月", ratio: "约 10%", note: "连续 C 可能劝退" },
    ],
    structure: "月薪 + 年终奖 + 虚拟股分红（TUP/ESOP）。分红是华为薪酬最大变量。",
    payoutTime: "次年 4-5 月（分红通常在 5 月）",
    features: [
      "虚拟股分红是核心：入职满 3-5 年可达数十万分红",
      "绩效不仅影响年终奖，更影响配股额度",
      "「狼性文化」：A 档极少，B+ 已属优秀",
      "猎头需理解 TUP/ESOP 结构才能准确计算候选人年包"
    ],
    source: "公开信息"
  },
  {
    name: "拼多多",
    grades: [
      { grade: "A", label: "优秀", bonus: "6-10 个月", ratio: "头部", note: "业务线差异大" },
      { grade: "B", label: "达标", bonus: "2-4 个月", ratio: "主体", note: "" },
      { grade: "C", label: "待改进", bonus: "0-1 个月", ratio: "末位", note: "高强度 11-11-6 工作制" },
    ],
    structure: "信息较少公开，以现金为主，无大额股票激励。",
    payoutTime: "春节前",
    features: [
      "信息公开度低，内部差异大",
      "以高强度工作换取高现金回报（11-11-6 是常态）",
      "猎头注意：候选人总包中现金占比高，对跳槽现金诉求强烈"
    ],
    source: "脉脉 & 公开报道"
  },
];

// ── 组件 ──

export default function PerformancePage() {
  const [expandedCompany, setExpandedCompany] = useState<string | null>(null);
  const [filterGrade, setFilterGrade] = useState<string>("all");

  const toggleCompany = (name: string) => {
    setExpandedCompany(prev => (prev === name ? null : name));
  };

  // 过滤后的公司列表
  const filteredCompanies = filterGrade === "all"
    ? companies
    : companies.map(c => ({
        ...c,
        grades: c.grades.filter(g => g.grade === filterGrade || g.label.includes(filterGrade))
      })).filter(c => c.grades.length > 0);

  return (
    <div className="min-h-screen">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Link>
          <h1 className="text-sm font-semibold">大厂绩效 & 年终奖说明</h1>
          <div className="w-20" /> {/* 视觉平衡 */}
        </div>
      </div>

      {/* 内容 */}
      <main className="container mx-auto max-w-5xl px-4 py-8">
        {/* 引言 */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight mb-3">绩效制度速查</h2>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl">
            绩效等级直接决定年终奖月数和候选人年包。不同公司绩效文化差异巨大——有的「系数机械」可精确计算，
            有的「部门叠加」变量多。数据综合公开报道与脉脉信息，仅供参考，具体以各公司内部最新政策为准。
          </p>
        </div>

        {/* 公司卡片列表 */}
        <div className="space-y-4">
          {filteredCompanies.map((company) => (
            <div
              key={company.name}
              className="rounded-xl border border-border bg-card shadow-sm"
            >
              {/* 头部 */}
              <button
                onClick={() => toggleCompany(company.name)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/30 transition-colors rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary font-bold text-sm">
                    {company.name.slice(0, 1)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-base">{company.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {company.grades.length} 档绩效 · 发放：{company.payoutTime}
                    </p>
                  </div>
                </div>
                {expandedCompany === company.name ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                )}
              </button>

              {/* 展开内容 */}
              {expandedCompany === company.name && (
                <div className="px-5 pb-5 border-t border-border">
                  {/* 绩效等级表 */}
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground w-[80px]">等级</th>
                          <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground w-[80px]">名称</th>
                          <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground">年终奖月数</th>
                          <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground w-[90px]">分布比例</th>
                          <th className="text-left py-2.5 font-medium text-muted-foreground">补充说明</th>
                        </tr>
                      </thead>
                      <tbody>
                        {company.grades.map((g, i) => (
                          <tr key={i} className="border-b border-border/60 last:border-0">
                            <td className="py-3 pr-3">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted text-xs font-mono font-medium">
                                {g.grade}
                              </span>
                            </td>
                            <td className="py-3 pr-3 font-medium">{g.label}</td>
                            <td className={cn(
                              "py-3 pr-3 font-semibold",
                              g.bonus.startsWith("0") || g.bonus.startsWith("极少")
                                ? "text-destructive"
                                : "text-primary"
                            )}>
                              {g.bonus}
                            </td>
                            <td className="py-3 pr-3 text-muted-foreground text-xs">
                              {g.ratio || "-"}
                            </td>
                            <td className="py-3 text-muted-foreground text-xs leading-relaxed">
                              {g.note || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* 薪酬结构 */}
                  <div className="mt-5 p-4 rounded-lg bg-muted/40 border border-border/50">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">薪酬结构</h4>
                    <p className="text-sm leading-relaxed">{company.structure}</p>
                  </div>

                  {/* 发放时间 */}
                  <div className="mt-3 flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">发放时间：</span>
                    <span className="font-medium">{company.payoutTime}</span>
                  </div>

                  {/* 亮点 / 潜规则 */}
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">猎头关注点 & 潜规则</h4>
                    <ul className="space-y-1.5">
                      {company.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="mt-1.5 block w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 来源 */}
                  {company.source && (
                    <p className="mt-4 text-xs text-muted-foreground/60">
                      数据来源：{company.source}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 底部说明 */}
        <div className="mt-10 p-4 rounded-xl border border-border bg-muted/30">
          <h3 className="text-sm font-semibold mb-2">猎头使用指南</h3>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 block w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
              计算候选人「跳槽损失」时，按当前绩效档位 × 剩余月数比例估算未发年终奖
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 block w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
              阿里/美团 4 月发年终奖，5-6 月是黄金挖人窗口；腾讯/京东/快手春节前发，节后是窗口
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 block w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
              字节/华为有期权或分红，需理解归属/回购规则才能准确计算年包
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 block w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
              同绩效在不同事业群/部门之间年终奖差异巨大，不要只看公司整体数据
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}

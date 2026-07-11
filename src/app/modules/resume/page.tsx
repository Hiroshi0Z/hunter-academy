"use client";

import { useState } from "react";
import { Check, X, RotateCcw, GraduationCap, Briefcase, User, MapPin, Calendar, Award, ChevronRight, Trophy, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ========== 简历数据类型 ========== */
interface Resume {
  id: number;
  name: string;
  age: number;
  education: {
    school: string;
    degree: string;
    major: string;
    is985211: boolean;
    isOverseas: boolean;
    qsRank?: number;
    isZhuanshengben: boolean;
  };
  experience: {
    company: string;
    role: string;
    years: string;
    type: "big-tech" | "ai-startup" | "state-owned" | "small-private";
  }[];
  gapMonths: number;
  highlights: string[];
  result: "pass" | "reject";
  reason: string;
}

/* ========== 模拟简历数据 ========== */
const resumes: Resume[] = [
  // 第1关 - 简单：完美候选人 → 通过
  {
    id: 1,
    name: "候选人 A",
    age: 28,
    education: {
      school: "清华大学",
      degree: "硕士",
      major: "计算机科学与技术",
      is985211: true,
      isOverseas: false,
      isZhuanshengben: false,
    },
    experience: [
      { company: "字节跳动", role: "算法工程师", years: "2021-2024", type: "big-tech" },
      { company: "智谱AI", role: "高级算法工程师", years: "2024-至今", type: "ai-startup" },
    ],
    gapMonths: 0,
    highlights: ["发表顶会论文 3 篇", "主导大模型微调项目", "开源项目 2k+ Star"],
    result: "pass",
    reason: "清华硕士 + 大厂经历 + AI创业公司，年龄28，无Gap，完美匹配。",
  },
  // 第2关 - 简单：专升本 → 淘汰
  {
    id: 2,
    name: "候选人 B",
    age: 31,
    education: {
      school: "XX大学（专升本）",
      degree: "本科",
      major: "软件工程",
      is985211: false,
      isOverseas: false,
      isZhuanshengben: true,
    },
    experience: [
      { company: "阿里云", role: "后端开发", years: "2019-2023", type: "big-tech" },
      { company: "百度", role: "高级后端开发", years: "2023-至今", type: "big-tech" },
    ],
    gapMonths: 0,
    highlights: ["全栈开发能力", "带过 5 人团队"],
    result: "reject",
    reason: "专升本身份一票否决。虽然大厂经历不错，但学历底线不达标。",
  },
  // 第3关 - 中等：985本科 + 海外顶级硕士 → 通过
  {
    id: 3,
    name: "候选人 C",
    age: 27,
    education: {
      school: "浙江大学 → 斯坦福大学",
      degree: "硕士",
      major: "人工智能",
      is985211: true,
      isOverseas: true,
      qsRank: 6,
      isZhuanshengben: false,
    },
    experience: [
      { company: "Google（实习）", role: "ML实习生", years: "2023-2024", type: "big-tech" },
      { company: "Minimax", role: "研究员", years: "2024-至今", type: "ai-startup" },
    ],
    gapMonths: 2,
    highlights: ["NeurIPS 一作", "斯坦福 AI Lab 研究员"],
    result: "pass",
    reason: "985本 + 斯坦福硕（QS 6），AI创业公司经历，年龄27，短暂Gap可接受。顶级候选人。",
  },
  // 第4关 - 中等：全国企经历 → 淘汰
  {
    id: 4,
    name: "候选人 D",
    age: 34,
    education: {
      school: "哈尔滨工业大学",
      degree: "硕士",
      major: "电子信息工程",
      is985211: true,
      isOverseas: false,
      isZhuanshengben: false,
    },
    experience: [
      { company: "中国移动研究院", role: "工程师", years: "2016-2020", type: "state-owned" },
      { company: "中国电信", role: "高级工程师", years: "2020-至今", type: "state-owned" },
    ],
    gapMonths: 0,
    highlights: ["通信协议专家", "5G 标准制定参与"],
    result: "reject",
    reason: "哈工大背景虽好，但全国企履历。国企文化不适应快节奏AI创业，且年龄偏大。",
  },
  // 第5关 - 中等：双非非民办 + 全大厂 → 通过
  {
    id: 5,
    name: "候选人 E",
    age: 29,
    education: {
      school: "深圳大学",
      degree: "本科",
      major: "计算机科学与技术",
      is985211: false,
      isOverseas: false,
      isZhuanshengben: false,
    },
    experience: [
      { company: "腾讯", role: "前端开发", years: "2019-2021", type: "big-tech" },
      { company: "字节跳动", role: "全栈工程师", years: "2021-2024", type: "big-tech" },
      { company: "月之暗面", role: "前端负责人", years: "2024-至今", type: "ai-startup" },
    ],
    gapMonths: 0,
    highlights: ["开源框架维护者", "从 0 搭建过百万 DAU 产品"],
    result: "pass",
    reason: "双非非民办本科（深大），腾讯+字节+AI创业公司，履历扎实，29岁黄金年龄。可通过。",
  },
  // 第6关 - 较难：全小公司（非AI） → 淘汰
  {
    id: 6,
    name: "候选人 F",
    age: 30,
    education: {
      school: "南京大学",
      degree: "硕士",
      major: "计算机应用",
      is985211: true,
      isOverseas: false,
      isZhuanshengben: false,
    },
    experience: [
      { company: "XX网络科技公司（40人）", role: "Java开发", years: "2018-2020", type: "small-private" },
      { company: "YY信息技术公司（80人）", role: "技术经理", years: "2020-2022", type: "small-private" },
      { company: "ZZ数据服务公司（50人）", role: "技术总监", years: "2022-至今", type: "small-private" },
    ],
    gapMonths: 0,
    highlights: ["技术管理经验", "全栈能力"],
    result: "reject",
    reason: "南大硕士背景好，但三段全是小公司，非AI方向。缺乏大厂历练，视野和工程规范存疑。",
  },
  // 第7关 - 较难：Gap一年以上 → 淘汰
  {
    id: 7,
    name: "候选人 G",
    age: 31,
    education: {
      school: "复旦大学",
      degree: "硕士",
      major: "数据科学",
      is985211: true,
      isOverseas: false,
      isZhuanshengben: false,
    },
    experience: [
      { company: "蚂蚁集团", role: "数据工程师", years: "2019-2023", type: "big-tech" },
      { company: "（Gap）", role: "自由职业/旅行", years: "2023-2025", type: "small-private" },
    ],
    gapMonths: 18,
    highlights: ["大数据平台搭建经验", "精通 Spark/Flink"],
    result: "reject",
    reason: "复旦硕士 + 蚂蚁经历优质，但 Gap 18 个月（超过1年红线）。稳定性风险太高，淘汰。",
  },
  // 第8关 - 困难：边缘候选人，需要细致判断 → 通过（勉强）
  {
    id: 8,
    name: "候选人 H",
    age: 33,
    education: {
      school: "武汉理工大学",
      degree: "本科",
      major: "软件工程",
      is985211: true,
      isOverseas: false,
      isZhuanshengben: false,
    },
    experience: [
      { company: "美团", role: "后端开发", years: "2016-2019", type: "big-tech" },
      { company: "小红书", role: "高级后端", years: "2019-2022", type: "big-tech" },
      { company: "光年之外", role: "后端架构师", years: "2022-至今", type: "ai-startup" },
    ],
    gapMonths: 3,
    highlights: ["Go 语言社区贡献者", "主导过日均亿级请求系统重构"],
    result: "pass",
    reason: "211本，美团+小红书+AI创业公司。年龄33略超32，但履历连贯、3个月Gap可解释，通过。",
  },
  // 第9关 - 困难：民办本科 → 淘汰
  {
    id: 9,
    name: "候选人 I",
    age: 26,
    education: {
      school: "北京城市学院",
      degree: "本科",
      major: "计算机科学与技术",
      is985211: false,
      isOverseas: false,
      isZhuanshengben: false,
    },
    experience: [
      { company: "百度", role: "测试开发", years: "2022-2024", type: "big-tech" },
      { company: "百川智能", role: "测试负责人", years: "2024-至今", type: "ai-startup" },
    ],
    gapMonths: 0,
    highlights: ["自动化测试框架搭建", "CI/CD 专家"],
    result: "reject",
    reason: "民办本科（北京城市学院）不达标。虽然百度和百川经历不错，但学历门槛不过。",
  },
  // 第10关 - 终极：QS 200+ 海外水硕 → 淘汰
  {
    id: 10,
    name: "候选人 J",
    age: 28,
    education: {
      school: "某QS 500+ 英国大学",
      degree: "硕士",
      major: "数据科学",
      is985211: false,
      isOverseas: true,
      qsRank: 550,
      isZhuanshengben: false,
    },
    experience: [
      { company: "快手", role: "数据分析师", years: "2022-2024", type: "big-tech" },
      { company: "零一万物", role: "数据工程师", years: "2024-至今", type: "ai-startup" },
    ],
    gapMonths: 0,
    highlights: ["AB实验平台设计", "增长数据分析"],
    result: "reject",
    reason: "QS 500+ 海外硕士含金量低，非211本科。虽然有大厂+AI创业公司经历，但学历不足以弥补。",
  },
];

/* ========== 子组件 ========== */

function EducationBadge({ edu }: { edu: Resume["education"] }) {
  const tags: string[] = [];
  if (edu.is985211) tags.push("985/211");
  if (edu.isOverseas && edu.qsRank) tags.push(`QS ${edu.qsRank}`);
  if (edu.isZhuanshengben) tags.push("专升本");
  return (
    <div className="flex flex-wrap gap-1.5 mt-1">
      {tags.map((t) => (
        <Badge key={t} variant={t === "专升本" ? "destructive" : "secondary"} className="text-[10px]">
          {t}
        </Badge>
      ))}
      {tags.length === 0 && !edu.isZhuanshengben && (
        <Badge variant="outline" className="text-[10px]">双非</Badge>
      )}
    </div>
  );
}

function CompanyTag({ exp }: { exp: Resume["experience"][0] }) {
  const colorMap = {
    "big-tech": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
    "ai-startup": "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
    "state-owned": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
    "small-private": "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
  };
  const labelMap = {
    "big-tech": "大厂",
    "ai-startup": "AI创业",
    "state-owned": "国企",
    "small-private": "小公司",
  };
  return (
    <span className={cn("inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium", colorMap[exp.type])}>
      {labelMap[exp.type]}
    </span>
  );
}

/* ========== 主页面 ========== */
export default function ResumeGamePage() {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [userChoice, setUserChoice] = useState<"pass" | "reject" | null>(null);
  const [finished, setFinished] = useState(false);

  const resume = resumes[current];
  const total = resumes.length;
  const progress = ((current) / total) * 100;

  const handleChoice = (choice: "pass" | "reject") => {
    if (answered) return;
    setUserChoice(choice);
    setAnswered(true);
    if (choice === resume.result) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (current + 1 >= total) {
      setFinished(true);
    } else {
      setCurrent((c) => c + 1);
      setAnswered(false);
      setUserChoice(null);
    }
  };

  const handleReset = () => {
    setCurrent(0);
    setScore(0);
    setAnswered(false);
    setUserChoice(null);
    setFinished(false);
  };

  /* 完成页面 */
  if (finished) {
    const rate = Math.round((score / total) * 100);
    let grade: { label: string; desc: string; color: string };
    if (rate >= 90) grade = { label: "资深猎头", desc: "你对AI赛道人才画像了如指掌！", color: "text-emerald-600" };
    else if (rate >= 70) grade = { label: "合格顾问", desc: "基本功扎实，再打磨一下边界 case。", color: "text-blue-600" };
    else if (rate >= 50) grade = { label: "初级顾问", desc: "方向是对的，还要多练练判断力。", color: "text-amber-600" };
    else grade = { label: "萌新上路", desc: "先记住这几条筛选铁律再来挑战。", color: "text-red-500" };

    return (
      <div className="flex items-center justify-center min-h-[80vh] px-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-12 pb-10 space-y-6">
            <Trophy className="mx-auto h-12 w-12 text-amber-500" />
            <div>
              <p className="text-sm text-muted-foreground mb-2">闯关完成</p>
              <p className="text-4xl font-bold">{score} / {total}</p>
              <p className={cn("text-lg font-semibold mt-2", grade.color)}>{grade.label}</p>
              <p className="text-sm text-muted-foreground mt-1">{grade.desc}</p>
            </div>
            <div className="space-y-2 text-left text-sm border rounded-lg p-4">
              <p className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">筛选铁律回顾</p>
              <ul className="space-y-1.5 text-muted-foreground">
                <li>· 专升本 → 一票否决</li>
                <li>· Gap 超过 12 个月 → 淘汰</li>
                <li>· 全国企履历 → 淘汰</li>
                <li>· 全小公司（非AI）→ 淘汰</li>
                <li>· 民办本科 → 学历不达标</li>
                <li>· 985 + 海外顶级硕士 → 加分</li>
                <li>· 大厂 + AI创业公司 → 最佳组合</li>
              </ul>
            </div>
            <Button onClick={handleReset} variant="outline" className="w-full">
              <RotateCcw className="h-4 w-4 mr-2" />
              再来一局
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  /* 游戏主界面 */
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* 进度条 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            第 {current + 1} / {total} 轮
          </span>
          <span className="font-medium">
            得分: {score}
          </span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* 简历卡片 */}
      <Card className={cn(
        "transition-all duration-300",
        answered && resume.result === "pass" && "ring-2 ring-emerald-500/30",
        answered && resume.result === "reject" && "ring-2 ring-red-500/30"
      )}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">{resume.name}</h2>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{resume.age} 岁</span>
              </div>
            </div>
            <EducationBadge edu={resume.education} />
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* 教育 */}
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <GraduationCap className="h-3.5 w-3.5" /> 教育背景
            </p>
            <p className="text-sm font-medium">{resume.education.school}</p>
            <p className="text-sm text-muted-foreground">
              {resume.education.degree} · {resume.education.major}
            </p>
          </div>

          {/* 工作经历 */}
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Briefcase className="h-3.5 w-3.5" /> 工作经历
            </p>
            <div className="space-y-2">
              {resume.experience.map((exp, i) => (
                <div key={i} className="flex items-center justify-between text-sm py-1.5 border-b border-border/50 last:border-0">
                  <div>
                    <span className="font-medium">{exp.company}</span>
                    <span className="text-muted-foreground ml-2">{exp.role}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{exp.years}</span>
                    <CompanyTag exp={exp} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gap 警示 */}
          {resume.gapMonths > 0 && (
            <div className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-xs",
              resume.gapMonths > 12
                ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
            )}>
              <Calendar className="h-3.5 w-3.5" />
              Gap {resume.gapMonths} 个月
              {resume.gapMonths > 12 && " — 超过一年红线"}
            </div>
          )}

          {/* 亮点 */}
          {resume.highlights.length > 0 && (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" /> 亮点
              </p>
              <div className="flex flex-wrap gap-1.5">
                {resume.highlights.map((h) => (
                  <span key={h} className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 判断区域 */}
          {!answered ? (
            <div className="flex gap-3 pt-3">
              <Button
                variant="outline"
                className="flex-1 h-12 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-800 dark:hover:bg-red-950"
                onClick={() => handleChoice("reject")}
              >
                <X className="h-5 w-5 mr-2" />
                淘汰
              </Button>
              <Button
                className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => handleChoice("pass")}
              >
                <Check className="h-5 w-5 mr-2" />
                通过
              </Button>
            </div>
          ) : (
            <div className="space-y-3 pt-3">
              {/* 结果反馈 */}
              <div className={cn(
                "rounded-lg p-4",
                userChoice === resume.result
                  ? "bg-emerald-50 border border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800"
                  : "bg-red-50 border border-red-200 dark:bg-red-950 dark:border-red-800"
              )}>
                <p className={cn(
                  "font-semibold text-sm mb-1",
                  userChoice === resume.result ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"
                )}>
                  {userChoice === resume.result ? "正确！" : "判断有误"}
                </p>
                <p className="text-sm text-muted-foreground">
                  正确答案：<span className={cn("font-semibold", resume.result === "pass" ? "text-emerald-600" : "text-red-600")}>
                    {resume.result === "pass" ? "通过" : "淘汰"}
                  </span>
                </p>
                <p className="text-sm mt-1.5 leading-relaxed">{resume.reason}</p>
              </div>

              <Button onClick={handleNext} className="w-full">
                {current + 1 < total ? (
                  <>下一题<ChevronRight className="h-4 w-4 ml-1" /></>
                ) : (
                  <>查看结果<Trophy className="h-4 w-4 ml-1" /></>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Phone, PhoneOff, Clock, Send, RefreshCw, Star, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// ── 类型 ──

interface CandidateSalary {
  annual: string; monthlyBase: string; bonusMonths: string;
  hasOptions: boolean; optionsDetail: string;
}
interface CandidateProfile {
  id: string; name: string; age: number;
  currentCompany: string; position: string; level: string; city: string;
  reason: string; salary: CandidateSalary; performance: string;
  interviewStatus: string; expectedSalary: string; targetCities: string[];
  personality: string; avatar: string; tags: string[];
  // 候选人的反问库（不同阶段用不同的）
  earlyQuestions: string[];    // 自我介绍后立刻问
  midQuestions: string[];      // 聊到一半问
  lateQuestions: string[];     // 快结束时问
}
interface Message {
  id: number; role: "user" | "candidate" | "system";
  text: string; timestamp: number;
}
type TopicKey = "reason" | "level" | "salary" | "performance" | "interview" | "expected" | "cities";
type Phase = "awaiting_intro" | "rapport" | "exchange" | "closing";

const topicMeta: Record<TopicKey, { label: string; icon: string }> = {
  reason: { label: "离职原因", icon: "💭" },
  level: { label: "当前职级", icon: "📊" },
  salary: { label: "薪资详情", icon: "💰" },
  performance: { label: "绩效情况", icon: "📈" },
  interview: { label: "面试进展", icon: "📋" },
  expected: { label: "期望薪资", icon: "🎯" },
  cities: { label: "目标城市", icon: "📍" },
};

// ── 候选人数据 ──

const candidates: CandidateProfile[] = [
  {
    id: "c1", name: "Alex", age: 29, avatar: "🧑‍💻",
    currentCompany: "字节跳动", position: "高级后端工程师", level: "2-2", city: "北京",
    personality: "理性沉稳，说话留有余地，但被问到点上会很坦诚",
    tags: ["主动看机会", "有期权", "多线程面试"],
    reason: "其实吧，主要是我们组去年换了老板。新来的带了一批他自己的人，技术方向我完全不认可。本来想再忍忍，结果今年绩效给我从 M+ 压到 M——之前连续三年 M+ 啊，你品品。那我就不想耗了，做的事越来越边缘，不走就是浪费自己时间。不过也不至于火烧眉毛，有好机会就聊，没合适的就继续苟。",
    salary: { annual: "95 万左右", monthlyBase: "base 48k，15 薪", bonusMonths: "之前 M+ 年终 3 个月，今年 M 估计就 2 个月出头", hasOptions: true, optionsDetail: "还剩差不多 2000 股没归属完，按内部回购价值个 30 万的样子，分四个季度跑完" },
    performance: "最近一次 M——新老板压的。之前连续三次 M+，在字节算挺稳的。",
    interviewStatus: "美团 L8 到 HR 面了，预计下周出结果。阿里 P7 二面过了等通知。还有一家 AI 创业公司在聊，感觉他们急缺人但给不到太高。",
    expectedSalary: "现在年包 95，跳的话怎么也得 110-120 吧，总不能平跳。期权的话看公司——前景好我可以接受期权多一些，但现金不能低于现在的 base。",
    targetCities: ["北京", "上海"],
    earlyQuestions: [
      "你说你是猎头对吧？是哪家公司的？",
      "你说的是什么方向的机会？什么阶段的公司？",
      "这个岗位大概给到什么范围？你先说个数我心里有个底。",
    ],
    midQuestions: [
      "对了，这个团队多少人？直属老板什么背景？",
      "他们为什么招这个人？是新增还是本来有人走了？",
      "你手头还有其他差不多 level 的岗位吗？",
    ],
    lateQuestions: [
      "行，大概了解了。你把 JD 发我微信吧，我先看看。",
      "这个流程大概多久？几轮面试？",
    ],
  },
  {
    id: "c2", name: "Luna", age: 27, avatar: "👩‍💼",
    currentCompany: "阿里巴巴", position: "产品经理", level: "P6", city: "杭州",
    personality: "焦虑但职业素养在线，语速偏快，偶尔自嘲",
    tags: ["被裁撤", "时间紧迫", "无期权", "薪资灵活"],
    reason: "唉……不瞒你说，我们整条业务线被裁了。上个月通知的，就剩两周缓冲了，社保下个月就断。说实话挺焦虑的。我之前做本地生活那块的，你也知道这两年这方向一直在缩。手上没有 offer，面了几家都在流程中，心里没底。加班我不怕，只要方向稳当——别再是那种做半年就被砍的业务线就行。",
    salary: { annual: "60 万出头", monthlyBase: "base 32k，标准 16 薪", bonusMonths: "去年 3.5，年终差不多 4 个月", hasOptions: false, optionsDetail: "没有股票——入职不到两年，还没拿到" },
    performance: "去年 3.5，前年也是 3.5……中规中矩吧，不是特别突出但也绝不垫底。主要业务线整体不行，个人绩效再好也没用。",
    interviewStatus: "字节一面过了等二面，感觉他们对我挺感兴趣。腾讯刚投 HR 还没联系。小红书做了笔试等结果。但都在流程中，没有一个有把握的……",
    expectedSalary: "说实话现在这情况不太敢多要……65-70 我就觉得 OK 了。但我更看重业务稳不稳定，别再是那种半年就裁的。",
    targetCities: ["杭州", "上海", "深圳"],
    earlyQuestions: [
      "不好意思先问一下，你这边是哪家猎头呀？",
      "是什么公司？做什么方向的？跟我之前经验匹配吗？",
      "他们大概能给到什么范围？我先了解一下……",
    ],
    midQuestions: [
      "这个岗位是急招还是正常流程？",
      "公司多大规模？融到哪一轮了？",
      "团队氛围怎么样？加班多吗？",
    ],
    lateQuestions: [
      "好的……那你把 JD 发我吧。对了你们流程大概多久？",
      "嗯行，加个微信吧，方便后面联系。",
    ],
  },
  {
    id: "c3", name: "David", age: 32, avatar: "🧔",
    currentCompany: "腾讯", position: "资深前端工程师", level: "T10", city: "深圳",
    personality: "自信但不傲慢，价值感很清晰，问题一针见血",
    tags: ["被动看机会", "高薪高绩效", "期望管理岗"],
    reason: "说实话我本来没在看，是你同行找我的。但你说完全不看也不可能——在腾讯五年了，确实有点腻。如果真有好的机会，我说的是真的好机会，不是随便一个 headcount——那我愿意聊聊。但我不急，条件不到心里那条线我不会动的。",
    salary: { annual: "130 万左右", monthlyBase: "base 58k，腾讯去年把 13 薪平摊到月薪了所以 12 个月", bonusMonths: "今年 Outstanding，正常 5 个月打底 + 部门加码多拿了 1 个月", hasOptions: true, optionsDetail: "股票都归属完了。之前 RSU 全在手里，现在市值大概还值大几十万" },
    performance: "今年冲击 Outstanding 成功了。之前连续几年 Good，今年老板明显想留我——给高绩效好让我别走。",
    interviewStatus: "没主动面。之前快手 HR 联系过但聊了一下觉得不对路就没推进。所以目前只有你这边在接触。",
    expectedSalary: "跳的话至少 150 往上。最好能有管理岗 scope 或技术负责人定位。纯 coding 的岗位现阶段不太会考虑，除非薪资特别有诚意。",
    targetCities: ["深圳", "新加坡"],
    earlyQuestions: [
      "你先跟我说说是什么公司？什么赛道？",
      "这个岗位定位是什么？带不带人？",
      "薪资预算大概多少？低于 150 的话咱就别往下聊了，别浪费彼此时间。",
    ],
    midQuestions: [
      "他们技术栈是什么？团队技术氛围怎么样？",
      "老板什么背景？在行业里有没有影响力？",
      "有没有海外办公室？新加坡那边有 hc 吗？",
    ],
    lateQuestions: [
      "嗯，你先把 JD 发过来我看看。如果合适我们再约时间细聊。",
    ],
  },
  {
    id: "c4", name: "Emma", age: 26, avatar: "👩‍🔬",
    currentCompany: "百度", position: "算法工程师", level: "T5", city: "北京",
    personality: "积极进取，聊到技术会兴奋，但谈到晋升就有点失落",
    tags: ["晋升受阻", "技术驱动", "年轻有冲劲"],
    reason: "我就是觉得晋升太慢了……T5 快三年了，每年绩效 M+ 就是不给我升 T6。同期进来的基本都走了，有的去字节有的去创业公司。我自认为技术不差——paper 也发了、项目也落地了——但百度这边晋升就是卡得死。我想做更前沿的事，大模型或者多模态方向都行。",
    salary: { annual: "55 万左右", monthlyBase: "base 28k，16 薪", bonusMonths: "绩效 M+ 年终大概 4.8 个月", hasOptions: false, optionsDetail: "T5 没有股票" },
    performance: "连续两年 M+，组里对我技术挺认可的。但晋升名额有限被卡了。坑少萝卜多。",
    interviewStatus: "字节 2-1 到二面了等 HR 面。一家 AI 创业公司给了 offer——60 万 + 期权，但我还在犹豫，A 轮公司期权到底值不值钱是问号。",
    expectedSalary: "我觉得 70-80 合理。创业公司那边 60 我觉得偏低，如果有大厂能给到这个数最好。创业公司的话我希望期权能值钱且估值合理。",
    targetCities: ["北京"],
    earlyQuestions: [
      "你这边是什么公司呀？做什么方向的？",
      "是做推荐、NLP 还是 CV？",
      "薪资大概范围？期权怎么算？",
    ],
    midQuestions: [
      "团队多少人？有发 paper 的传统吗？",
      "公司什么阶段？有盈利了吗？",
    ],
    lateQuestions: [
      "行，你把 JD 发我邮箱吧。我研究一下再跟你聊。",
    ],
  },
];

// ── 对话引擎 ──

// 开场白（候选人接电话）
const pickupLines: Record<string, string[]> = {
  c1: ["喂？你好。", "喂，哪位？"],
  c2: ["喂？你好哪位？（语速略快）", "喂？"],
  c3: ["你好。（沉稳）", "喂，你好。"],
  c4: ["喂？你好？", "你好，哪位？"],
};

// 自我介绍后的回应
const introResponses: Record<string, string[]> = {
  c1: [
    "哦……猎头是吧。行，你说说什么机会？我先听听。",
    "嗯，了解了。什么方向的岗位？你说说看。",
    "好。什么公司？大概什么 level？",
  ],
  c2: [
    "哦好的好的！什么机会？你详细说说？",
    "嗯嗯，什么方向？跟我之前做的匹配吗？",
    "好的……是什么公司呀？",
  ],
  c3: [
    "嗯。你说说看，什么公司？什么岗位？",
    "行，你先介绍下机会吧。我先听听值不值得往下聊。",
    "好。什么方向？我先了解一下。",
  ],
  c4: [
    "嗯好。什么公司？做什么方向的？",
    "OK，你说说什么机会？",
    "好的……是做推荐还是 NLP 还是 CV？",
  ],
};

// 用户回答反问后的正向反馈
const positiveFeedbacks: string[] = [
  "嗯嗯，了解了。",
  "好的，大概有概念了。",
  "行，听起来还行。",
  "哦这样啊……",
  "嗯……我大概明白了。",
];

// 话题回复模板（多版本）
interface TopicReplySet {
  first: string[];   // 第一次问
  deep: string[];    // 追问
}
const topicReplies: Record<TopicKey, (c: CandidateProfile) => TopicReplySet> = {
  reason: (c) => ({
    first: [c.reason],
    deep: ["对，大概就是这个情况。所以我确实在考虑动一动。", "反正现在就是这样的状态。你说说你的机会吧。", "嗯……这些就是主要原因。也不是一时冲动，想了有段时间了。"],
  }),
  level: (c) => ({
    first: [`我现在是 ${c.currentCompany} 的 ${c.level}，title 是 ${c.position}。`, `${c.level}。title 的话是 ${c.position}。在这个级别也待了一段时间了。`],
    deep: {
      "字节跳动": ["字节 2-2 差不多对标外面阿里 P7、腾讯 T9-T10 这个区间吧。", "拿到 2-2 也有一阵子了，就是没升上去——这也是我想走的原因之一。",],
      "阿里巴巴": ["阿里 P6 大概对标外面字节 2-1、腾讯 T8-T9。一年多没动了，这也是我看机会的原因。",],
      "腾讯": ["腾讯 T10 大概对标阿里 P8-、字节 3-1。算是比较 senior 的 IC 了。",],
      "百度": ["百度 T5 外面大概对标字节 2-1、阿里 P6。卡了快三年没升，这也是我想走的原因。",],
    }[c.currentCompany] || [""],
  }),
  salary: (c) => {
    const s = c.salary;
    const base = [
      `年包大概 ${s.annual}。base ${s.monthlyBase}，${s.bonusMonths}。${s.hasOptions ? `期权方面……${s.optionsDetail}` : `期权……${s.optionsDetail}`}`,
      `这么说吧——${s.annual}。具体拆一下：${s.monthlyBase}，${s.bonusMonths}。${s.hasOptions ? s.optionsDetail : s.optionsDetail}`,
    ];
    const deep = [
      "嗯对，大概就这个数。你那边给的岗位大概什么范围？",
      "对，基本就这样。跳槽的话未归属的期权肯定是会损失的，所以期望得把这个算进去。",
      "差不多就这些。你觉得市场上我这个 level 大概值多少？",
    ];
    return { first: base, deep };
  },
  performance: (c) => ({
    first: [c.performance],
    deep: ["对，大致就这样。其实绩效不完全看个人能力——团队和老板因素也很大。你懂的。", "嗯，所以单看绩效也不能完全反映一个人。我实际能力比纸面上的评级要强。",],
  }),
  interview: (c) => ({
    first: [c.interviewStatus],
    deep: ["对，反正多线并进吧。面试真的挺累的，每一轮都要准备。", "嗯，目前就是这个进展。所以你也看到了，我不是只能接你这一个机会。",],
  }),
  expected: (c) => ({
    first: [c.expectedSalary],
    deep: ["当然，具体还是看整体 package。我不是只看钱的人，但如果降薪跳那肯定不接受的。", "嗯，心里大概有个数。你那边如果能接近这个范围的话，我可以认真考虑。",],
  }),
  cities: (c) => ({
    first: [`我现在在${c.city}。看机会主要是${c.targetCities.join("、")}这几个城市。`, `${c.targetCities.join("、")}。${c.city}这边其实也待了很久了，但也不算排斥。`,],
    deep: [c.targetCities.length > 1 ? `对，${c.targetCities.join("和")}都可以。但更倾向${c.targetCities[0]}——朋友和人脉都在这边。` : `对，就${c.targetCities[0]}。其他地方暂时不考虑，搬家太折腾了。`,],
  }),
};

// 候选人不愿直接回答时的回避
const evasions: string[] = [
  "嗯……这个嘛，能先聊聊你那边的情况吗？我也了解一下再细说。",
  "这个问题我其实想先听听你的，市场上大概什么水平？",
  "说来话长。不如你先介绍一下岗位？",
  "额，我先听听你这边的情况吧。回头这个再聊。",
];

// 闲聊/寒暄的自然回应
const smallTalk: Record<string, string[]> = {
  "忙": ["还行吧，就那样。你呢，最近市场怎么样？", "还可以。年底了嘛，你那边忙不忙？"],
  "天气": ["哈哈是挺热的。你那边呢？", "对啊……对了说正事吧，你什么机会？"],
  "周末": ["嗯还行。你是周末还在上班吗？", "还可以吧。行，你先说说那个机会？"],
  "吃饭": ["哈哈还没吃呢。你说正事吧。", "吃了。你呢？……行说正事。"],
  "最近": ["还行吧。市场最近怎么样？", "就那样。行你先说说机会？"],
};

// ── 通话组件 ──

function PhoneCallScreen({ candidate, onEnd }: { candidate: CandidateProfile; onEnd: (msgs: Message[], covered: TopicKey[]) => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [duration, setDuration] = useState(0);
  const [connecting, setConnecting] = useState(true);
  const [ended, setEnded] = useState(false);
  const [phase, setPhase] = useState<Phase>("awaiting_intro");
  const [covered, setCovered] = useState<Set<TopicKey>>(new Set());
  const [topicCount, setTopicCount] = useState<Record<TopicKey, number>>({ reason: 0, level: 0, salary: 0, performance: 0, interview: 0, expected: 0, cities: 0 });
  const [msgNum, setMsgNum] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [introAttempts, setIntroAttempts] = useState(0);
  const [usedEarlyQ, setUsedEarlyQ] = useState<Set<number>>(new Set());
  const [usedMidQ, setUsedMidQ] = useState<Set<number>>(new Set());
  const [usedLateQ, setUsedLateQ] = useState<Set<number>>(new Set());
  const [lastCandidateAsk, setLastCandidateAsk] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 接通
  useEffect(() => {
    const t = setTimeout(() => {
      setConnecting(false);
      const lines = pickupLines[candidate.id] || ["喂？你好。"];
      const opener = lines[Math.floor(Math.random() * lines.length)];
      setMessages([{ id: 1, role: "candidate", text: opener, timestamp: Date.now() }]);
    }, 1500);
    return () => clearTimeout(t);
  }, [candidate.id]);

  // 计时
  useEffect(() => {
    if (connecting || ended) return;
    const iv = setInterval(() => setDuration((d) => d + 1), 1000);
    return () => clearInterval(iv);
  }, [connecting, ended]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // 检查是否像自我介绍
  const isIntro = (text: string): boolean => {
    const lower = text.toLowerCase();
    const hasSelf = /我是|我叫|我这边|我们公司|猎头|headhunter|recruiter|顾问/.test(lower);
    const hasPurpose = /机会|岗位|职位|position|联系你|找到你|聊聊|沟通/.test(lower);
    return (hasSelf && hasPurpose) || lower.includes("猎头");
  };

  // 检查是否像在回答候选人的反问
  const isAnsweringCounterQuestion = (text: string): boolean => {
    // 简短回答 + 包含公司名/岗位方向/薪资数字等
    const lower = text.toLowerCase();
    return (
      text.length < 60 &&
      /公司|方向|岗位|薪资|范围|阶段|给到|大概|差不多|做.*的|字节|阿里|腾讯|美团|百度|快手|小红书|拼多多|京东|网易|华为/.test(lower)
    );
  };

  const pickRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  const generateReply = useCallback(
    (userInput: string): string => {
      const lower = userInput.toLowerCase();
      const turn = msgNum + 1;

      // ── 阶段1：等待自我介绍 ──
      if (!introDone) {
        if (isIntro(userInput)) {
          setIntroDone(true);
          setPhase("rapport");
          // 自我介绍后的回应 + 立刻反问
          const resp = pickRandom(introResponses[candidate.id] || introResponses["c1"]);
          const unused = candidate.earlyQuestions.filter((_, i) => !usedEarlyQ.has(i));
          const cq = unused.length > 0 ? " " + pickRandom(unused) : "";
          if (unused.length > 0) {
            const idx = candidate.earlyQuestions.indexOf(unused[0]);
            if (idx >= 0) setUsedEarlyQ((s) => new Set(s).add(idx));
          }
          setLastCandidateAsk(cq.length > 0);
          return resp + cq;
        } else {
          setIntroAttempts((a) => a + 1);
          if (introAttempts >= 1) {
            // 用户两次都没自我介绍，候选人礼貌打断
            setIntroAttempts(0);
            const breaks = [
              "不好意思，我先打断一下——请问你是哪位？我这边没存你的号码。",
              "稍等——你是哪位来着？刚才信号不太好，没听清。",
              "等一下……你是猎头对吧？哪家公司的？不好意思我没存号码。",
            ];
            return pickRandom(breaks);
          }
          // 第一次没自我介绍，候选人继续配合但略显困惑
          // 走正常话题匹配，但加一点困惑的语气
        }
      }

      // ── 阶段2/3：正常对话 ──

      // 用户是否在回答候选人的反问
      if (lastCandidateAsk && isAnsweringCounterQuestion(userInput)) {
        setLastCandidateAsk(false);
        const fb = pickRandom(positiveFeedbacks);
        // 回答完反问后，候选人可能主动推进到下一个话题
        const uncovered = (Object.keys(topicMeta) as TopicKey[]).filter((t) => !covered.has(t));
        if (uncovered.length > 0 && Math.random() < 0.4) {
          const hints: Record<TopicKey, string> = {
            reason: "那你方便说说为什么想看机会吗？",
            level: "对了，你现在职级是什么？",
            salary: "薪资这块方便聊聊吗？你现在大概什么范围？",
            performance: "绩效怎么样？最近一次考评什么档位？",
            interview: "你目前还面了哪些公司？进展如何？",
            expected: "期望薪资这块你有什么想法吗？",
            cities: "城市的话你主要看哪些地方？",
          };
          const pick = uncovered[Math.floor(Math.random() * uncovered.length)];
          return fb + " " + hints[pick];
        }
        return fb;
      }

      // ── 话题匹配 ──
      const topicPatterns: { topic: TopicKey; keywords: string[] }[] = [
        { topic: "reason", keywords: ["为什么", "原因", "离职", "换", "跳槽", "看机会", "考虑", "离开", "想走"] },
        { topic: "level", keywords: ["职级", "级别", "level", "title", "什么级", "几级", "p6", "p7", "p8", "t5", "t6", "t7", "t8", "t9", "t10", "2-1", "2-2", "3-1"] },
        { topic: "salary", keywords: ["薪", "工资", "年包", "package", "月薪", "base", "期权", "股票", "年终", "bonus", "总包", "收入", "待遇", "薪酬", "多少"] },
        { topic: "performance", keywords: ["绩效", "考核", "rating", "表现", "打分"] },
        { topic: "interview", keywords: ["面试", "offer", "流程", "面了", "投了", "在面", "接触", "进展"] },
        { topic: "expected", keywords: ["期望", "预期", "想要多少", "要求", "目标薪资", "涨幅"] },
        { topic: "cities", keywords: ["城市", "地点", "base", "在哪里", "哪个城市", "地方", "加坡", "远程"] },
      ];

      for (const { topic, keywords } of topicPatterns) {
        if (keywords.some((kw) => lower.includes(kw))) {
          const cnt = topicCount[topic] || 0;
          const replies = topicReplies[topic](candidate);
          const pool = cnt === 0 ? replies.first : replies.deep;
          let reply = pickRandom(pool);

          setTopicCount((prev) => ({ ...prev, [topic]: prev[topic] + 1 }));
          if (!covered.has(topic)) setCovered((prev) => new Set(prev).add(topic));

          // 偶尔追加反问
          if (Math.random() < 0.35) {
            const allUsed = new Set([...usedEarlyQ, ...usedMidQ, ...usedLateQ]);
            let pool2: string[] = [];
            if (phase === "rapport" || covered.size <= 2) pool2 = candidate.earlyQuestions;
            else if (phase === "exchange" || covered.size <= 5) pool2 = [...candidate.earlyQuestions, ...candidate.midQuestions];
            else pool2 = [...candidate.midQuestions, ...candidate.lateQuestions];
            const unused2 = pool2.filter((_, i) => !allUsed.has(i));
            if (unused2.length > 0) {
              const pick2 = pickRandom(unused2);
              const idx2 = pool2.indexOf(pick2);
              if (candidate.earlyQuestions.includes(pick2)) setUsedEarlyQ((s) => new Set(s).add(idx2));
              else if (candidate.midQuestions.includes(pick2)) setUsedMidQ((s) => new Set(s).add(candidate.earlyQuestions.length + idx2));
              else setUsedLateQ((s) => new Set(s).add(candidate.earlyQuestions.length + candidate.midQuestions.length + idx2));
              setLastCandidateAsk(true);
              return reply + " " + pick2;
            }
          }

          return reply;
        }
      }

      // ── 闲聊匹配 ──
      for (const [key, reps] of Object.entries(smallTalk)) {
        if (lower.includes(key)) return pickRandom(reps);
      }

      // ── 阶段推进 ──
      if (phase === "rapport" && covered.size >= 2) setPhase("exchange");
      if (phase === "exchange" && covered.size >= 5) setPhase("closing");

      // ── 兜底 ──
      const fallbacks = [
        "嗯，你继续说。",
        "了解了。还有其他方面吗？",
        "行。还有什么想了解的？",
        "嗯，我大概明白了。",
        "对。然后呢？",
      ];
      return pickRandom(fallbacks);
    },
    [candidate, covered, topicCount, phase, introDone, introAttempts, msgNum, lastCandidateAsk, usedEarlyQ, usedMidQ, usedLateQ]
  );

  const handleSend = () => {
    if (!input.trim() || ended) return;
    const userMsg: Message = { id: messages.length + 2, role: "user", text: input.trim(), timestamp: Date.now() };
    const reply = generateReply(input.trim());
    const candidateMsg: Message = { id: messages.length + 3, role: "candidate", text: reply, timestamp: Date.now() + 800 };

    setMessages((prev) => [...prev, userMsg, candidateMsg]);
    setMsgNum((n) => n + 1);
    setInput("");
  };

  const handleEnd = () => {
    setEnded(true);
    setTimeout(() => onEnd(messages, Array.from(covered)), 600);
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const hint = (): string => {
    if (!introDone) return "请先自我介绍：说明你的身份和来意";
    const unc = (Object.keys(topicMeta) as TopicKey[]).filter((t) => !covered.has(t));
    if (unc.length === 0) return "全部信息已覆盖，可以结束通话了";
    return `建议追问：${topicMeta[unc[0]].label}`;
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <div className={cn("flex items-center justify-between px-5 py-3 border-b border-border transition-colors", ended ? "bg-destructive/10" : "bg-emerald-50/80 dark:bg-emerald-950/20")}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-xl">{candidate.avatar}</div>
            {!ended && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-background animate-pulse" />}
          </div>
          <div>
            <div className="font-semibold text-sm">{candidate.name} · {candidate.currentCompany}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5"><Clock className="h-3 w-3" />{ended ? "通话结束" : connecting ? "接通中..." : fmt(duration)}</div>
          </div>
        </div>
        <button onClick={handleEnd} disabled={connecting || ended} className={cn("w-11 h-11 rounded-full flex items-center justify-center transition-all", ended ? "bg-muted text-muted-foreground" : "bg-red-500 text-white hover:bg-red-600 active:scale-95")}><PhoneOff className="h-5 w-5" /></button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-muted/20">
        {connecting && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center text-2xl mb-3 animate-pulse"><Phone className="h-7 w-7 text-muted-foreground" /></div>
              <p className="text-sm text-muted-foreground">正在接通 {candidate.name}...</p>
              <p className="text-xs text-muted-foreground/60 mt-1">{candidate.currentCompany} · {candidate.position}</p>
            </div>
          </div>
        )}

        {!introDone && !connecting && messages.length > 1 && (
          <div className="flex justify-center my-2">
            <div className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
              提示：先做自我介绍——"你好，我是XX猎头公司的，有个XX方向的机会想跟你聊聊"
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
            {msg.role === "candidate" && <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs mr-1.5 mt-0.5 flex-shrink-0">{candidate.avatar}</div>}
            <div className={cn("max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed", msg.role === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-card border border-border rounded-bl-md shadow-sm")}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {!ended && !connecting && (
        <div className="border-t border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={introDone ? "输入你想说的话..." : "先自我介绍：你是谁？为什么打这个电话？"}
              className="flex-1 h-10 px-4 rounded-full border border-border bg-muted/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" />
            <button onClick={handleSend} disabled={!input.trim()} className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-40"><Send className="h-4 w-4" /></button>
          </div>
          <div className="flex items-center justify-between mt-2 px-1">
            <p className={cn("text-xs", introDone ? "text-muted-foreground" : "text-amber-600 font-medium")}>
              已挖掘 {covered.size}/7 · {hint()}
            </p>
            {covered.size >= 5 && <span className="text-xs text-emerald-600 font-medium">可以挂电话了</span>}
          </div>
        </div>
      )}

      {ended && <div className="border-t border-border bg-card px-4 py-6 text-center"><p className="text-muted-foreground text-sm">通话已结束，正在生成评估报告...</p></div>}
    </div>
  );
}

// ── 评估报告 ──

function EvaluationReport({ candidate, coveredTopics, messages, onRetry, onBack }: {
  candidate: CandidateProfile; coveredTopics: TopicKey[]; messages: Message[];
  onRetry: () => void; onBack: () => void;
}) {
  const allTopics: TopicKey[] = ["reason", "level", "salary", "performance", "interview", "expected", "cities"];
  const pct = Math.round((coveredTopics.length / allTopics.length) * 100);
  const cAskCount = messages.filter((m) => m.role === "candidate" && (m.text.includes("？") || m.text.includes("?"))).length;

  const rating = pct === 100 ? { s: 3, l: "完美", d: "全部覆盖！" } :
    pct >= 71 ? { s: 2, l: "良好", d: "大部分获取，再追问一两项即可。" } :
    pct >= 43 ? { s: 1, l: "需改进", d: "遗漏多项，建议先列好问题清单。" } :
    { s: 0, l: "不合格", d: "太多信息遗漏，下次加油。" };

  // 检查是否有自我介绍
  const hasSelfIntro = messages.some((m) => m.role === "user" && (m.text.includes("我是") || m.text.includes("猎头")));

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="container mx-auto max-w-2xl px-4 h-14 flex items-center">
          <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5"><ArrowLeft className="h-4 w-4" />返回列表</button>
        </div>
      </div>

      <main className="container mx-auto max-w-2xl px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-2xl">{candidate.avatar}</div>
          <div><h2 className="font-bold text-lg">{candidate.name}</h2><p className="text-sm text-muted-foreground">{candidate.currentCompany} · {candidate.position} · {candidate.level}</p></div>
        </div>

        {/* 评分 */}
        <div className="flex flex-col items-center mb-8 p-6 rounded-2xl bg-card border border-border">
          <div className="relative w-28 h-28 mb-3">
            <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/20" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" className="text-primary" strokeDasharray={`${(pct / 100) * 327} 327`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-bold">{pct}%</span><span className="text-xs text-muted-foreground">覆盖度</span></div>
          </div>
          <div className="flex gap-0.5 mb-1">{[1, 2, 3].map((s) => <Star key={s} className={cn("h-5 w-5", s <= rating.s ? "fill-amber-400 text-amber-400" : "text-muted/30")} />)}</div>
          <p className="font-semibold text-base">{rating.l}</p>
          <p className="text-sm text-muted-foreground mt-0.5">{rating.d}</p>
          <p className="text-xs text-muted-foreground mt-1">候选人主动提问 {cAskCount} 次 | {hasSelfIntro ? "已做自我介绍" : "⚠️ 未做自我介绍就直接提问"}</p>
          <div className="flex gap-3 mt-4">
            <button onClick={onRetry} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"><RefreshCw className="h-3.5 w-3.5" />重新练习</button>
            <button onClick={onBack} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted/50">换候选人</button>
          </div>
        </div>

        {/* 逐项检查 */}
        <div className="space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">信息覆盖检查</h3>
          {allTopics.map((t) => {
            const ok = coveredTopics.includes(t);
            const m = topicMeta[t];
            return (
              <div key={t} className={cn("flex items-start gap-3 p-3.5 rounded-lg border", ok ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20" : "border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20")}>
                {ok ? <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5" /> : <XCircle className="h-5 w-5 text-red-400 mt-0.5" />}
                <div>
                  <div className="flex items-center gap-1.5"><span>{m.icon}</span><span className="text-sm font-medium">{m.label}</span>{!ok && <span className="text-xs px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-medium">遗漏</span>}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 通话记录 */}
        <div className="mt-6">
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">通话记录</h3>
          <div className="space-y-2 bg-card border border-border rounded-xl p-4 max-h-64 overflow-y-auto">
            {messages.map((msg) => (
              <div key={msg.id} className="text-sm leading-relaxed">
                <span className={cn("font-medium", msg.role === "user" ? "text-primary" : "text-foreground")}>{msg.role === "user" ? "你" : candidate.name}：</span>
                <span className="text-muted-foreground">{msg.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 完整档案 */}
        <div className="mt-6">
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">候选人完整档案（参考）</h3>
          <div className="bg-muted/30 border border-border rounded-xl p-4 text-sm space-y-2">
            <div><strong>看机会原因：</strong>{candidate.reason}</div>
            <div><strong>职级：</strong>{candidate.level}（{candidate.position}）</div>
            <div><strong>薪资：</strong>年包 {candidate.salary.annual} | base {candidate.salary.monthlyBase} | {candidate.salary.bonusMonths}</div>
            {candidate.salary.hasOptions && <div><strong>期权：</strong>{candidate.salary.optionsDetail}</div>}
            <div><strong>绩效：</strong>{candidate.performance}</div>
            <div><strong>面试：</strong>{candidate.interviewStatus}</div>
            <div><strong>期望：</strong>{candidate.expectedSalary}</div>
            <div><strong>城市：</strong>{candidate.targetCities.join("、")}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ── 主页面 ──

export default function CallTrainingPage() {
  const [selected, setSelected] = useState<CandidateProfile | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [reportData, setReportData] = useState<{ messages: Message[]; coveredTopics: TopicKey[] } | null>(null);

  if (showReport && selected && reportData) {
    return <EvaluationReport candidate={selected} coveredTopics={reportData.coveredTopics} messages={reportData.messages}
      onRetry={() => { setShowReport(false); setReportData(null); }}
      onBack={() => { setShowReport(false); setReportData(null); setSelected(null); }} />;
  }

  if (selected && !showReport) {
    return <PhoneCallScreen candidate={selected} onEnd={(msgs, covered) => { setReportData({ messages: msgs, coveredTopics: covered }); setShowReport(true); }} />;
  }

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="container mx-auto max-w-4xl px-4 h-14 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="h-4 w-4" />返回首页</Link>
          <h1 className="text-sm font-semibold">打电话训练营</h1>
          <div className="w-20" />
        </div>
      </div>

      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight mb-3">模拟猎头电话</h2>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-2xl">
            先自报家门，再逐步挖掘信息。候选人会反问、会犹豫、有自己的性格——越真实，越练得到。
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8">
          {(Object.keys(topicMeta) as TopicKey[]).map((t) => (
            <div key={t} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card text-xs">
              <span className="text-base">{topicMeta[t].icon}</span><span className="text-muted-foreground">{topicMeta[t].label}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((c) => (
            <button key={c.id} onClick={() => setSelected(c)} className="text-left p-5 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all group">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 rounded-full bg-muted flex items-center justify-center text-xl flex-shrink-0">{c.avatar}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base group-hover:text-primary transition-colors">{c.name}</h3>
                  <p className="text-sm text-muted-foreground truncate">{c.currentCompany} · {c.position} · {c.level}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.age} 岁 · {c.city}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">{c.tags.map((t) => <span key={t} className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted text-xs font-medium text-muted-foreground">{t}</span>)}</div>
              <p className="text-xs text-muted-foreground/70 leading-relaxed line-clamp-2">{c.reason.split("。")[0]}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-muted-foreground/50">{c.personality}</span>
                <span className="inline-flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity"><Phone className="h-3 w-3" />开始通话</span>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 p-4 rounded-xl border border-border bg-muted/30">
          <h3 className="text-sm font-semibold mb-2">通话流程指引</h3>
          <ol className="space-y-1.5 text-sm text-muted-foreground list-decimal list-inside">
            <li><strong>自我介绍</strong>：先说明你是谁、哪家猎头公司、有什么机会——跳过这步候选人会打断你</li>
            <li><strong>候选人反问</strong>：对方会问公司、方向、薪资范围——准备好回答</li>
            <li><strong>挖掘信息</strong>：逐步询问 7 项关键信息，注意时机和措辞</li>
            <li><strong>结束通话</strong>：挂断后查看评估报告，对比完整档案查漏补缺</li>
          </ol>
        </div>
      </main>
    </div>
  );
}

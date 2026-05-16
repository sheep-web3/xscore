const metrics = [
  { key: "hook", name: "Hook 开头吸引力", max: 15 },
  { key: "topic", name: "Topic 定位匹配", max: 15 },
  { key: "density", name: "信息密度", max: 20 },
  { key: "engagement", name: "互动潜力", max: 15 },
  { key: "readability", name: "可读性", max: 10 },
  { key: "media", name: "配图机会", max: 10 },
  { key: "risk", name: "负反馈风险", max: 15 }
];

const samples = {
  ai: {
    mode: "single",
    niche: "AI 工具",
    audience: "独立开发者、内容创作者",
    content: "我测试了 17 个 AI 写作工具，最后只留下 3 个。\n\n结论很简单：\n1. 日常灵感用 ChatGPT\n2. 长文结构用 Claude\n3. 批量改写用 Notion AI\n\n如果你每天都写内容，不要追最新工具，先把一个固定流程跑顺。你现在主要用哪个 AI 写作工具？"
  },
  crypto: {
    mode: "single",
    niche: "加密市场",
    audience: "加密交易员、新手投资者",
    content: "很多人以为牛市最难的是买到好币，其实最难的是拿得住。\n\n我复盘了上一轮盈利最多的账户，发现它们有 3 个共同点：仓位分层、止盈规则、只做自己看得懂的叙事。\n\n如果只能保留一个原则，我会选：不要让单笔交易决定生死。"
  },
  brand: {
    mode: "thread",
    niche: "个人品牌",
    audience: "创业者、自由职业者",
    content: "1/ 过去 30 天，我用一个很简单的方法重做了个人品牌定位：不先想我要发什么，而是先想谁会因为我少走弯路。\n\n2/ 第一步：写下目标用户每天最烦的 10 个问题。不是大词，而是具体到能马上截图发帖的问题。\n\n3/ 第二步：把内容分成 3 类：教程、案例、观点。教程负责收藏，案例负责信任，观点负责传播。\n\n4/ 第三步：每周只复盘一个指标：哪些内容让陌生人愿意回复。回复比点赞更能说明内容打中了。\n\n5/ 如果你也在做个人品牌，先别急着追热点。先让别人用一句话说清楚：关注你能得到什么。"
  }
};

const form = document.querySelector("#scoreForm");
const modeSelect = document.querySelector("#mode");
const modeTabs = document.querySelector("#modeTabs");
const tweetUrlInput = document.querySelector("#tweetUrl");
const fetchTweetBtn = document.querySelector("#fetchTweetBtn");
const fetchStatus = document.querySelector("#fetchStatus");
const nicheInput = document.querySelector("#niche");
const audienceInput = document.querySelector("#audience");
const viewsCountInput = document.querySelector("#viewsCount");
const likesCountInput = document.querySelector("#likesCount");
const repliesCountInput = document.querySelector("#repliesCount");
const repostsCountInput = document.querySelector("#repostsCount");
const accountTierInput = document.querySelector("#accountTier");
const contentInput = document.querySelector("#content");
const charCount = document.querySelector("#charCount");
const lineCount = document.querySelector("#lineCount");
const emptyState = document.querySelector("#emptyState");
const resultState = document.querySelector("#resultState");
const toast = document.querySelector("#toast");
const inputError = document.querySelector("#inputError");

const resultEls = {
  totalScore: document.querySelector("#totalScore"),
  scoreRing: document.querySelector("#scoreRing"),
  ratingLabel: document.querySelector("#ratingLabel"),
  ratingCopy: document.querySelector("#ratingCopy"),
  resultTitle: document.querySelector("#resultTitle"),
  contextTitle: document.querySelector("#contextTitle"),
  contextText: document.querySelector("#contextText"),
  priorityTitle: document.querySelector("#priorityTitle"),
  priorityText: document.querySelector("#priorityText"),
  metricList: document.querySelector("#metricList"),
  issuesList: document.querySelector("#issuesList"),
  actionsList: document.querySelector("#actionsList"),
  steadyRewrite: document.querySelector("#steadyRewrite"),
  hookRewrite: document.querySelector("#hookRewrite")
};

function normalizeText(text) {
  return text.replace(/\r/g, "").trim();
}

function splitSegments(text) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  return normalized
    .split(/\n\s*\n|\n(?=\d+[/.、]\s)|\n(?=[一二三四五六七八九十]+[、.]\s)/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function countChineseAware(text) {
  return Array.from(text.trim()).filter((char) => !/\s/.test(char)).length;
}

function hasAny(text, words) {
  return words.some((word) => text.toLowerCase().includes(word.toLowerCase()));
}

function countMatches(text, regex) {
  return (text.match(regex) || []).length;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function analyze({ mode, niche, audience, content, performance }) {
  const text = normalizeText(content);
  const segments = splitSegments(text);
  const firstSegment = segments[0] || text;
  const firstLine = firstSegment.split("\n").find(Boolean) || firstSegment;
  const length = countChineseAware(text);
  const paragraphs = text.split(/\n+/).filter((line) => line.trim()).length;
  const lowInfo = isLowInformation(text, length);

  if (lowInfo) {
    const scores = {
      hook: 0,
      topic: niche ? 2 : 0,
      density: 0,
      engagement: 0,
      readability: length > 0 ? 2 : 0,
      media: 0,
      risk: 3
    };
    const total = metrics.reduce((sum, metric) => sum + scores[metric.key], 0);
    return {
      total,
      scores,
      issues: [
        "内容信息不足，只有数字、符号或极短文本，无法判断真实推荐潜力。",
        "至少输入一句完整观点，并补充原因、案例或方法。",
        "如果要检测账号，请粘贴账号简介和 3-5 条近期推文。"
      ],
      actions: [
        "补充一个明确结论，例如“我测试了 10 个工具，最后只留下 3 个”。",
        "加入 2-3 个具体信息点，让用户看完有收获。",
        "结尾放一个具体问题，引导真实回复。"
      ],
      rewrites: {
        steady: "请先输入一段完整内容，例如：\n我测试了 10 个同类工具，最后只留下 3 个。\n\n原因是：上手快、结果稳定、能嵌入日常流程。\n\n你现在最常用哪一个？",
        hook: "只输入一个数字无法判断推荐潜力。\n\n更适合 X 的写法是：\n“我做了 1 个小实验，发现影响推文点赞的不是字数，而是开头有没有让人停下来。”"
      },
      priority: {
        title: "先补充完整内容",
        text: "当前输入过短，不能形成有效评分。先写出结论、理由和互动问题，再做检测。"
      },
      context: buildContext({ contentScore: total, performance }),
      rating: getRating(total),
      segments,
      length
    };
  }

  const hasNumber = /\d+|一|二|三|四|五|六|七|八|九|十/.test(firstLine);
  const hasOutcome = hasAny(firstLine, ["结论", "结果", "最后", "复盘", "发现", "测试", "避坑", "方法", "清单", "步骤", "框架", "why", "how"]);
  const hasContrast = hasAny(firstLine, ["不是", "而是", "其实", "最难", "误区", "别再", "很多人以为", "但"]);
  const hasBenefit = hasAny(firstLine, ["提升", "获得", "减少", "避免", "更容易", "省", "增长", "点赞", "推荐", "关注"]);

  const nicheWords = niche
    .split(/[、,\s/，]+/)
    .map((word) => word.trim())
    .filter((word) => word.length >= 2);
  const audienceWords = audience
    .split(/[、,\s/，]+/)
    .map((word) => word.trim())
    .filter((word) => word.length >= 2);
  const topicHits = [...nicheWords, ...audienceWords].filter((word) => text.includes(word)).length;

  const infoSignals = [
    countMatches(text, /\d+[/.、)]/g),
    countMatches(text, /第[一二三四五六七八九十\d]+/g),
    hasAny(text, ["案例", "步骤", "清单", "框架", "方法", "工具", "数据", "复盘", "原则", "模板"]) ? 2 : 0,
    hasAny(text, ["因为", "所以", "原因", "结论", "对比", "共同点"]) ? 2 : 0,
    length > 120 ? 2 : 0
  ].reduce((sum, value) => sum + value, 0);

  const questionSignals = countMatches(text, /[？?]/g);
  const promptSignals = hasAny(text, ["你觉得", "你会", "你现在", "欢迎", "评论", "回复", "如果只能", "哪一个"]);
  const shareSignals = hasAny(text, ["保存", "转发", "收藏", "分享", "发给"]);

  const hasMediaCue = hasAny(text, ["图", "表", "截图", "视频", "清单", "流程", "对比", "数据", "模板", "案例", "复盘"]);
  const canBeVisualized = countMatches(text, /\d+[/.、)]/g) >= 2 || hasAny(text, ["步骤", "框架", "流程", "对比", "清单"]);

  const longLines = text.split("\n").filter((line) => countChineseAware(line) > 95).length;
  const duplicatedPhrases = detectRepetition(text);
  const riskWords = ["稳赚", "暴富", "必赚", "100%", "无脑", "割韭菜", "垃圾", "骗子", "傻子", "废物", "全网最", "唯一"];
  const risky = hasAny(text, riskWords);
  const clickbait = hasAny(firstLine, ["震惊", "不看后悔", "绝了", "爆了", "内幕"]);

  const scores = {
    hook: clamp(4 + (hasNumber ? 3 : 0) + (hasOutcome ? 4 : 0) + (hasContrast ? 2 : 0) + (hasBenefit ? 2 : 0), 0, 15),
    topic: clamp(5 + Math.min(topicHits * 3, 7) + (niche ? 2 : 0) + (audience ? 1 : 0), 0, 15),
    density: clamp(5 + Math.min(infoSignals * 2, 11) + (segments.length >= 3 ? 2 : 0) + (length >= 80 ? 2 : 0), 0, 20),
    engagement: clamp(4 + Math.min(questionSignals * 3, 5) + (promptSignals ? 4 : 0) + (shareSignals ? 2 : 0), 0, 15),
    readability: clamp(10 - Math.min(longLines * 2, 5) - (length < 30 ? 3 : 0) + (paragraphs >= 2 ? 1 : 0), 0, 10),
    media: clamp(3 + (hasMediaCue ? 3 : 0) + (canBeVisualized ? 3 : 0) + (mode === "thread" ? 1 : 0), 0, 10),
    risk: clamp(15 - (risky ? 5 : 0) - (clickbait ? 4 : 0) - Math.min(duplicatedPhrases * 2, 4) - (length < 18 ? 3 : 0), 0, 15)
  };

  const profileAdjustedScores = mode === "profile" ? adjustProfileScores(scores, { text, segments, niche, audience }) : scores;
  const total = metrics.reduce((sum, metric) => sum + profileAdjustedScores[metric.key], 0);
  const issues = buildIssues({ mode, text, length, segments, scores: profileAdjustedScores, hasOutcome, promptSignals, risky, clickbait, topicHits, niche });
  const actions = buildActions({ mode, scores: profileAdjustedScores, hasOutcome, promptSignals, hasMediaCue, niche, audience, segments });
  const rewrites = buildRewrites({ mode, text, segments, niche, audience, scores: profileAdjustedScores });
  const priority = choosePriority(profileAdjustedScores, mode);

  return {
    total,
    scores: profileAdjustedScores,
    issues,
    actions,
    rewrites,
    priority,
    context: buildContext({ contentScore: total, performance }),
    rating: getRating(total),
    segments,
    length
  };
}

function parseNumberInput(input) {
  const value = String(input || "").replace(/[,\s]/g, "").trim();
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function getPerformancePayload() {
  return {
    views: parseNumberInput(viewsCountInput.value),
    likes: parseNumberInput(likesCountInput.value),
    replies: parseNumberInput(repliesCountInput.value),
    reposts: parseNumberInput(repostsCountInput.value),
    accountTier: accountTierInput.value
  };
}

function hasPerformance(performance) {
  return performance.views || performance.likes || performance.replies || performance.reposts || performance.accountTier !== "normal";
}

function buildContext({ contentScore, performance }) {
  if (!hasPerformance(performance)) {
    return {
      title: "这是内容结构分，不是浏览量预测",
      text: "公开链接通常读不到浏览量、粉丝基数、热点来源和外部分发。大账号或热点推文即使文本结构分不高，也可能获得很高浏览量。"
    };
  }

  const interactions = performance.likes + performance.replies + performance.reposts;
  const engagementRate = performance.views ? interactions / performance.views : 0;
  const tierBoost = { normal: 0, mid: 12, large: 24 }[performance.accountTier] || 0;
  const viewScore = performance.views ? clamp(Math.round(Math.log10(performance.views + 1) * 12), 0, 70) : 0;
  const engagementScore = performance.views ? clamp(Math.round(engagementRate * 1800), 0, 20) : clamp(Math.round(Math.log10(interactions + 1) * 5), 0, 20);
  const spreadScore = clamp(viewScore + engagementScore + tierBoost, 0, 100);
  const reason = performance.accountTier === "large"
    ? "这类结果往往强依赖账号影响力、话题热度和外部分发，不能只用文本结构解释。"
    : "这说明它已经获得实际传播，但仍要分开看内容质量和传播环境。";
  return {
    title: `内容结构分 ${contentScore}/100 · 传播表现分 ${spreadScore}/100`,
    text: `已填浏览量/互动数据后，工具会把实际传播单独评估。${reason}`
  };
}

function isLowInformation(text, length) {
  if (!text) return true;
  const compact = text.replace(/\s/g, "");
  const hasLetterOrChinese = /[\u4e00-\u9fa5a-zA-Z]/.test(compact);
  const meaningfulWords = compact.match(/[\u4e00-\u9fa5]{2,}|[a-zA-Z]{3,}/g) || [];
  return length < 12 || !hasLetterOrChinese || meaningfulWords.length === 0;
}

function adjustProfileScores(scores, ctx) {
  const profileWords = ["简介", "bio", "定位", "内容", "栏目", "关注", "推文", "thread", "post"];
  const nichePresent = ctx.niche && ctx.text.includes(ctx.niche);
  const enoughPosts = ctx.segments.length >= 3;
  return {
    ...scores,
    hook: clamp(scores.hook - 2, 0, 15),
    topic: clamp(scores.topic + (nichePresent ? 3 : 0) + (enoughPosts ? 3 : 0), 0, 15),
    density: clamp(scores.density + (hasAny(ctx.text, profileWords) ? 2 : 0), 0, 20),
    engagement: clamp(scores.engagement + (enoughPosts ? 1 : 0), 0, 15),
    media: clamp(scores.media + (enoughPosts ? 1 : 0), 0, 10)
  };
}

function detectRepetition(text) {
  const tokens = text.match(/[\u4e00-\u9fa5]{2,}|[a-zA-Z]{3,}/g) || [];
  const counts = new Map();
  tokens.forEach((token) => counts.set(token, (counts.get(token) || 0) + 1));
  return Array.from(counts.values()).filter((count) => count >= 4).length;
}

function buildIssues(ctx) {
  const issues = [];
  if (!ctx.text) {
    return ["还没有输入内容，无法判断推荐潜力。", "至少粘贴一条完整推文，建议包含结论、理由和互动问题。", "如果是账号定位模式，建议粘贴 3-5 条历史推文。"];
  }
  if (ctx.length < 30) issues.push("内容过短，系统和用户都很难判断你在提供什么价值。");
  if (ctx.scores.hook < 9) issues.push("开头吸引力偏弱，前 1-2 句还没有给出明确结果、数字或反差。");
  if (ctx.scores.density < 12) issues.push("信息密度不足，缺少方法、案例、清单或判断框架。");
  if (ctx.scores.engagement < 9) issues.push("互动引导偏弱，用户看完后不一定知道该回复什么。");
  if (ctx.scores.topic < 10 && ctx.niche) issues.push("内容和账号赛道的连接不够明显，可能影响系统对圈层的判断。");
  if (ctx.mode === "thread" && ctx.segments.length < 3) issues.push("线程结构还不完整，建议至少拆成 3 段：结论、展开、行动建议。");
  if (ctx.risky || ctx.clickbait) issues.push("存在标题党、夸大或引战词，可能增加负反馈风险。");
  if (ctx.scores.media < 6) issues.push("缺少可视化机会，适合补一张清单图、流程图或对比图来提升停留。");
  return issues.slice(0, 3);
}

function buildActions(ctx) {
  const actions = [];
  if (ctx.scores.hook < 12) actions.push("把第一句改成“结果 + 数字/反差”，让用户一眼知道为什么要看。");
  if (ctx.scores.density < 15) actions.push("补充 3 个具体点：一个案例、一个步骤、一个可保存的结论。");
  if (ctx.scores.engagement < 12) actions.push("结尾加入一个具体问题，例如“如果只能选一个，你会选哪个？”");
  if (ctx.scores.topic < 12) actions.push(`增加和“${ctx.niche || "账号主赛道"}”相关的关键词，让内容更容易进入正确兴趣池。`);
  if (ctx.scores.media < 8) actions.push("把清单、流程、对比或数据做成配图，增强点击和停留。");
  if (ctx.mode === "profile") actions.push("把历史内容归纳成 2-3 个固定栏目，例如教程、案例拆解、观点复盘。");
  if (ctx.mode === "thread") actions.push("首推只负责让人点开，后续每条只讲一个核心点，最后用问题收束。");
  return actions.slice(0, 3);
}

function buildRewrites(ctx) {
  const topic = ctx.niche || "这个方向";
  const audience = ctx.audience || "目标用户";
  const core = summarizeCore(ctx.text);
  const bullets = extractBullets(ctx.text);

  if (!ctx.text) {
    return {
      steady: "先粘贴你的推文内容，我会生成一个更稳、更清楚的版本。",
      hook: "先粘贴你的推文内容，我会生成一个更有开头冲击力的版本。"
    };
  }

  if (ctx.mode === "profile") {
    return {
      steady: `账号定位建议：\n我会围绕“${topic}”持续输出，主要服务“${audience}”。\n\n内容栏目建议固定为：\n1. 方法教程：解决一个具体问题\n2. 案例拆解：展示真实判断过程\n3. 观点复盘：说明我为什么这样看\n\n目标不是什么都发，而是让用户用一句话记住：关注我能少走哪些弯路。`,
      hook: `别急着追热点，先让账号变得好识别。\n\n如果你做“${topic}”，建议先固定 3 个栏目：\n1. 教程：让人收藏\n2. 案例：让人信任\n3. 观点：让人回复\n\n只要连续 30 天稳定输出，系统和用户都会更容易判断：你到底适合被推荐给谁。`
    };
  }

  if (ctx.mode === "thread") {
    return {
      steady: `1/ ${core}\n\n2/ 我会先把问题讲清楚：为什么这件事影响推荐、停留和互动。\n\n3/ 然后给出可执行方法：${bullets[0] || "固定主题、提高信息密度、减少负反馈"}。\n\n4/ 最后复盘效果：看哪些内容带来真实回复，而不是只看点赞。\n\n5/ 你现在最想优化的是开头、内容结构，还是互动引导？`,
      hook: `1/ 很多人发 X 内容，只盯着点赞。\n\n但公开算法更像是在判断：谁会停留、谁会互动、谁会反感。\n\n2/ 如果你想提升推荐潜力，先做这 3 件事：\n\n3/ 第一，开头直接给结果。${bullets[0] || "不要铺垫太久。"}\n\n4/ 第二，内容提供可保存的信息。${bullets[1] || "方法、清单、案例都比空泛观点更强。"}\n\n5/ 第三，结尾给一个容易回答的问题。\n\n如果只能优化一个地方，你会先改哪一处？`
    };
  }

  return {
    steady: `${core}\n\n我建议从 3 个角度看：\n1. 这件事为什么重要\n2. 可以怎么做\n3. 做错会有什么代价\n\n如果你也在做“${topic}”，先别追求发得多，先让每条内容都有一个清楚结论。你现在最想优化哪一步？`,
    hook: `我发现很多“${topic}”内容点赞低，不是因为观点不对，而是开头没有让人停下来。\n\n可以这样改：\n1. 先给结论\n2. 再给 3 个具体理由\n3. 最后留一个容易回复的问题\n\n${bullets[0] || "真正有效的内容，不是骗算法，而是让算法找到会喜欢它的人。"}\n\n如果只能保留一个优化动作，你会选哪一个？`
  };
}

function summarizeCore(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 70) return clean;
  const sentence = clean.split(/[。.!！？?]/).find((item) => item.trim().length >= 12);
  return (sentence || clean.slice(0, 80)).trim() + "。";
}

function extractBullets(text) {
  const lines = text
    .split("\n")
    .map((line) => line.replace(/^\s*\d+[/.、)]\s*/, "").trim())
    .filter((line) => line.length >= 4 && line.length <= 60);
  return lines.slice(0, 3);
}

function choosePriority(scores, mode) {
  const lowest = metrics.reduce((min, metric) => {
    const normalized = scores[metric.key] / metric.max;
    return normalized < min.normalized ? { ...metric, normalized } : min;
  }, { key: "hook", name: "Hook 开头吸引力", max: 15, normalized: 1 });

  const map = {
    hook: ["先优化开头", "把前 1-2 句改成结果、数字或反差。For You 推荐流里，用户是否停留通常从第一眼开始。"],
    topic: ["强化账号定位", "加入赛道关键词和目标人群场景，让系统更容易判断这条内容适合推荐给谁。"],
    density: ["提高信息密度", "补上方法、案例、清单或判断框架，让用户看完觉得值得收藏或转发。"],
    engagement: ["增加真实互动点", "结尾放一个具体问题，让用户容易回复，而不是只看完划走。"],
    readability: ["优化阅读结构", "拆短句、分段、每段只表达一个意思，适配 X 的快速阅读场景。"],
    media: ["补充配图机会", "把步骤、清单、对比或数据做成图片，有助于提升点击和停留。"],
    risk: ["降低负反馈风险", "去掉夸大、引战、搬运感和标题党表达，减少静音、拉黑或不感兴趣。"]
  };

  const [title, text] = map[lowest.key];
  if (mode === "profile" && lowest.key !== "topic") {
    return {
      title: "先让账号画像更清楚",
      text: "账号定位模式优先看内容一致性。建议固定 2-3 个栏目，连续输出同一类价值。"
    };
  }
  return { title, text };
}

function getRating(total) {
  if (total >= 85) {
    return {
      label: "强推荐潜力",
      copy: "结构已经比较完整，可以轻微优化开头或配图后发布。",
      color: "#1f8a70"
    };
  }
  if (total >= 70) {
    return {
      label: "有潜力",
      copy: "方向可用，但建议优先强化开头、互动引导或信息密度。",
      color: "#2e5f9f"
    };
  }
  if (total >= 50) {
    return {
      label: "需要优化",
      copy: "内容方向可用，但用户停留和互动的理由还不够强。",
      color: "#ad7b13"
    };
  }
  return {
    label: "建议重写",
    copy: "当前内容推荐风险较高，建议重构主题、开头和价值点。",
    color: "#b94a48"
  };
}

function renderResult(result) {
  emptyState.classList.add("hidden");
  resultState.classList.remove("hidden");

  resultEls.totalScore.textContent = result.total;
  resultEls.scoreRing.style.setProperty("--score", `${result.total * 3.6}deg`);
  resultEls.scoreRing.style.setProperty("--accent", result.rating.color);
  resultEls.ratingLabel.textContent = result.rating.label;
  resultEls.ratingLabel.style.color = result.rating.color;
  resultEls.ratingCopy.textContent = result.rating.copy;
  resultEls.resultTitle.textContent = `推荐潜力分析 · ${result.total}/100`;
  resultEls.contextTitle.textContent = result.context.title;
  resultEls.contextText.textContent = result.context.text;
  resultEls.priorityTitle.textContent = result.priority.title;
  resultEls.priorityText.textContent = result.priority.text;
  resultEls.steadyRewrite.textContent = result.rewrites.steady;
  resultEls.hookRewrite.textContent = result.rewrites.hook;

  resultEls.metricList.innerHTML = metrics.map((metric) => {
    const score = result.scores[metric.key];
    const percent = Math.round((score / metric.max) * 100);
    return `
      <div class="metric-row">
        <span class="metric-name">${metric.name}</span>
        <div class="bar"><span style="width: ${percent}%"></span></div>
        <span class="metric-score">${score}/${metric.max}</span>
      </div>
    `;
  }).join("");

  resultEls.issuesList.innerHTML = result.issues.map((issue) => `<li>${issue}</li>`).join("");
  resultEls.actionsList.innerHTML = result.actions.map((action) => `<li>${action}</li>`).join("");
}

function updateCounts() {
  const text = normalizeText(contentInput.value);
  charCount.textContent = `${countChineseAware(text)} 字`;
  lineCount.textContent = `${splitSegments(text).length} 段`;
}

function setMode(mode) {
  modeSelect.value = mode;
  document.querySelectorAll(".segment").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
}

function getUrlModeLock() {
  const url = tweetUrlInput.value.trim();
  if (!url) return null;
  if (isTweetStatusUrl(url)) return "single";
  if (isProfileUrl(url)) return "profile";
  return null;
}

function updateModeLock() {
  const lockedMode = getUrlModeLock();
  document.querySelectorAll(".segment").forEach((button) => {
    button.disabled = Boolean(lockedMode && button.dataset.mode !== lockedMode);
  });
  if (lockedMode && modeSelect.value !== lockedMode) {
    setMode(lockedMode);
  }
  if (lockedMode === "single") {
    setFetchStatus("已识别为推文链接，检测模式已锁定为“推文检测”。清空链接后可切换其他模式。", "success");
  } else if (lockedMode === "profile") {
    setFetchStatus("已识别为账号链接，检测模式已锁定为“账号检测”。请粘贴账号简介和近期推文。", "success");
  } else if (!tweetUrlInput.value.trim()) {
    setFetchStatus("公开推文链接会尝试自动读取正文；账号检测建议粘贴账号简介和 3-5 条近期推文。");
  }
}

function fillSample(key) {
  const sample = samples[key];
  setMode(sample.mode);
  tweetUrlInput.value = "";
  updateModeLock();
  setFetchStatus("公开推文链接会尝试自动读取正文；账号检测建议粘贴账号简介和 3-5 条近期推文。");
  nicheInput.value = sample.niche;
  audienceInput.value = sample.audience;
  contentInput.value = sample.content;
  updateCounts();
  renderResult(analyze({
    mode: sample.mode,
    niche: sample.niche,
    audience: sample.audience,
    content: sample.content
  }));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1500);
}

function setFetchStatus(message, type = "") {
  fetchStatus.textContent = message;
  fetchStatus.className = `helper-text${type ? ` ${type}` : ""}`;
}

function isTweetStatusUrl(url) {
  return /(?:twitter\.com|x\.com)\/[^/]+\/status\/\d+/i.test(url);
}

function isProfileUrl(url) {
  return /(?:twitter\.com|x\.com)\/[^/?#]+\/?$/i.test(url) && !isTweetStatusUrl(url);
}

function stripTweetHtml(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  doc.querySelectorAll("script, style").forEach((node) => node.remove());
  const blockquote = doc.querySelector("blockquote") || doc.body;
  const linkNodes = Array.from(blockquote.querySelectorAll("a"));
  linkNodes.forEach((node) => {
    if (/pic\.twitter\.com|twitter\.com|x\.com/.test(node.href)) node.remove();
  });
  return blockquote.textContent.replace(/\s+/g, " ").replace(/—.*$/, "").trim();
}

function fetchJsonp(url) {
  return new Promise((resolve, reject) => {
    const callbackName = `xScoreOembed_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const script = document.createElement("script");
    const separator = url.includes("?") ? "&" : "?";
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error("timeout"));
    }, 9000);

    function cleanup() {
      clearTimeout(timeout);
      script.remove();
      delete window[callbackName];
    }

    window[callbackName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("jsonp-error"));
    };
    script.src = `${url}${separator}callback=${callbackName}`;
    document.body.appendChild(script);
  });
}

async function readTweetFromUrl() {
  const url = tweetUrlInput.value.trim();
  if (!url) {
    setFetchStatus("请先粘贴一个 X/Twitter 推文链接或账号链接。", "error");
    return false;
  }
  if (isProfileUrl(url)) {
    setMode("profile");
    updateModeLock();
    setFetchStatus("已识别为账号链接。静态网页无法稳定读取账号历史，请粘贴账号简介和 3-5 条近期推文后检测。", "success");
    return false;
  }
  if (!isTweetStatusUrl(url)) {
    setFetchStatus("这个链接不像公开推文链接。请粘贴 /status/ 开头的推文链接，或直接粘贴正文。", "error");
    return false;
  }

  setMode("single");
  updateModeLock();
  setFetchStatus("正在尝试读取公开推文正文...", "loading");
  fetchTweetBtn.disabled = true;
  try {
    const endpoint = `https://publish.twitter.com/oembed?omit_script=true&dnt=true&url=${encodeURIComponent(url)}`;
    const data = await fetchJsonp(endpoint);
    const text = stripTweetHtml(data.html || "");
    if (!text || text.length < 8) throw new Error("empty");
    contentInput.value = text;
    updateCounts();
    setFetchStatus("已读取推文正文，可以开始检测。", "success");
    return true;
  } catch {
    setFetchStatus("自动读取失败。X 可能限制了该链接，请把推文正文复制到内容框检测。", "error");
    return false;
  } finally {
    fetchTweetBtn.disabled = false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isTweetStatusUrl(tweetUrlInput.value.trim())) {
    await readTweetFromUrl();
  } else if (!normalizeText(contentInput.value) && tweetUrlInput.value.trim()) {
    await readTweetFromUrl();
  }
  const lockedMode = getUrlModeLock();
  if (lockedMode) setMode(lockedMode);
  if (!normalizeText(contentInput.value)) {
    inputError.classList.remove("hidden");
    resultState.classList.add("hidden");
    emptyState.classList.remove("hidden");
    return;
  }
  const payload = {
    mode: modeSelect.value,
    niche: nicheInput.value.trim(),
    audience: audienceInput.value.trim(),
    content: contentInput.value,
    performance: getPerformancePayload()
  };
  const result = analyze(payload);
  renderResult(result);
});

modeTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-mode]");
  if (!button || button.disabled) return;
  const lockedMode = getUrlModeLock();
  if (lockedMode && button.dataset.mode !== lockedMode) {
    setMode(lockedMode);
    showToast(lockedMode === "single" ? "推文链接已锁定为推文检测" : "账号链接已锁定为账号检测");
    return;
  }
  setMode(button.dataset.mode);
});

contentInput.addEventListener("input", () => {
  updateCounts();
  if (normalizeText(contentInput.value)) inputError.classList.add("hidden");
});

document.querySelector("#clearBtn").addEventListener("click", () => {
  tweetUrlInput.value = "";
  updateModeLock();
  nicheInput.value = "";
  audienceInput.value = "";
  viewsCountInput.value = "";
  likesCountInput.value = "";
  repliesCountInput.value = "";
  repostsCountInput.value = "";
  accountTierInput.value = "normal";
  contentInput.value = "";
  inputError.classList.add("hidden");
  setFetchStatus("公开推文链接会尝试自动读取正文；账号检测建议粘贴账号简介和 3-5 条近期推文。");
  updateCounts();
  resultState.classList.add("hidden");
  emptyState.classList.remove("hidden");
});

document.querySelectorAll("[data-sample]").forEach((button) => {
  button.addEventListener("click", () => fillSample(button.dataset.sample));
});

fetchTweetBtn.addEventListener("click", readTweetFromUrl);

tweetUrlInput.addEventListener("input", updateModeLock);

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const id = button.dataset.copy;
    const text = document.querySelector(`#${id}`).textContent;
    try {
      await navigator.clipboard.writeText(text);
      showToast("已复制改写版本");
    } catch {
      showToast("复制失败，请手动选择文本");
    }
  });
});

updateCounts();

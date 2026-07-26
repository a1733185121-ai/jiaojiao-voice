const PRESET_CATEGORIES = new Set([
  "装傻攻击",
  "骚扰攻击",
  "长难句攻击",
  "直接回怼",
]);

const BLOCKED_CHINESE_TERMS = [
  "傻逼", "煞笔", "沙比", "脑残", "废物", "垃圾", "狗东西", "贱人", "婊子",
  "畜生", "杂种", "你妈", "他妈", "妈的", "死全家", "操你", "草你", "艹你",
  "日你", "尼玛", "滚蛋", "狗屁", "王八蛋", "臭傻", "蠢货", "智障", "弱智",
  "脑瘫", "贱货", "狗娘养",
];

const BLOCKED_LATIN_TERMS = /\b(?:nmsl|cnm|sb|fuck|shit|bitch|idiot)\b/i;

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function normalizeContent(value) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}_]+/gu, "");
}

function containsBlockedLanguage(value) {
  const compact = normalizeContent(value);
  return (
    BLOCKED_CHINESE_TERMS.some((term) =>
      compact.includes(normalizeContent(term)),
    ) || BLOCKED_LATIN_TERMS.test(value.normalize("NFKC"))
  );
}

async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getKv(context) {
  return context.env?.JIAOJIAO_KV;
}

async function listLines(kv) {
  const result = await kv.list({ prefix: "line_", limit: 30 });
  const records = await Promise.all(
    result.keys.map(({ key }) => kv.get(key, { type: "json" })),
  );
  return records
    .filter(Boolean)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 30);
}

async function createLine(context, kv) {
  const payload = await context.request.json();
  const requestedCategory =
    typeof payload.category === "string" ? payload.category.trim() : "";
  const customCategory =
    typeof payload.customCategory === "string"
      ? payload.customCategory.trim()
      : "";
  const content =
    typeof payload.content === "string" ? payload.content.trim() : "";

  if (content.length < 2 || content.length > 500) {
    return json({ error: "语录长度需要在 2–500 字之间。" }, 400);
  }
  if (containsBlockedLanguage(content)) {
    return json(
      { error: "语录包含侮辱、辱骂或攻击性词汇，请修改后再提交。" },
      422,
    );
  }

  let category = requestedCategory;
  if (requestedCategory === "其他") {
    if (
      customCategory.length < 2 ||
      customCategory.length > 12 ||
      !/^[\p{L}\p{N}\s]+$/u.test(customCategory)
    ) {
      return json(
        { error: "自定义分类需要 2–12 个汉字、字母或数字。" },
        400,
      );
    }
    if (containsBlockedLanguage(customCategory)) {
      return json({ error: "自定义分类包含不合适的词汇。" }, 422);
    }
    category = customCategory;
  } else if (!PRESET_CATEGORIES.has(requestedCategory)) {
    return json({ error: "请选择有效的语录分类。" }, 400);
  }

  const normalized = normalizeContent(content);
  const digest = await sha256(normalized);
  const duplicateKey = `dup_${digest}`;
  if (await kv.get(duplicateKey)) {
    return json({ error: "这条语录已经上传过了。" }, 409);
  }

  const now = Date.now();
  const line = {
    id: now,
    category,
    content,
    createdAt: new Date(now).toISOString(),
  };
  const reverseTimestamp = String(9999999999999 - now).padStart(13, "0");
  const lineKey = `line_${reverseTimestamp}_${digest.slice(0, 16)}`;

  await kv.put(lineKey, JSON.stringify(line));
  await kv.put(duplicateKey, lineKey);

  return json({ line }, 201);
}

export default async function onRequest(context) {
  const kv = getKv(context);
  if (!kv) {
    if (context.request.method === "GET") return json({ lines: [] });
    return json(
      { error: "上传功能正在初始化，请先在 EdgeOne 绑定 JIAOJIAO_KV。" },
      503,
    );
  }

  try {
    if (context.request.method === "GET") {
      return json({ lines: await listLines(kv) });
    }
    if (context.request.method === "POST") {
      return await createLine(context, kv);
    }
    return json({ error: "Method not allowed" }, 405);
  } catch {
    return json({ error: "服务器暂时无法处理请求，请稍后重试。" }, 500);
  }
}

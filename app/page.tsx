"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

type Category = "装傻攻击" | "骚扰攻击" | "长难句攻击" | "直接回怼";
type UploadCategory = Category | "其他";
type VoicePreset = {
  id: string;
  name: string;
  hint: string;
  pitch: number;
  rate: number;
  avatar: string;
  provider: "browser" | "doubao";
};
type CommunityLine = {
  id: number;
  category: string;
  content: string;
  createdAt: string;
};

const library: Record<Category, string[]> = {
  装傻攻击: [
    "略略略，我鸟都不鸟你",
    "我枪坏了，胡巴胡巴。",
    "哦哦哦，不哭不哭，喝奶奶。",
    "主人不在家，我下地，嘎油嘎油。",
    "喵喵喵，我是小猫咪。",
    "咔哒咔哒，我的小啾啾",
    "别说我了，我是勇猛大水牛，哞哞哞哞哞",
  ],
  骚扰攻击: [
    "别闹了，媳妇儿，老公不小心失误了，原谅老公好吗。",
    "小生不才，枪法未得公子青睐。",
    "悠哉悠哉，小生的枪法囧架囧囧架。",
    "对不起，我爱你，别离开我好吗？",
    "你打的好厉害，我喜欢你。",
    "小淘气，别呀，别生气，再生气老公就不理你了。",
    "不好意思，刚离婚，状态不好，本人在线征婚，可以做我媳妇儿的扣1。",
  ],
  长难句攻击: [
    "你老开麦压力队友干啥呀？一张嘴牙槽乱窜，舌头根打转，嗓子眼堵塞。那玩个游戏路都走不明白，我给你左腿肚里8号电池拍出来，我给你右腿假肢敲零碎。我从你后脚跟拍到你尾巴跟，再从你尾巴跟顺你后脊梁骨拍到你后脑勺，我给你左脑拍转筋，右脑拍失灵，我全给你拍离家出走，我给你拍成大树，我看你是天生脑瘫。你的技术也很是一般，你是体格挺胖，走路直晃，展示了一手野蛮冲撞，撞出了脑震荡。",
    "你在这跟我磨叽没完没了的，我先揍你个大嘴巴子，我紧接着一个半若掌委托掌，大力金刚手，千手如来掌，龙旋掌，散花掌，少林卧石掌，铁砂掌，寒冰掌。二人销魂掌，白虎掌，冰山掌，降龙十八掌，伏魔掌，催心掌，五行六合掌。我用这些掌法，我给你那个圆领半截袖，给你打成低胸装。我再一个幻影迷踪步，接一个闪电背雷步，我到你家西屋，给你家墙根那个拖布杆子全给你踹折。我让你爸以后擦地跪地下擦，我提溜个管钳子，螺丝刀，啤酒瓶子，搅屎棍子，擀面杖子，打口棒子，苞米糊子，铁锹棒子，豆角架子，柴火垛子，玻璃碴子，大葱杆子，老黄蚬子，绿橡皮子，手机壳子，易拉罐子，大钢管子，狗屎盆子，脚蹬子，炉沟子，草房子、洋篮子、地面砖。我给这些玩意儿全扔你身上，我给你浑身上下屎尿，地下舍利子当装备打爆，我爆你家外屋一地，你说话来",
    "哥们又在游戏里提溜个蒜瓣脑袋，瞪个三角眼睛又开始压力上了。这纯纯当地鞋垫子，社会葱姜蒜，县城三角楼，当地屎尿屁，上城里把狗粮当饼干吃，小孩给口辣条，以为是年夜饭呢。你再压力队友，我直接三步并两步，以迅雷不及掩耳盗铃之势，我冲过去给你花9块9买的花格短袖商标扣下来，我让你不能七天无理由退货，我让你破产。",
  ],
  直接回怼: [
    "我的残局我做主，指挥我的妈入土",
    "压力队友不要脸，人头全靠对面演，自己玩的像条蛆，打的菜就别起狙。脑袋方的像块砖，玩的确实挺一般。",
    "你不要再做自我介绍了",
    "我知道你是个直肠子，但也不能用嘴拉吧",
    "我打了狂犬疫苗，你以为我会怕你？",
  ],
};

const voices: VoicePreset[] = [
  { id: "taiwan", name: "台湾腔", hint: "灵动调皮 · 台湾口音", pitch: 1.08, rate: 1.05, avatar: "台", provider: "doubao" },
  { id: "doubao", name: "豆包音", hint: "自然亲切 · 清晰活泼", pitch: 1.02, rate: 1.02, avatar: "豆", provider: "doubao" },
  { id: "rich", name: "富婆音", hint: "成熟富贵 · 居高临下", pitch: 0.94, rate: 0.88, avatar: "富", provider: "doubao" },
  { id: "pigsy", name: "猪八戒音", hint: "憨厚夸张 · 喜剧感", pitch: 0.78, rate: 1.02, avatar: "猪", provider: "doubao" },
  { id: "youth", name: "青年男声", hint: "清爽自然 · 青年感", pitch: 0.9, rate: 1.06, avatar: "青", provider: "doubao" },
];

const categories = Object.keys(library) as Category[];

function smartMatch(input: string) {
  const lower = input.trim();
  let category: Category = "直接回怼";
  let voiceId = "taiwan";

  if (/没完|磨叽|一直|长篇|叨叨|压力|开麦/.test(lower)) {
    category = "长难句攻击";
    voiceId = "pigsy";
  } else if (/菜|枪法|打不中|空枪|战绩|人头|残局|指挥/.test(lower)) {
    category = Math.random() > 0.45 ? "装傻攻击" : "直接回怼";
    voiceId = category === "装傻攻击" ? "doubao" : "taiwan";
  } else if (/哭|急|生气|滚|闭嘴|骂/.test(lower)) {
    category = "骚扰攻击";
    voiceId = "rich";
  }

  const lines = library[category];
  const index = [...lower].reduce((sum, char) => sum + char.charCodeAt(0), 0) % lines.length;
  return { category, text: lines[index], voiceId };
}

export default function Home() {
  const [mode, setMode] = useState<"manual" | "ai">("manual");
  const [category, setCategory] = useState<Category>("装傻攻击");
  const [voiceId, setVoiceId] = useState("taiwan");
  const [northeastDialect, setNortheastDialect] = useState(false);
  const [selectedText, setSelectedText] = useState(library["装傻攻击"][0]);
  const [input, setInput] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("语音准备好了 · READY");
  const [copied, setCopied] = useState(false);
  const [communityLines, setCommunityLines] = useState<CommunityLine[]>([]);
  const [uploadCategory, setUploadCategory] = useState<UploadCategory>("装傻攻击");
  const [customCategory, setCustomCategory] = useState("");
  const [uploadText, setUploadText] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingLines, setIsLoadingLines] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const selectedVoice = useMemo(
    () => voices.find((voice) => voice.id === voiceId) ?? voices[0],
    [voiceId],
  );

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/lines")
      .then(async (response) => {
        if (!response.ok) throw new Error("加载失败");
        return response.json() as Promise<{ lines: CommunityLine[] }>;
      })
      .then((payload) => {
        if (!cancelled) setCommunityLines(payload.lines);
      })
      .catch(() => {
        if (!cancelled) setUploadMessage("公共语录暂时无法加载，请稍后重试。");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLines(false);
      });

    return () => {
      cancelled = true;
      window.speechSynthesis?.cancel();
      audioSourceRef.current?.stop();
      void audioContextRef.current?.close();
    };
  }, []);

  function pickCategory(next: Category) {
    setCategory(next);
    setSelectedText(library[next][0]);
  }

  function stopAudio() {
    window.speechSynthesis?.cancel();
    audioRef.current?.pause();
    audioRef.current = null;
    try {
      audioSourceRef.current?.stop();
    } catch {
      // The source may already have ended.
    }
    audioSourceRef.current = null;
    setIsPlaying(false);
  }

  function primeAudioEngine() {
    const AudioContextConstructor =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return null;
    if (!audioContextRef.current || audioContextRef.current.state === "closed") {
      audioContextRef.current = new AudioContextConstructor();
    }
    const context = audioContextRef.current;
    if (context.state === "suspended") void context.resume();
    return context;
  }

  async function playGeneratedAudio(blob: Blob, context: AudioContext | null) {
    if (context) {
      await context.resume();
      const buffer = await context.decodeAudioData(await blob.arrayBuffer());
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = () => {
        if (audioSourceRef.current === source) {
          audioSourceRef.current = null;
          setIsPlaying(false);
          setStatus("豆包播报完成 · READY");
        }
      };
      audioSourceRef.current = source;
      source.start(0);
      return;
    }

    const audio = new Audio(URL.createObjectURL(blob));
    audioRef.current = audio;
    audio.onended = () => {
      setIsPlaying(false);
      setStatus("豆包播报完成 · READY");
    };
    await audio.play();
  }

  function browserSpeak(text: string, voice: VoicePreset) {
    if (!("speechSynthesis" in window)) {
      setStatus("当前浏览器不支持语音合成");
      setIsPlaying(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const available = window.speechSynthesis.getVoices();
    utterance.voice =
      available.find((item) => /zh-CN|zh_CN/.test(item.lang)) ??
      available.find((item) => item.lang.startsWith("zh")) ??
      null;
    utterance.lang = "zh-CN";
    utterance.pitch = voice.pitch;
    utterance.rate = voice.rate;
    utterance.volume = 1;
    utterance.onend = () => {
      setIsPlaying(false);
      setStatus("播报完成 · READY");
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setStatus("语音启动失败，请换一个浏览器重试");
    };
    window.speechSynthesis.speak(utterance);
    setStatus(`浏览器语音 · ${voice.name} · LIVE`);
  }

  async function play(text = selectedText, requestedVoice = selectedVoice) {
    stopAudio();
    if (!text.trim()) return;
    // Start/resume Web Audio inside the click gesture. Seed Audio generation can
    // take several seconds; waiting first would cause browsers to revoke autoplay.
    const audioContext = primeAudioEngine();
    setIsPlaying(true);
    setSelectedText(text);

    if (requestedVoice.provider === "doubao") {
      setStatus("豆包极速合成中 · 通常需要 1–3 秒");
      try {
        const response = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            voice: requestedVoice.id,
            northeastDialect,
          }),
        });
        if (!response.ok) {
          const detail = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(detail?.error || "Doubao unavailable");
        }
        const blob = await response.blob();
        await playGeneratedAudio(blob, audioContext);
        setStatus("豆包 TTS · LIVE");
        return;
      } catch (error) {
        console.error("Doubao playback failed", error);
        setStatus("豆包播放失败，已切换浏览器语音");
      }
    }

    browserSpeak(text, requestedVoice);
  }

  function runAi() {
    if (!input.trim()) {
      setStatus("先输入对方说了什么");
      return;
    }
    const result = smartMatch(input);
    setCategory(result.category);
    setVoiceId(result.voiceId);
    setSelectedText(result.text);
    setStatus(`AI 已匹配 · ${result.category}`);
    const voice = voices.find((item) => item.id === result.voiceId) ?? voices[0];
    void play(result.text, voice);
  }

  async function copyText() {
    await navigator.clipboard?.writeText(selectedText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  async function submitLine(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setUploadMessage("正在进行内容安全检查…");

    try {
      const response = await fetch("/api/lines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: uploadCategory,
          customCategory: uploadCategory === "其他" ? customCategory : "",
          content: uploadText,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { line?: CommunityLine; error?: string }
        | null;
      if (!response.ok || !payload?.line) {
        throw new Error(payload?.error || "上传失败，请稍后重试。");
      }
      setCommunityLines((current) => [payload.line!, ...current].slice(0, 30));
      setUploadText("");
      setCustomCategory("");
      setUploadMessage("审核通过，语录已加入公共补给站。");
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "上传失败，请稍后重试。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <div className="noise" />
      <header className="topbar">
        <a className="brand" href="#top" aria-label="椒椒嘴替首页">
          <span className="brand-mark">
            <Image src="/jiaojiao-pixel-idle.png" alt="" width={42} height={42} unoptimized />
          </span>
          <span>椒椒嘴替<small>JIAO JIAO</small></span>
        </a>
        <nav>
          <a href="#top">开始使用</a>
          <a className="nav-action" href="#console">马上回怼</a>
          <a href="#upload">上传语录</a>
        </nav>
        <div className="system-state"><i /> 椒椒在线</div>
      </header>

      <section className="hero" id="top">
        <div className="hero-blob blob-one" />
        <div className="hero-blob blob-two" />
        <span className="sparkle sparkle-one">✦</span>
        <span className="sparkle sparkle-two">✧</span>
        <span className="sparkle sparkle-three">✦</span>
        <div className="hero-copy">
          <p className="eyebrow"><span>🎧</span> 专为不想吵架的你打造</p>
          <h1>被说了？<br /><em>让椒椒替你回嘴！</em></h1>
          <p className="hero-sub">挑一句、选个声音，轻轻一点就能优雅反击。<br />你不用憋着，也不用亲自开口。</p>
          <a className="cta" href="#console">马上选一句 <span>↘</span></a>
          <div className="stats">
            <div><b>22</b><span>精选句子</span></div>
            <div><b>05</b><span>可爱声线</span></div>
            <div><b>1秒</b><span>马上开口</span></div>
          </div>
        </div>
        <div className={`hero-visual ${isPlaying ? "is-speaking" : ""}`} aria-live="polite">
          <div className="speech-bubble">{isPlaying ? "不许欺负人！" : "交给我吧～"}</div>
          <div className="mascot-stage">
            <span className="anger anger-one">+</span>
            <span className="anger anger-two">▪</span>
            <Image
              className="mascot"
              src={isPlaying ? "/jiaojiao-pixel-angry.png" : "/jiaojiao-pixel-idle.png"}
              alt={isPlaying ? "正在跳起来回怼的像素贴纸精灵椒椒" : "戴着耳机待命的像素贴纸精灵椒椒"}
              width={520}
              height={520}
              unoptimized
            />
            <div className="mascot-shadow" />
          </div>
          <div className="voice-dots">{Array.from({ length: 9 }).map((_, index) => <i key={index} />)}</div>
          <span className="mascot-status">{isPlaying ? "椒椒正在替你回嘴…" : "椒椒已准备好"}</span>
        </div>
      </section>

      <section className="console-wrap" id="console">
        <div className="section-kicker">01 · 挑一句你喜欢的</div>
        <div className="mode-tabs" role="tablist">
          <button className={mode === "manual" ? "active" : ""} onClick={() => setMode("manual")}><span>🌷</span> 自己挑<small>选择风格和句子</small></button>
          <button className={mode === "ai" ? "active" : ""} onClick={() => setMode("ai")}><span>✨</span> AI 帮我挑<small>说说发生了什么</small></button>
        </div>

        <div className="console-panel">
          <div className="panel-main">
            {mode === "manual" ? (
              <>
                <div className="step-head"><span>1</span><div><b>今天想怎么回？</b><small>CHOOSE YOUR MOOD</small></div></div>
                <div className="category-grid">
                  {categories.map((item, index) => (
                    <button key={item} className={category === item ? "active" : ""} onClick={() => pickCategory(item)}>
                      <span>{["🐾", "💗", "💬", "⚡"][index]}</span><b>{item}</b><small>{["装傻卖萌，轻松化解", "甜甜回应，反向拿捏", "一口气说完，不给机会", "短短一句，精准回击"][index]}</small>
                    </button>
                  ))}
                </div>
                <div className="step-head compact"><span>2</span><div><b>选一句顺口的</b><small>PICK A LINE</small></div></div>
                <div className="line-picker">
                  {library[category].map((line, index) => (
                    <button key={line} className={selectedText === line ? "active" : ""} onClick={() => setSelectedText(line)}>
                      <span>{String(index + 1).padStart(2, "0")}</span><p>{line}</p><i>›</i>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="ai-module">
                <div className="ai-badge"><i /> AI 小助手</div>
                <h2>对方刚才说了什么？</h2>
                <p>简单说说情况，椒椒会从现有语录里帮你选一句，再搭配合适的声音。</p>
                <textarea value={input} onChange={(event) => setInput(event.target.value)} maxLength={180} placeholder="例如：他一直开麦说我枪法菜，还在指挥我……" />
                <div className="ai-meta"><span>{input.length}/180</span><span>不会生成新语录</span></div>
                <button className="ai-launch" onClick={runAi}><span>✨</span> 帮我选一句并播放 <i>↗</i></button>
                <div className="ai-signals"><span>听懂情绪</span><i /><span>挑选句子</span><i /><span>搭配声音</span></div>
              </div>
            )}
          </div>

          <aside className="voice-panel">
            <div className="step-head"><span>{mode === "manual" ? "3" : "AI"}</span><div><b>选一个喜欢的声音</b><small>CHOOSE A VOICE</small></div></div>
            <div className="voice-list">
              {voices.map((voice) => (
                <button key={voice.id} className={voiceId === voice.id ? "active" : ""} onClick={() => setVoiceId(voice.id)}>
                  <span className="voice-avatar">{voice.avatar}</span>
                  <span className="voice-info"><b>{voice.name}</b><small>{voice.hint}</small></span>
                  <i>{voiceId === voice.id ? "●" : "○"}</i>
                </button>
              ))}
            </div>

            <button
              className={`dialect-toggle ${northeastDialect ? "active" : ""}`}
              type="button"
              role="switch"
              aria-checked={northeastDialect}
              onClick={() => setNortheastDialect((enabled) => !enabled)}
            >
              <span className="switch-track"><i /></span>
              <span className="dialect-copy"><b>叠加东北话</b><small>{northeastDialect ? "已开启 · 当前声线 + 东北话" : "已关闭 · 使用声线原始口音"}</small></span>
              <em>{northeastDialect ? "ON" : "OFF"}</em>
            </button>

            <div className={`now-playing ${isPlaying ? "playing" : ""}`}>
              <div className="playing-top"><span><i /> {isPlaying ? "椒椒正在回嘴" : "准备播放"}</span><button aria-label="复制台词" onClick={copyText}>{copied ? "已复制" : "复制"}</button></div>
              <blockquote>{selectedText}</blockquote>
              <div className="mini-wave">{Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * -0.06}s` }} />)}</div>
              <button className="play-button" onClick={() => isPlaying ? stopAudio() : play()}>
                <span>{isPlaying ? "■" : "▶"}</span>{isPlaying ? "先停一下" : "让椒椒替我说"}<small>冲</small>
              </button>
              <p className="status-line">{status}</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="upload-zone" id="upload">
        <div className="section-kicker">02 · 大家的灵感罐</div>
        <div className="upload-head">
          <div><h2>分享你的神回复</h2><p>选个分类，把好用又有趣的句子分享给大家。侮辱、辱骂或攻击性内容会被自动拦截。</p></div>
          <span>🌿 友善筛选已开启</span>
        </div>

        <div className="upload-grid">
          <form className="upload-form" onSubmit={submitLine}>
            <div className="form-label"><span>1</span><div><b>添加一句新灵感</b><small>SHARE A NEW LINE</small></div></div>
            <label>
              <span>分类</span>
              <select value={uploadCategory} onChange={(event) => setUploadCategory(event.target.value as UploadCategory)}>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                <option value="其他">其他</option>
              </select>
            </label>
            {uploadCategory === "其他" && (
              <label>
                <span>自定义分类</span>
                <input
                  value={customCategory}
                  onChange={(event) => setCustomCategory(event.target.value)}
                  maxLength={12}
                  placeholder="例如：冷幽默"
                  required
                />
              </label>
            )}
            <label>
              <span>你的语录</span>
              <textarea
                value={uploadText}
                onChange={(event) => setUploadText(event.target.value)}
                minLength={2}
                maxLength={500}
                placeholder="输入你想分享的语录（2–500 字）"
                required
              />
            </label>
            <div className="upload-meta"><span>{uploadText.length}/500</span><span>服务端敏感词审核</span></div>
            <button className="upload-submit" type="submit" disabled={isSubmitting}>
              <span>{isSubmitting ? "检查中…" : "放进灵感罐"}</span><i>♡</i>
            </button>
            {uploadMessage && <p className="upload-message" role="status">{uploadMessage}</p>}
          </form>

          <div className="community-panel">
            <div className="community-title"><div><b>大家刚刚分享的</b><small>NEWEST LINES</small></div><span>{communityLines.length} 条</span></div>
            <div className="community-list">
              {isLoadingLines ? (
                <p className="community-empty">正在同步公共语录库…</p>
              ) : communityLines.length === 0 ? (
                <p className="community-empty">还没有用户语录，来上传第一条吧。</p>
              ) : (
                communityLines.map((line) => (
                  <article key={line.id}>
                    <div><span>{line.category}</span><small>#{String(line.id).padStart(4, "0")}</small></div>
                    <p>{line.content}</p>
                    <button type="button" onClick={() => void play(line.content)}>听听这句 <i>▶</i></button>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <footer><div className="brand"><span className="brand-mark"><Image src="/jiaojiao-pixel-idle.png" alt="" width={42} height={42} unoptimized /></span><span>椒椒嘴替<small>JIAO JIAO</small></span></div><p>好好说话，也要好好保护自己。请勿用于骚扰、威胁或持续攻击他人。</p><span>MADE WITH ♡</span></footer>
    </main>
  );
}

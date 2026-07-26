const VOICE_PROFILES = {
  taiwan: {
    speaker: "zh_female_xiaohe_uranus_bigtts",
    instruction: "吐字清晰，带一点调皮和嘲讽感。",
    speechRate: 6,
  },
  doubao: {
    speaker: "zh_female_vv_uranus_bigtts",
    instruction: "语气亲切、活泼灵动、吐字清晰。",
    speechRate: 5,
  },
  rich: {
    speaker: "zh_female_wuzetian_uranus_bigtts",
    instruction: "语气成熟富贵、居高临下、慢条斯理又有压迫感。",
    speechRate: -8,
  },
  pigsy: {
    speaker: "zh_male_zhubajie_uranus_bigtts",
    instruction: "语气憨厚夸张、喜剧感强、带一点不服气。",
    speechRate: 3,
  },
  youth: {
    speaker: "zh_male_wennuanahu_uranus_bigtts",
    instruction: "使用温暖自然的青年男性声线，清爽、有朝气，表达直接。",
    speechRate: 6,
  },
};

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function decodeBase64(value) {
  const clean = value.includes(",") ? value.split(",").pop() : value;
  return Uint8Array.from(atob(clean), (char) => char.charCodeAt(0));
}

export default async function onRequest(context) {
  if (context.request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const { text, voice, northeastDialect } = await context.request.json();
    if (!text || typeof text !== "string" || text.length > 1200) {
      return json({ error: "Invalid text" }, 400);
    }

    const apiKey = context.env?.DOUBAO_API_KEY;
    if (!apiKey) {
      return json(
        { error: "Doubao TTS is not configured; use Web Speech fallback." },
        503,
      );
    }

    const profile = VOICE_PROFILES[voice || "taiwan"] || VOICE_PROFILES.taiwan;
    const finalInstruction = northeastDialect
      ? `${profile.instruction} 同时必须使用明显而自然的东北话口音。`
      : profile.instruction;

    const upstream = await fetch(
      "https://openspeech.bytedance.com/api/v3/tts/unidirectional",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Api-Key": apiKey,
          "X-Api-Resource-Id": "seed-tts-2.0",
          "X-Api-App-Key": "aGjiRDfUWi",
          "X-Api-Request-Id": crypto.randomUUID(),
          Connection: "keep-alive",
        },
        body: JSON.stringify({
          user: { uid: "jiaojiao-voice" },
          req_params: {
            text,
            speaker: profile.speaker,
            audio_params: {
              format: "mp3",
              sample_rate: 24000,
              bit_rate: 128000,
              speech_rate: profile.speechRate,
              loudness_rate: 0,
            },
            additions: JSON.stringify({
              context_texts: [finalInstruction],
              cache_config: { text_type: 1, use_cache: true },
            }),
          },
        }),
      },
    );

    if (!upstream.ok) {
      const detail = await upstream.text();
      return json(
        {
          error: "Doubao TTS request failed",
          detail: detail.slice(0, 500),
          logId: upstream.headers.get("X-Tt-Logid"),
        },
        502,
      );
    }

    const raw = await upstream.text();
    const chunks = [];
    let apiError = "";

    for (const sourceLine of raw.split(/\r?\n/)) {
      const line = sourceLine.replace(/^data:\s*/, "").trim();
      if (!line || line === "[DONE]") continue;
      try {
        const frame = JSON.parse(line);
        if (frame.data) chunks.push(decodeBase64(frame.data));
        if (frame.code && frame.code !== 20000000) {
          apiError = `${frame.code}: ${frame.message || "unknown error"}`;
        }
      } catch {
        // Ignore chunk-control lines that do not contain audio data.
      }
    }

    if (!chunks.length) {
      return json(
        {
          error: apiError || "Doubao TTS returned no audio",
          detail: raw.slice(0, 500),
          logId: upstream.headers.get("X-Tt-Logid"),
        },
        502,
      );
    }

    const byteLength = chunks.reduce(
      (total, chunk) => total + chunk.byteLength,
      0,
    );
    const audio = new Uint8Array(byteLength);
    let offset = 0;
    for (const chunk of chunks) {
      audio.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return new Response(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audio.byteLength),
        "Cache-Control": "private, max-age=3600",
        "X-TTS-Engine": "seed-tts-2.0",
      },
    });
  } catch {
    return json({ error: "TTS service error" }, 500);
  }
}

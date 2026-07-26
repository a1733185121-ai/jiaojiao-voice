# 椒椒嘴替

一个清爽可爱的语音回怼网站。用户可以选择语录分类、声线和东北话效果，也可以描述对方说了什么，让 AI 模式自动匹配语录；播放时，像素椒椒会跳起来炸毛回怼。

## 功能

- 装傻攻击、骚扰攻击、长难句攻击和直接回怼语录
- 台湾腔、豆包音、富婆音、猪八戒音、青年男声
- 每种声线均可单独开启东北话
- AI 自动匹配语录和声线
- 用户按分类上传语录，服务端过滤辱骂词并去重
- 豆包 TTS 失败时自动使用浏览器 Web Speech
- Web 与手机端自适应界面

## 本地运行

需要 Node.js 20.18 或更新版本。

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:3000`。

## 部署到腾讯云 EdgeOne Pages

在 EdgeOne Pages 中导入本仓库，使用以下构建配置：

| 配置项 | 值 |
| --- | --- |
| Framework Preset | Next.js |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `out` |
| Node.js | 20.18 或更新版本 |

部署后还需要：

1. 新建 KV 命名空间，并以 `JIAOJIAO_KV` 为变量名绑定到项目。
2. 新增机密环境变量 `DOUBAO_API_KEY`，值为火山引擎语音 API Key。
3. 保存配置并重新部署。

详细步骤见 [EDGEONE_SETUP.md](./EDGEONE_SETUP.md)。

> 请勿把豆包 API Key 写入源码、Git 仓库或任何 `NEXT_PUBLIC_*` 环境变量。

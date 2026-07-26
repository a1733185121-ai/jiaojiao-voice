# 椒椒嘴替 · EdgeOne Pages 部署说明

## 需要配置的资源

1. 在 EdgeOne Pages 创建项目并部署本目录。
2. 新建 KV 命名空间，并以 `JIAOJIAO_KV` 为变量名绑定到项目。
3. 在项目环境变量中新增机密变量 `DOUBAO_API_KEY`，值为火山引擎语音 API Key。
4. 绑定上述资源后重新部署一次。

## 构建

- Framework Preset：Next.js
- Install Command：`npm install`
- Build Command：`npm run build`
- Output Directory：`out`
- Node.js：20.18 或更新版本

`edge-functions/api/tts.js` 提供豆包语音合成接口。
`edge-functions/api/lines.js` 提供语录读取、内容筛选与上传接口。

请勿把豆包 API Key 写入源码、Git 仓库或前端环境变量。

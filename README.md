# 北极来信

两封写给虚构家庭的圣诞视频来信。米娅给小狗盖了毯子，诺亚陪妹妹学骑车。首页提供英语原声、可选中文字幕。写信页提供独立的七幕配乐礼卡制作与下载，素材在浏览器本地处理。

## 运行

进入 public 目录后运行 python3 -m http.server 8080，打开本机 8080 端口。线上发布目录为 public，无需安装依赖。入口为 index.html，礼卡编辑器为 winter.html。订单数据库、邮件服务与私有工作室独立运行，未打包到公开站点。

## 发布检查

运行 node check.mjs 核对文件引用、可播放媒体和字幕范围。媒体检查需要本机提供 ffprobe。发布仅使用本项目目录，请勿将家庭信息、邮件凭据或内部制作工程放入公开仓库。

## 独立发布流程

本项目专用仓库：`LanceLife/christmasgiftcard`。正式分支 `main`，开发分支 `develop`。Vercel 项目为 `ipc13/christmasgiftcard`，正式网址为 https://christmasgiftcard-seven.vercel.app/ 。

先在 `develop` 修改并运行 `node check.mjs`，推送预览分支；确认预览后再合并 `main`。`/release.json` 用于核对线上是否更新。部署连接和自动更新以平台实际成功记录为准。不得连接或推送到作品集仓库。

## 账户与测试订单

`/account.html` 使用 Supabase Auth。邮箱先确认再登录，也可在 Google 测试受众内使用 OAuth。现有影片和礼卡编辑器继续由 `public` 提供。账户脚本随部署构建，已安装 Node.js 24 的本机可运行：

~~~sh
npm ci
npm run build
npm run check
npm run local
~~~

把 [.env.example](.env.example) 对应的值放进私有 `.env.local`。浏览器仅从 `/api/config` 读取 Supabase URL 与公开密钥。Google 客户端密钥填在 Supabase Auth 提供方设置，订单服务端密钥与 Creem 测试密钥填到 Vercel Preview 的 Secret 变量。站点的 Auth 白名单使用精确的 `/account.html` 地址。Google 端回调使用 Supabase 提供的 `/auth/v1/callback`。邮箱的 PKCE 验证和重置链接需要在发起请求的同一浏览器打开。

应用 [订单表迁移](supabase/migrations/202612160001_test_orders.sql) 后，运行 `node scripts/creem-sandbox.mjs` 可建立或复用该项目的 Creem 测试商店。商店响应保存在 git 忽略的 `.local/creem.json`。测试商品为一次性 USD 9.00。开测试付款前，核对 `GIFTCARD_CHECKOUT_ORIGIN` 是实际测试站地址。结账回跳或点刷新订单时，后端向 Creem Test API 查询并核对订单。测试功能只使用测试密钥和测试接口。公开销售前需完成独立的正式商品、邮件发送及签名通知接入。

正式站域名为 [yhowplus.com](https://yhowplus.com/)。当前测试版本按 `develop` 预览核验。

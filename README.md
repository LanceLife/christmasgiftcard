# 北极来信

两封写给虚构家庭的圣诞视频来信。米娅给小狗盖了毯子，诺亚陪妹妹学骑车。首页提供英语原声、可选中文字幕。写信页提供独立的七幕配乐礼卡制作与下载，素材在浏览器本地处理。

## 运行

进入 public 目录后运行 python3 -m http.server 8080，打开本机 8080 端口。线上发布目录为 public，无需安装依赖。入口为 index.html，礼卡编辑器为 winter.html。订单数据库、邮件服务与私有工作室独立运行，未打包到公开站点。

## 发布检查

运行 node check.mjs 核对文件引用、可播放媒体和字幕范围。媒体检查需要本机提供 ffprobe。发布仅使用本项目目录，请勿将家庭信息、邮件凭据或内部制作工程放入公开仓库。

## 独立发布流程

本项目专用仓库：`LanceLife/christmasgiftcard`。正式分支 `main`，开发分支 `develop`。Vercel 项目为 `ipc13/christmasgiftcard`，正式网址为 https://christmasgiftcard-seven.vercel.app/ 。

先在 `develop` 修改并运行 `node check.mjs`，推送预览分支；确认预览后再合并 `main`。`/release.json` 用于核对线上是否更新。部署连接和自动更新以平台实际成功记录为准。不得连接或推送到作品集仓库。

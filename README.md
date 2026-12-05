# 张译 · 译家人（静态版）

纯 HTML + CSS + JS，不需要 PHP、不需要数据库，可以直接放在 GitHub Pages、Cloudflare Pages 或任何静态托管上。

## 包含页面
- `index.html` 首页
- `profile.html` 演员档案
- `works.html` 作品年表（电影 / 剧集筛选）
- `honors.html` 荣誉
- `community.html` 译家人社区：浏览、点赞、发帖、回应、按话题筛选、投票
- `login.html` 登录（演示）
- `account.html` 个人中心：改昵称、换头像

## 和 PHP 版的区别
| | 静态版 | PHP 版 |
| --- | --- | --- |
| 运行环境 | 任意静态托管，免服务器 | 需要 PHP 7.4+ 与 MySQL |
| 账号 | 演示，仅存在本机浏览器 | 真实邮箱验证码登录 |
| 社区数据 | 存在本机 localStorage，别人看不到 | 存数据库，所有人共享 |
| 管理后台 | 没有 | 有（用户 / 帖子 / 回应 / 审核 / 邮件 / 文件） |

静态版适合当展示页、作品集、给朋友看；要真正运营社区，用 PHP 版。

## 部署到 GitHub Pages
1. 新建一个仓库（例如 `zhangyi-site`）。
2. 把本文件夹里的**所有文件**上传到仓库根目录（不要多套一层文件夹）。
3. 仓库 → Settings → Pages → Source 选 `Deploy from a branch`，Branch 选 `main`，目录选 `/ (root)`，保存。
4. 等 1 分钟左右，访问 `https://你的用户名.github.io/zhangyi-site/`。

## 绑定自己的域名（可选）
1. 在仓库根目录新建一个名为 `CNAME` 的文件，内容只写一行域名，例如 `zy.example.com`。
2. 在 Cloudflare 里给这个域名加一条 CNAME，指向 `你的用户名.github.io`，开启橙云。
3. GitHub Pages 设置里勾选 Enforce HTTPS，等证书签发。

## 本地预览
直接双击 `index.html` 即可；社区、登录、个人中心的数据都存在当前浏览器里。

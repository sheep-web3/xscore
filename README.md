# X 推文/账号推荐潜力检测器

本工具是一个静态 Web MVP，用于检测 X/Twitter 推文、线程或账号内容的推荐潜力。

## 使用方式

直接用浏览器打开：

```text
C:\Users\35365\Desktop\pm\x-score-tool\index.html
```

不需要安装依赖，不接 X API，不保存用户数据。

## 功能

- 推文检测、线程检测、账号检测三种模式
- 支持粘贴推文正文检测
- 支持粘贴公开推文链接，尝试通过 X oEmbed 自动读取正文
- 账号检测可粘贴账号简介和 3-5 条近期推文
- 7 个维度评分，总分 100 分
- 主要问题、优化动作、优先优化事项
- 稳健版和强钩子版改写
- 示例内容一键填充
- 改写内容一键复制

## 发布到 X/Twitter

如果要发推特让别人直接点击打开，需要把整个 `x-score-tool` 文件夹部署到静态托管服务：

- Netlify：拖拽 `x-score-tool` 文件夹即可生成公开链接，推荐这个方式
- Vercel：新建项目，上传或连接仓库
- GitHub Pages：把文件放到仓库并开启 Pages

### Netlify 最快部署方式

1. 打开 https://app.netlify.com/drop
2. 把整个 `x-score-tool` 文件夹拖进去
3. 等待上传完成
4. Netlify 会生成一个公开网址
5. 在 Site settings 里把站点名改短，例如 `xscore`

最终地址类似：

```text
https://xscore.netlify.app
```

如果 `xscore` 被占用，可以用：

```text
tweet-score
x-tweet-score
xcheck
```

这是纯前端静态站，不需要服务器。公开推文链接读取依赖 X 的 oEmbed 能否访问；如果读取失败，用户仍可粘贴正文检测。稳定读取账号历史推文需要后端和 X API。

## 说明

评分是基于 xAI 公开 For You 推荐算法思路设计的启发式规则，不代表 X 官方真实曝光预测。

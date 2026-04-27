# 部署教程（生成公开链接）

下面给你两种最稳妥的上线方式，任选一种即可。

---

## 方式一：Vercel（最快，推荐）

### 1) 准备项目

确保目录中有这 3 个核心文件：

- `index.html`
- `styles.css`
- `app.js`

### 2) 登录并发布

在项目目录打开终端执行：

```powershell
npm.cmd i -g vercel
vercel.cmd login
vercel.cmd --prod
```

> 如果你已安装过 `vercel`，可直接从 `vercel.cmd login` 开始。

### 3) 获取公开链接

命令成功后会输出类似：

- `https://your-project-name.vercel.app`

这个链接就是公开地址，任何人都可以直接访问。

### 4) 后续更新

你改完代码后，在同目录再次执行：

```powershell
vercel.cmd --prod
```

就会发布新版本。

---

## 方式二：GitHub Pages（免费稳定）

### 1) 新建 GitHub 仓库并上传代码

把整个项目文件上传到一个仓库根目录（`main` 分支）。

### 2) 开启 Pages

在仓库页面：

1. `Settings`
2. `Pages`
3. `Build and deployment` -> `Source` 选择 `Deploy from a branch`
4. Branch 选择 `main`，目录选择 `/ (root)`
5. 点击 `Save`

### 3) 获取公开链接

几分钟后会得到：

- `https://<你的用户名>.github.io/<仓库名>/`

任何人都可以访问。

### 4) 后续更新

推送新代码到 `main` 后，GitHub Pages 会自动重新部署。

---

## 分享链接说明

页面里的“生成分享链接”会把名字/数字参数写进 URL，例如：

- `...?name=张三&number=7`

部署到公网后，把这个完整链接发给他人，对方点开即可直接观看完整页面流程。

---

## 常见问题

### 1) 为什么别人打不开我发的链接？

你可能发的是本地地址（例如 `file:///` 或 `localhost`）。  
必须发 **Vercel/GitHub Pages 的公网域名链接**。

### 2) 上传本地音乐后分享失败？

本地音乐会被编码进页面状态，太大会影响体验。  
建议使用在线音乐 URL，最稳定。


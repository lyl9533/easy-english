# 可选后端

当前部署使用本机存储。若要启用「设置 → 学习账号」，将 `backend.js` 中的 `apiBase` 改为自有服务的 HTTPS 根地址，然后重新部署。留空即可关闭。前端不会访问参考站的服务。

所有接口均使用 POST 和 JSON。下表使用 TypeScript 记法表示字段类型。成功返回 2xx 和 JSON，失败返回非 2xx。会话只保存在页面内存中，刷新后需要重新登录。

| 相对路径 | 请求体 | 响应体 |
| --- | --- | --- |
| /auth/code | `{identifier: string}` | `{ok: true}` |
| /auth/verify | `{identifier: string, code: string}` | `{token: string}` |
| /progress/save | `{record: Backup}` | `{ok: true}` |
| /progress/load | `{}` | `{record: Backup}` |
| /conversation | `{topic: string, messages: Message[]}` | `{reply: string}` |

- identifier 是邮箱或带国际区号的手机号。后端负责验证码发送、校验、过期和限流。
- 登录后的请求带有 `Authorization: Bearer <token>`。后端需验证令牌，并按账户隔离数据。登录不自动上传本机记录。上传或恢复时由用户确认覆盖。
- Backup 与页面导出的 JSON 一致，当前版本号为 1。结构见 app.js 中的 defaults 和 readBackup。存储前需在服务端校验并限制大小。
- Message 是 `{role: "user" | "assistant", content: string}`。接口接收英文主题与最近的对话，返回一句英文回复。浏览器负责语音输入与朗读。此协议为按轮请求，未实现双工语音流。
- 服务端为网站来源配置跨域响应，支持 OPTIONS 预检以及 Content-Type、Authorization 请求头。仓库和网页中只填写可公开的地址，短信、模型及数据库密钥均放在服务端。
- 这个仓库不附带短信、邮箱、数据库、模型服务、原生客户端或支付系统。

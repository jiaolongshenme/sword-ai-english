# 技术培训 · 后端基础（50 句）

> 场景：用英语讲解后端核心知识——HTTP 与 API、数据库、认证授权、缓存与消息队列、可靠性。
> 用法：每天 10 句，先听后读再背，最后替换成自己项目的真实内容造句。

## 一、HTTP 与 API 设计（1–10）

1. The backend exposes endpoints that the frontend can call.
   后端暴露可供前端调用的接口端点。
2. GET retrieves data, while POST creates new resources.
   GET 获取数据，POST 创建新资源。
3. PUT replaces a resource, and PATCH updates part of it.
   PUT 替换整个资源，PATCH 更新其中一部分。
4. Status code 200 means success, and 404 means not found.
   状态码 200 表示成功，404 表示未找到。
5. A 401 response means the request is not authenticated.
   401 响应表示请求未通过身份认证。
6. REST organizes the API around resources and standard methods.
   REST 围绕资源和标准方法组织 API。
7. Request bodies are usually sent as JSON with a content-type header.
   请求体通常以 JSON 发送，并带 content-type 头。
8. Query parameters filter and paginate the results.
   查询参数用于过滤结果和分页。
9. We validate every input on the server, never trusting the client.
   我们在服务端校验每个输入，绝不信任客户端。
10. API versioning lets us evolve the interface without breaking clients.
    API 版本化让我们演进接口而不破坏现有客户端。

## 二、数据库与数据建模（11–20）

11. Relational databases store data in tables with rows and columns.
    关系型数据库以行列表格存储数据。
12. A primary key uniquely identifies each row in a table.
    主键唯一标识表中的每一行。
13. Foreign keys link related tables and keep the data consistent.
    外键关联相关表并保持数据一致。
14. An index speeds up queries on the columns we search often.
    索引加快我们经常查询的列的检索速度。
15. A join combines rows from two tables based on a related column.
    连接基于关联列合并两张表的行。
16. Transactions group operations so they all succeed or all fail.
    事务把操作打包，要么全部成功要么全部失败。
17. Normalization reduces duplication by splitting data into tables.
    范式化通过拆分表减少数据重复。
18. Migrations track schema changes so every environment stays in sync.
    迁移记录表结构变更，让各环境保持同步。
19. An ORM maps database rows to objects in our code.
    ORM 把数据库行映射为代码中的对象。
20. We back up the database regularly and test restoring it.
    我们定期备份数据库并演练恢复。

## 三、认证与授权（21–30）

21. Authentication verifies who the user is; authorization checks what they can do.
    认证确认用户是谁，授权检查用户能做什么。
22. Passwords must be hashed with a strong algorithm, never stored as plain text.
    密码必须用强算法哈希，绝不能明文存储。
23. A session token proves the user has already logged in.
    会话令牌证明用户已经登录。
24. JWTs carry signed claims so the server can verify them without a lookup.
    JWT 携带签名声明，服务器无需查库即可验证。
25. Access tokens expire quickly; refresh tokens renew them safely.
    访问令牌很快过期，刷新令牌安全地续期。
26. Role-based access control grants permissions by role.
    基于角色的访问控制按角色授予权限。
27. Middleware checks the token before the request reaches the handler.
    中间件在请求到达处理器之前检查令牌。
28. We enforce the principle of least privilege for every account.
    我们对每个账号执行最小权限原则。
29. Rate limiting protects the login endpoint from brute-force attacks.
    限流保护登录接口免受暴力破解攻击。
30. Secrets belong in a vault or environment config, not in the repo.
    密钥应放在密钥库或环境配置里，而不是仓库中。

## 四、缓存与消息队列（31–40）

31. A cache stores hot data in memory so reads are much faster.
    缓存把热点数据存在内存中，读取快得多。
32. Redis is commonly used for caching and session storage.
    Redis 常用于缓存和会话存储。
33. We set an expiration so stale data does not live forever.
    我们设置过期时间，避免陈旧数据永久存在。
34. Cache invalidation is tricky; we update or delete entries on writes.
    缓存失效很棘手，我们在写入时更新或删除条目。
35. A message queue decouples the producer from the consumer.
    消息队列把生产者和消费者解耦。
36. Heavy tasks like sending emails run asynchronously in workers.
    发邮件等重任务在 worker 中异步执行。
37. Retries with backoff handle temporary failures gracefully.
    带退避的重试能优雅处理临时故障。
38. A dead-letter queue captures messages that keep failing.
    死信队列收集持续失败的消息。
39. Idempotency ensures processing the same message twice is safe.
    幂等性保证同一条消息处理两次也安全。
40. We monitor queue depth to spot backlogs early.
    我们监控队列深度，尽早发现积压。

## 五、可靠性与可观测性（41–50）

41. Structured logs with request IDs make issues easy to trace.
    带请求 ID 的结构化日志让问题易于追踪。
42. Metrics show request rates, error rates, and latency over time.
    指标展示请求量、错误率和延迟随时间的变化。
43. Distributed tracing follows a request across multiple services.
    分布式追踪跨多个服务跟踪一个请求。
44. Health checks let the load balancer route around unhealthy instances.
    健康检查让负载均衡器绕开不健康的实例。
45. Timeouts and circuit breakers stop failures from cascading.
    超时和熔断器阻止故障级联扩散。
46. We design endpoints to be idempotent so retries are safe.
    我们把接口设计成幂等，让重试安全。
47. Graceful shutdown finishes in-flight requests before stopping.
    优雅停机在停止前处理完进行中的请求。
48. Alerts notify the on-call engineer when error rates spike.
    错误率飙升时告警通知值班工程师。
49. A postmortem documents the cause and the prevention steps.
    复盘文档记录原因和预防措施。
50. We test our disaster recovery plan before we actually need it.
    我们在真正需要之前就演练灾难恢复预案。

---

🎓 本期覆盖后端核心知识句型。建议结合自己项目的接口和表结构做替换练习，并继续学习下一期「后端架构与部署运维」。
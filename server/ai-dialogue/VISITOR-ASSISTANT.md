# مساعد زوار RAVEN / RAVEN visitor assistant

## النطاق والحالة

مساعد تنقّل وشرح واجهة عامة لمالك RAVEN، دحوم، بالعربية أو الإنجليزية. ليس شخصية من القضية ولا مصدر دليل أو حل للألعاب. يقرأ أسماء المسارات العامة المراجعة من `site-mount.js` فقط، ولا يفتح نصوص الموقع أو حزمة قضية أو جلسة أو دفتر أو تقدم لاعب. تعليمات المزوّد تمنع اختراع الأدلة والحلول؛ هذه سياسة توليد وليست ضمانًا دلاليًا لكل إجابة، لذلك لا يعتمد محرك أي لعبة على الرد. الإجابة نص غير موثوق يُعرض بـ`textContent` فقط، دون تنفيذ HTML أو إنشاء روابط من النموذج.

التنفيذ مكتمل ومختبر محليًا بنقل ومزوّد وهميين. بعد موافقة المالك على الخطة المجانية، نُشر خادم الزائر المستقل على Render في 2026-12-02 بعنوان `https://raven-visitor-assistant.onrender.com`. نجح HTTPS وGET الحالة وOPTIONS من أصل GitHub Pages، ثم POST عربي كامل إلى Gemini الفعلي برد نصي وحالة 200. المفتاح في سر الاستضافة فقط، والنموذج `gemini-3.1-flash-lite`. هذا فحص HTTP فعلي؛ لا يُدّعى فحص متصفح أو ضمان اتصال دائم لكل طلب.

## مشغّلان مستقلان

**خدمة الزائر فقط، بلا قصة خاصة:** `node deploy/render/visitor-start.mjs`. لا تحتاج حزمة قضية أو تصدير موقع أو مفتاح نقاط حفظ أو قرص. تعرض فقط `GET /healthz` و`GET /api/visitor/status` و`POST /api/visitor/chat` وطلبات OPTIONS الخاصة بالزائر؛ أي مسار آخر يرجع 404. قالب `deploy/render/render-visitor.yaml` للمراجعة، مجاني بلا قرص، مع تعطيل التفعيل والنشر التلقائي افتراضيًا. لا يثبت القالب توفر خدمة أو سعر استضافة دائم. يتطلب تطبيقه والتحقق من العنوان وتثبيت المفتاح إذن المشغّل الفعلي.

**الخادم القائم:** `createPreviewServer({visitorAssistant: visitorAssistantFromEnv(env)})`، وهو موصول أيضًا في CLI `server.js` و`deploy/render/start.mjs`. هذا الخيار مستقل عن `generate` و`providerInfo` و`readControls` و`interrogationProvider`. مشغّل Render القديم ما زال يحتاج حزمة القضية الخاصة وتصدير الموقع المراجع؛ لا تتجاوزها أو تخترع بديلًا. إعدادات القضية والحوار فيه تظل `providerCallsEnabled:false` ومحاكاة، حتى مع تفعيل الزائر. لا توجد توسعة CORS لواجهات `/api/dialogue` أو `/api/case/*`.

الاستدعاء البرمجي `createPreviewServer()` لا يقرأ متغيرات الزائر من البيئة المحيطة ويظل المساعد معطلًا. لا اتصال عند الاستيراد أو إنشاء الخادم أو فحص الحالة.

## متغيرات التشغيل / Runtime environment

تُقرأ من بيئة Node فقط، وليس من المتصفح أو Git. ملفات `.env` لا تُحمّل تلقائيًا. لا تطبع القيم السرية أو تحفظها في تقارير الاختبار. استخدم مخزن أسرار الاستضافة.

| المتغير | الافتراضي | المعنى والحدود |
| --- | --- | --- |
| `VISITOR_AI_ENABLED` | معطل | التفعيل يتطلب القيمة الحرفية `true`، والمفتاح وإعدادًا صحيحًا. |
| `VISITOR_GEMINI_API_KEY` | لا يوجد | مفتاح Gemini مخصص للزائر؛ غيابه أو خطؤه البنيوي يعطل المساعد. لا تستخدم مفتاح متصفح أو مفتاح قضية. |
| `VISITOR_GEMINI_MODEL` | `gemini-3.1-flash-lite` | اسم Gemini؛ قيمة فارغة أو غير صالحة تعطل المساعد. لم تُختبر بدائل حية هنا. |
| `VISITOR_AI_ALLOWED_ORIGINS` | لا إضافات | قائمة أصول HTTPS إضافية مفصولة بفواصل، دون مسار أو شرطة مائلة أخيرة أو wildcard. `https://iid7oom21.github.io` مسموح افتراضيًا. أضف أصل الخدمة الحقيقي إذا عرضت الواجهة من نفس الخادم. قيمة إضافية فارغة أو غير صحيحة تعطل المساعد. |
| `VISITOR_AI_TIMEOUT_MS` | `20000` | مهلة المزوّد، تشمل نقل جسم رده؛ من 1 إلى 20000 مللي ثانية. |
| `VISITOR_AI_MAX_DAILY_REQUESTS` | `100` | عدد عمليات توليد بدأت في يوم UTC للعملية كلها؛ من 1 إلى 10000. الفشل والإلغاء والمهلة لا تسترد الحصة. |
| `VISITOR_AI_MAX_CONCURRENT` | `2` | عدد عمليات المزوّد المتزامنة في العملية؛ من 1 إلى 8. |
| `VISITOR_AI_IP_PER_MINUTE` | `6` | محاولات POST المقبولة للقراءة لكل IP في نافذة متحركة 60 ثانية؛ من 1 إلى 60 ولا تتجاوز حد الساعة. المحاولة ذات JSON غير صالح تُحسب أيضًا. |
| `VISITOR_AI_IP_PER_HOUR` | `30` | المحاولات لكل IP في نافذة متحركة ساعة؛ من 1 إلى 500. |
| `VISITOR_AI_TRUST_PROXY_HOPS` | `0` | تجاهل `X-Forwarded-For` افتراضيًا. يمكن اختيار 1–3 فقط بعد إثبات سلسلة الوكلاء الحقيقية وأن الوكيل يمحو/يضبط رؤوس العميل. يُختار IP من يمين السلسلة بعد عدد القفزات المعتمد. |
| `PORT` | `10000` | مشغّل الزائر يستمع إلى `0.0.0.0`؛ من 1 إلى 65535. |

لا تُستنتج الأصول من `Host` أو `X-Forwarded-Host` أو مفتاح أو صفحة العميل. أصل GitHub Pages هو `https://iid7oom21.github.io`، لا `https://iid7oom21.github.io/abdulrhman`. مفاتيح OpenAI/Grok و`RAVEN_MODEL_CALLS_ENABLED` لا تفعّل الزائر ولا تتحكم فيه. عطّله بـ`VISITOR_AI_ENABLED=false` ثم إعادة التشغيل؛ الإيقاف ليس وعدًا باسترداد كلفة نداء بدأ.

**تنبيه الإنتاج:** كل حدود IP والتوازي والميزانية اليومية في ذاكرة العملية فقط. تعيد إعادة التشغيل أو إعادة النشر ضبطها، وكل نسخة/عامل يملك ميزانيته المنفصلة. Free Render قد ينام ويعاد تشغيله؛ لا تجعل هذه العدادات سقف إنفاق دائمًا. لا إخلاء لعنوان محدود حاليًا لإدخال عنوان جديد؛ عند 10000 عنوان حي تُرفض العناوين الجديدة مؤقتًا. GET/OPTIONS لا يولدان ولا ينشئان جلسات أو ملفات حفظ. Origin/CORS حاجز متصفح، لا مصادقة: يمكن لعميل غير متصفح تزوير Origin.

يوصى بضبط **حصة إنفاق/استخدام صارمة في مشروع المزوّد** أو آلية قطع إنفاق مكافئة؛ التنبيهات المالية وحدها ليست سقفًا. هذه توصية تشغيل وليست شرطًا جديدًا يغيّر تفويض المالك؛ يمكنه قبول المخاطرة. أضف عدادات مركزية دائمة وحماية إساءة استخدام/هوية مناسبة قبل تعدد العمليات أو الاعتماد على الميزانية كضمان مالي. عند إبقاء `TRUST_PROXY_HOPS=0` خلف وكيل، قد يتشارك الزوار حصة IP الخاصة بالوكيل؛ هذا محافظ وليس تحديد استخدام لكل مستخدم. لا تغيّر الثقة قبل التحقق من مسار الاستضافة.

## عقد الواجهة / HTTP contract

نقطة إعداد الودجت هي عنوان HTTPS كامل **تم التحقق منه** ينتهي بـ`/api/visitor/chat`. نقطة الحالة هي شقيقه `/api/visitor/status`. لا تضف query أو fragment؛ لا تضبط عنوان الودجت قبل نشر خدمة فعلية والتحقق من الأصل وCORS.

- `GET /api/visitor/status` يرجع 200 مع `{enabled:boolean,available:boolean,limits:{messageChars:1200,historyMessages:12,historyChars:9600,replyChars:2400}}`. `enabled` يثبت وجود إعداد صالح فقط، و`available` يثبت القبول المحلي الحالي وفق الميزانية والتوازي، لا صحة المفتاح أو اتصال المزوّد. لا مفتاح أو اسم نموذج أو بيانات حساب في الرد. يسمح GET بلا Origin لاستخدام الفحص أو same-origin fetch؛ وجود Origin غير مسموح يرجع 403.
- `POST /api/visitor/chat` يتطلب Origin مطابقًا تمامًا و`Content-Type: application/json`؛ يسمح `charset=utf-8` فقط. لا حاجة لكوكي أو جلسة؛ لا إرسال credentials من الودجت. لا يُقبل ضغط الجسم أو MIME إضافي. الرد الناجح 200 هو **`{text:string}`** فقط، نص غير فارغ لا يتجاوز 2400 وحدة UTF-16.
- الجسم يتضمن **هذه المفاتيح الأربعة فقط**: `{message,history,lang,page}`. `message` نص غير فارغ حتى 1200 وحدة UTF-16 (مطابق لـ`maxlength` في المتصفح)، و`lang` هو `ar` أو `en`.
- `history` مصفوفة محادثة في الذاكرة؛ `[]` مسموحة، وإلا حتى 12 رسالة في أزواج كاملة تبدأ `user` ثم `assistant` بالتناوب وتنتهي `assistant`. كل عنصر `{role,text}` فقط، دون حقل system أو سلطات أو بيانات محفوظة. user حتى1200 وassistant حتى2400؛ مجموع النصوص السابقة حتى9600. الودجت يحذف **أقدم أزواج كاملة** للالتزام بالحدين قبل POST، ويُرسل الرسالة الحالية في `message` لا مكررة في `history`.
- `page` مسار عام فقط، بلا query أو fragment أو ترميز أو traversal؛ يجب أن يطابق صفحة HTML مراجعة أو مدخلًا عامًا معروفًا. بادئة نشر `/abdulrhman` تُزال قبل الاستخدام. يُرسل للمزوّد وصف قسم عام فقط، لا المسار نفسه أو بيانات التقدم أو الدفتر. لا قراءة لملفات/روابط العميل، ولا استيراد محادثات محفوظة.
- الجسم حتى40000 بايت UTF-8 صحيح، مع مهلة قراءة5ثوان وحد8 قراءات جسم متزامنة. تجاوز الحجم413، المخطط/JSON/UTF-8 غير الصالح400، MIME غير صالح415، Origin غير مطابق403، طريقة غير مسموحة405، تعطيل503 `visitor_unavailable`، حدIP429 `visitor_rate_limited`، حداليوم429 `visitor_budget_exhausted`، انشغال503 `visitor_busy`، مهلة المزوّد504 `visitor_timeout` (مهلة الجسم408)، وفشل النقل/المخرج502 `visitor_provider_unavailable`. الأخطاء `{error:code}` فقط، دون تفاصيل المزوّد. حدود429 تتضمن `Retry-After` محافظًا:60ثانية لحدIP و86400 لليوم، ولا يعني ذلك وعد قبول الطلب التالي.
- OPTIONS يقبل أصلًا مطابقًا والطريقة المطلوبة حسب المسار و`Content-Type` فقط. يُرد `Access-Control-Allow-Origin` بالأصل نفسه، بلا wildcard أو `Access-Control-Allow-Credentials`. رؤوس Vary تغطي Origin والطريقة والرؤوس المطلوبة. لا توليد ولا حصة يومية لطلبات الفحص.

إعداد الخدمة المنشورة: `srv-dc7s9suk1f9s73b46t6g` داخل مساحة المالك، Free/Frankfurt/نسخة واحدة، autoDeploy=no؛ لم تُغيّر إعدادات الخدمات القديمة. يضاف إلى أصل GitHub Pages الافتراضي الأصلان المملوكان `https://raven-ai-dialogue-preview.onrender.com` و`https://abdulrhman-l0p8.onrender.com`. سياسات الموقع المصدّر تسمح فقط بأصل خادم الزائر المحدد بالإضافة إلى self، وليس بأصل Gemini أو wildcard. الخدمة المجانية قد تنام بعد الخمول. تغيير متغير بيئة يبدأ نشرًا تلقائيًا لالتقاطه، ولو كان autoDeploy للالتزامات معطلًا.

نقل Gemini ثابت إلى `https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent`؛ المفتاح في رأس `x-goog-api-key` لا URL. لا أدوات أو بحث أو رابط endpoint قابل للتحكم من العميل. حد768 output tokens، مرشح واحد مكتمل `STOP`، جسم ردحتى65536بايت. المخرج المقطوع أو المحظور أو غير الصحيح أو المحتوي على أدوات/حقول parts إضافية يرفض دون عرض الخام. لا إعادة محاولة تلقائية؛ إعادة الإرسال من المستخدم نداء جديد وقد تزيد الكلفة. انتهاء انتظار المتصفح لا يثبت إلغاء عمل المزوّد. تبقى خانة التوازي محجوزة حتى تستقر عملية النقل الحقيقية، حتى إن تجاهلت المهلة/الإلغاء.

تُقبل بيانات `thoughtSignature` النصية المعتمة فقط بجانب `text`، ضمن حد حجم الرد، وتُهمل ولا تُعرض أو تُحفظ أو تُرسل للعميل. لا يُقبل `thought:true` أو أي جزء أدوات. هذا تفاعل نصي بلا function calling؛ [وثائق Google الرسمية](https://ai.google.dev/gemini-api/docs/generate-content/thought-signatures) توضّح أن تمرير توقيع الرد النصي غير إلزامي ولا يسبب خطأ تحقق عند إهماله. اكتُشفت هذه البنية في استجابة فعلية بنموذج Gemini المحدد، وأضيف اختبار رجوع لها.

## حقن اختبارات / Test injection

```js
import {createPreviewServer} from './src/server.js';
const server = createPreviewServer({
  visitorAssistant: {
    enabled: true,
    provider: async (validatedInput, {signal}) => ({text: 'مساعدة عامة / Public help'}),
    allowedOrigins: ['https://iid7oom21.github.io'],
    limits: {daily: 2, concurrent: 1},
    // Optional now: () => timestamp; trustProxyHops defaults to 0.
  },
});
```

الحقن البرمجي الصريح يكفي بلا مفتاح لأنه مزوّد وهمي داخل العملية. مشغّل الزائر المستقل `createVisitorOnlyServer({env,provider})` يتطلب حتى في الاختبار `VISITOR_AI_ENABLED=true` ومفتاحًا اصطناعيًا صحيح البنية في `env`؛ لا يتجاوز الحقن تعطيل البيئة. لا تستبدل `generate` الخاص بالحوار أو أي مزوّد قضية لاختبار الزائر.

```sh
node --test server/ai-dialogue/tests/visitor-*.test.js deploy/render/visitor-start.test.mjs
node --test server/ai-dialogue/tests/*.test.js deploy/render/*.test.mjs
```

## English operations summary

The optional visitor assistant is completely separate from written-case and dialogue providers. Embed it with `createPreviewServer({visitorAssistant: visitorAssistantFromEnv(env)})`, or run the dedicated `node deploy/render/visitor-start.mjs` service when no approved private case pack is available. The dedicated launcher exposes only health, visitor status, visitor chat and their visitor preflights, creates no sessions or files, and does not need a site export, private story or checkpoint key. The free/no-disk YAML is a disabled-by-default review template, not evidence of deployment.

Enable only with literal `VISITOR_AI_ENABLED=true`, a secret `VISITOR_GEMINI_API_KEY`, the default `VISITOR_GEMINI_MODEL=gemini-3.1-flash-lite`, and exact additional HTTPS origins if needed. Missing/malformed configuration disables the assistant without breaking the existing case service. There are no provider calls on import, construction, status or ordinary tests. Gemini replies are unverified plain text, never authoritative puzzle evidence; use textContent and no model-generated links.

Status is `{enabled,available,limits}`; success is `{text}`; failures are `{error}`. Send exactly `{message,history,lang,page}` with at most1200 current-message characters, up to12 alternating prior user/assistant messages in complete pairs, at most9600 history characters, and a reviewed public path without query/fragment. Replies are capped at2400 characters. No cookies, private progress or notebook data are needed or forwarded. CORS is exact-origin only and not authentication.

Defaults:6 attempts/minute/IP,30/hour/IP,100 started generations/UTC day/process,2 concurrent provider calls,20-second provider deadline,5-second body-read deadline,8 simultaneous body readers,40000 request bytes,65536 response bytes and768 output tokens. Failed/timed-out generations still consume daily budget; no automatic retries. All budgets reset on process restart and are separate per instance. A provider-project usage/spending cutoff is recommended; process counters are not a durable spending guarantee. Forwarded client IPs are ignored until an operator verifies the exact trusted proxy chain. Stub suites and a real Gemini call through the local visitor HTTP server passed on 2026-12-02. Deployed-browser testing is not claimed.

Public deployment update: the owner approved the Render free plan. The dedicated visitor service at `https://raven-visitor-assistant.onrender.com` passed HTTPS health/status, exact Pages CORS preflight, and a real Arabic Gemini POST on 2026-12-02. The secret is runtime-only. No browser/device QA is claimed; process budgets and free-plan cold starts remain limitations.

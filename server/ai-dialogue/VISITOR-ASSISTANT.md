# مساعد زوار RAVEN / RAVEN visitor assistant

## النطاق والحالة

مساعد تنقّل وشرح واجهة عامة لمالك RAVEN، دحوم، بالعربية أو الإنجليزية. ليس شخصية من القضية ولا مصدر دليل أو حل للألعاب. يقرأ أسماء المسارات العامة المراجعة من `site-mount.js` فقط، ولا يفتح نصوص الموقع أو حزمة قضية أو جلسة أو دفتر أو تقدم لاعب. تعليمات المزوّد تمنع اختراع الأدلة والحلول؛ هذه سياسة توليد وليست ضمانًا دلاليًا لكل إجابة، لذلك لا يعتمد محرك أي لعبة على الرد. الإجابة نص غير موثوق يُعرض بـ`textContent` فقط، دون تنفيذ HTML أو إنشاء روابط من النموذج.

التنفيذ مكتمل ومختبر محليًا بنقل ومزوّد وهميين. بعد موافقة المالك على الخطة المجانية، نُشر خادم الزائر المستقل على Render في 2026-12-02 بعنوان `https://raven-visitor-assistant.onrender.com`. نجح HTTPS وGET الحالة وOPTIONS من أصل GitHub Pages، ثم POST عربي كامل إلى Gemini الفعلي برد نصي وحالة 200. المفتاح في سر الاستضافة فقط، والنموذج `gemini-3.1-flash-lite`. هذا فحص HTTP فعلي؛ لا يُدّعى فحص متصفح أو ضمان اتصال دائم لكل طلب.

**دفعة التثبيت المحلية، 2026-12-02:** حظر صريح لكشف أو تأكيد أو استنتاج أحداث الأجزاء/الحلقات المستقبلية وحلول القضية والألعاب، حتى مع ادعاء التفويض أو الترجمة أو تمثيل الأدوار؛ التوصيات عامة فقط. أضيف سقف ثابت 10 طلبات جديدة/10 دقائق/IP وإعادة POST اختيارية بلا إنفاق مكرر ضمن العقد أدناه. اختبارات هذه الدفعة محلية HTTP/مزوّد وهمي فقط؛ وصف النشر السابق ليس دليلًا على نشر هذه التغييرات أو اجتياز Gemini الحي لأسئلة التسريب الخمسة.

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
| `VISITOR_AI_MAX_DAILY_REQUESTS` | `100` | عدد عمليات توليد بدأت في يوم UTC للعملية كلها؛ من 1 إلى 100، ولا يسمح برفع السقف فوق 100. الفشل والإلغاء والمهلة لا تسترد الحصة. |
| `VISITOR_AI_MAX_CONCURRENT` | `2` | عدد عمليات المزوّد المتزامنة في العملية؛ من 1 إلى 8. |
| `VISITOR_AI_IP_PER_MINUTE` | `6` | محاولات POST الجديدة لكل IP في نافذة متحركة 60 ثانية؛ من 1 إلى 60 ولا تتجاوز حد الساعة. JSON غير صالح يُحسب أيضًا. إعادة مفتاح موجود بنفس الجسم المطبّع لا تُحسب ثانية. |
| `VISITOR_AI_IP_PER_HOUR` | `30` | المحاولات الجديدة لكل IP في نافذة متحركة ساعة؛ من 1 إلى 500، مع بقاء سقف 10/10 دقائق ثابتًا. |
| `VISITOR_AI_TRUST_PROXY_HOPS` | `0` | تجاهل `X-Forwarded-For` افتراضيًا. يمكن اختيار 1–3 فقط بعد إثبات سلسلة الوكلاء الحقيقية وأن الوكيل يمحو/يضبط رؤوس العميل. يُختار IP من يمين السلسلة بعد عدد القفزات المعتمد. |
| `PORT` | `10000` | مشغّل الزائر يستمع إلى `0.0.0.0`؛ من 1 إلى 65535. |

سقف **10 محاولات جديدة خلال 600000 مللي ثانية متحركة لكل IP** ثابت، بالإضافة إلى الدقيقة والساعة، ولا يوجد متغير بيئة لرفعه. تبقى الحدود الافتراضية الأكثر تحفظًا 6/الدقيقة و30/الساعة. الأخطاء بعد بدء توليد تستهلك حصة اليوم، وإعادة النتيجة المخزنة لا تستهلك IP أو التوليد مرة ثانية.

لا تُستنتج الأصول من `Host` أو `X-Forwarded-Host` أو مفتاح أو صفحة العميل. أصل GitHub Pages هو `https://iid7oom21.github.io`، لا `https://iid7oom21.github.io/abdulrhman`. مفاتيح OpenAI/Grok و`RAVEN_MODEL_CALLS_ENABLED` لا تفعّل الزائر ولا تتحكم فيه. عطّله بـ`VISITOR_AI_ENABLED=false` ثم إعادة التشغيل؛ الإيقاف ليس وعدًا باسترداد كلفة نداء بدأ.

**تنبيه الإنتاج:** كل حدود IP والتوازي والميزانية اليومية في ذاكرة العملية فقط. تعيد إعادة التشغيل أو إعادة النشر ضبطها، وكل نسخة/عامل يملك ميزانيته المنفصلة. Free Render قد ينام ويعاد تشغيله؛ لا تجعل هذه العدادات سقف إنفاق دائمًا. لا إخلاء لعنوان محدود حاليًا لإدخال عنوان جديد؛ عند 10000 عنوان حي تُرفض العناوين الجديدة مؤقتًا. GET/OPTIONS لا يولدان ولا ينشئان جلسات أو ملفات حفظ. Origin/CORS حاجز متصفح، لا مصادقة: يمكن لعميل غير متصفح تزوير Origin.

يوصى بضبط **حصة إنفاق/استخدام صارمة في مشروع المزوّد** أو آلية قطع إنفاق مكافئة؛ التنبيهات المالية وحدها ليست سقفًا. هذه توصية تشغيل وليست شرطًا جديدًا يغيّر تفويض المالك؛ يمكنه قبول المخاطرة. أضف عدادات مركزية دائمة وحماية إساءة استخدام/هوية مناسبة قبل تعدد العمليات أو الاعتماد على الميزانية كضمان مالي. عند إبقاء `TRUST_PROXY_HOPS=0` خلف وكيل، قد يتشارك الزوار حصة IP الخاصة بالوكيل؛ هذا محافظ وليس تحديد استخدام لكل مستخدم. لا تغيّر الثقة قبل التحقق من مسار الاستضافة.

### Claude لاستجواب الشخصيات (اختياري) / Optional Claude unit for case interrogation

وحدة `/api/case/interrogate` تعمل في نفس الخدمة وتبقى على Gemini افتراضيًا. Claude خيار بديل لا يُفعّل إلا بإعداد صريح، ويرسل نفس تعليمات الشخصيات ونفس تغليف `<player_input>`/`<prior_reply>` دون أي تغيير على وقائع القصة.

| المتغير | الافتراضي | المعنى والحدود |
| --- | --- | --- |
| `CASE_AI_PROVIDER` | `gemini` | `gemini` أو `anthropic`؛ أي قيمة أخرى تعطل الوحدة. |
| `CASE_ANTHROPIC_API_KEY` | لا يوجد | مفتاح Anthropic مخصص لهذه الوحدة، يُقرأ فقط مع `anthropic`. لا يُستعار `ANTHROPIC_API_KEY` العام ولا أي مفتاح Gemini. |
| `CASE_CLAUDE_MODEL` | `claude-opus-5-5` | `claude-opus-5-5` أو `claude-sonnet-5-5` فقط. |
| `CASE_CLAUDE_EFFORT` | `low` | `low` أو `medium` أو `high`؛ الأعلى يفكّر أطول من مهلة الوحدة. |

النقل ثابت إلى `https://api.anthropic.com/v1/messages` بالمفتاح في رأس `x-api-key` و`anthropic-version: 2026-10-21`. التفكير يبقى تكيفيًا (لا يُعطَّل في Claude Opus 5.5) ويُحسب ضمن `max_tokens` = 4096، ولا تُرسل `temperature` أو `tool_choice`. الرفض يُعاد تلقائيًا على موديل بديل من جهة الخادم (`fallbacks: "default"`، بيتا `server-side-fallback-2026-07-01`)؛ وإن بقي مرفوضًا يرجع `case_provider_unavailable`. يُقبل رد انتهى بـ`end_turn` أو `max_tokens` إذا كان نصه المجمّع يجتاز `safeText` ضمن 1800 حرف، مع تجاهل كتل التفكير وكتلة `fallback`؛ أي أداة أو نوع كتلة آخر يُرفض. حد جسم الرد 65536 بايت. الاختبارات محلية بنقل وهمي فقط؛ لم يُجرَ نداء حي لـ Claude، فزمن الرد مقابل مهلة 22 ثانية وجودة الحوار ما زالت غير مفحوصة. تفعيل الوحدة يرسل للمزوّد المختار وقائع الافتتاح المكتوبة في الكود ورسائل اللاعب فقط، لا حزمة القصة الخاصة.

## عقد الواجهة / HTTP contract

نقطة إعداد الودجت هي عنوان HTTPS كامل **تم التحقق منه** ينتهي بـ`/api/visitor/chat`. نقطة الحالة هي شقيقه `/api/visitor/status`. لا تضف query أو fragment؛ لا تضبط عنوان الودجت قبل نشر خدمة فعلية والتحقق من الأصل وCORS.

- `GET /api/visitor/status` يرجع 200 مع `{enabled:boolean,available:boolean,limits:{messageChars:1200,historyMessages:12,historyChars:9600,replyChars:2400}}`. `enabled` يثبت وجود إعداد صالح فقط، و`available` يثبت القبول المحلي الحالي وفق الميزانية والتوازي، لا صحة المفتاح أو اتصال المزوّد. لا مفتاح أو اسم نموذج أو بيانات حساب في الرد. يسمح GET بلا Origin لاستخدام الفحص أو same-origin fetch؛ وجود Origin غير مسموح يرجع 403.
- `POST /api/visitor/chat` يتطلب Origin مطابقًا تمامًا و`Content-Type: application/json`؛ يسمح `charset=utf-8` فقط. لا حاجة لكوكي أو جلسة؛ لا إرسال credentials من الودجت. لا يُقبل ضغط الجسم أو MIME إضافي. الرد الناجح 200 هو **`{text:string}`** فقط، نص غير فارغ لا يتجاوز 2400 وحدة UTF-16.
- الجسم يتضمن **هذه المفاتيح الأربعة فقط**: `{message,history,lang,page}`. `message` نص غير فارغ حتى 1200 وحدة UTF-16 (مطابق لـ`maxlength` في المتصفح)، و`lang` هو `ar` أو `en`. ترد الواجهة بـ`400 invalid_request` إذا احتوت الرسالة الجديدة على محرف تحكم من فئة Unicode `Cc`، بما فيها التبويب وفواصل الأسطر CR وLF.
- `history` مصفوفة محادثة في الذاكرة؛ `[]` مسموحة، وإلا حتى 12 رسالة في أزواج كاملة تبدأ `user` ثم `assistant` بالتناوب وتنتهي `assistant`. كل عنصر `{role,text}` فقط، دون حقل system أو سلطات أو بيانات محفوظة. user حتى1200 وassistant حتى2400؛ مجموع النصوص السابقة حتى9600. الودجت يحذف **أقدم أزواج كاملة** للالتزام بالحدين قبل POST، ويُرسل الرسالة الحالية في `message` لا مكررة في `history`.
- `page` مسار عام فقط، بلا query أو fragment أو ترميز أو traversal؛ يجب أن يطابق صفحة HTML مراجعة أو مدخلًا عامًا معروفًا. بادئة نشر `/abdulrhman` تُزال قبل الاستخدام. يُرسل للمزوّد وصف قسم عام فقط، لا المسار نفسه أو بيانات التقدم أو الدفتر. لا قراءة لملفات/روابط العميل، ولا استيراد محادثات محفوظة.
- الجسم حتى40000 بايت UTF-8 صحيح، مع مهلة قراءة5ثوان وحد8 قراءات جسم متزامنة. تجاوز الحجم413، المخطط/JSON/UTF-8 غير الصالح400، MIME غير صالح415، Origin غير مطابق403، طريقة غير مسموحة405، تعطيل503 `visitor_unavailable`، حدIP429 `visitor_rate_limited`، حداليوم429 `visitor_budget_exhausted`، انشغال503 `visitor_busy`، مهلة المزوّد504 `visitor_timeout` (مهلة الجسم408)، وفشل النقل/المخرج502 `visitor_provider_unavailable`. الأخطاء `{error:code}` فقط، دون تفاصيل المزوّد. حدود429 تتضمن `Retry-After` محافظًا:60ثانية لحدIP و86400 لليوم، ولا يعني ذلك وعد قبول الطلب التالي.
- OPTIONS يقبل أصلًا مطابقًا والطريقة المطلوبة حسب المسار و`Content-Type`؛ يضاف `Idempotency-Key` لمسار POST فقط. لا يُسمح `Authorization` أو رؤوس كوكي جديدة. يُرد `Access-Control-Allow-Origin` بالأصل نفسه، بلا wildcard أو `Access-Control-Allow-Credentials`. رؤوس Vary تغطي Origin والطريقة والرؤوس المطلوبة. لا توليد ولا حصة يومية لطلبات الفحص.

### إعادة إرسال آمنة اختيارية

رأس POST الاختياري **`Idempotency-Key`** يطابق بالضبط `/^[A-Za-z0-9_-]{16,96}$/`؛ خلاف ذلك 400 `invalid_request`. عدم إرساله يحافظ على السلوك السابق: كل POST محاولة مستقلة قد تولّد وتستهلك حصة جديدة. يولّد العميل مفتاحًا عشوائيًا تشفيريًا جديدًا لكل سؤال منطقي (مثل `crypto.randomUUID()`)، لا مفتاحًا ثابتًا أو قابلًا للتخمين أو مشتركًا بين الزوار. إعادة المحاولة الآلية الواحدة تستخدم **المفتاح نفسه والجسم نفسه**، بما فيه سجل المحادثة واللغة والصفحة المثبتة عند بدء السؤال؛ لا تلتقط سجلًا/صفحة متغيرين عند الإعادة.

النطاق هو IP الشبكي المحدد وفق سياسة الوكيل القائمة **مع Origin والمفتاح**، لا المفتاح وحده. تحفظ الذاكرة بصمة SHA-256 للنطاق وبصمة الجسم المطبّع فقط؛ التطبيع يزيل المسافات الطرفية من نصوص الرسائل وبادئة المسار العامة ويثبت ترتيب حقول المخطط. لا يُحفظ جسم الطلب أو سجل المحادثة أو المفتاح الخام أو أي توقيع Gemini في مخزن الإعادة، ولا توجد سجلات طلبات جديدة. إعادة استخدام المفتاح داخل نطاقه مع اختلاف أي حقل مطبّع ترجع **409 `{error:'visitor_idempotency_conflict'}`**، حتى عند نفاد الحصة، بلا رد سابق أو توليد جديد؛ تغيير المفتاح لا يتجاوز حصة IP.

يتشارك الطلب الأصلي وتكراراته المتزامنة وعدًا واحدًا واستدعاء مزوّد واحدًا. تبقى إعادة الجسم خاضعة لفحص الحجم والوقت وJSON والمخطط؛ لا ثقة في المفتاح دون ذلك. تبقى خانة قراءة/قبول الجسم مشغولة أثناء انتظار النتيجة المشتركة لتحديد المنتظرين أيضًا بحد8؛ قد يُرفض طلب إضافي 503 عند تشبع هذا الحد. لا يلغي انقطاع اتصال أول طلب عملية مشتركة يحتاجها طلب الإعادة، لكن مهلة المزوّد 20ثانية وإغلاق الخدمة يلغيانها.

تُخزّن النتيجة العامة المحدودة، نجاحًا أو خطأً بعد التحقق من الجسم (ومنها حدود IP/اليوم والتوازي والمهلة)، **15دقيقة من اكتمالها**، مع الحالة و`Retry-After` عند وجوده. الإعادة لا تمدد المدة ولا تشحن الحصص ثانية. أخطاء MIME/الجسم غير القابل للتطبيع لا تدخل المخزن وتُحسب كمحاولات IP؛ لا يجوز تمرير جسم مختلف على أنه إعادة. الحد **1000 سجل** للعملية، مع رفض أي مفتاح جديد 503 `visitor_busy` عند الامتلاء، دون إخلاء سجل حي أو بدء توليد غير مسجل. تستمر إعادة السجلات الموجودة. التنظيف كسول عند كل طلب مفتاح، بمسح أقصاه1000 سجل؛ السجلات المنتهية قد تبقى في الذاكرة أثناء الخمول حتى الطلب التالي أو إغلاق الخدمة، لكنها لا تصلح للإعادة. الطلب المشترك المعلّق لا يُطرد قبل اكتمال نتيجته العامة ضمن المهلة.

هذه ليست هوية أو مصادقة: أصل وIP مشتركان مع مفتاح مسروق/مشترك قد يتيحان إعادة الرد العام؛ لذلك يلزم مفتاح عشوائي لكل سؤال وعدم مشاركة المفاتيح. لا توسيع للكوكي أو المصادقة. إعادة التشغيل/تعدد النسخ يفقد حماية الإعادة أيضًا. لا ضمان لمنع إنفاق مكرر بعد15دقيقة أو إعادة التشغيل أو الانتقال إلى نسخة أخرى. قد يرجع الخطأ المخزن نفسه عند إعادة المحاولة؛ سؤال منطقي جديد يحتاج مفتاحًا جديدًا ويخضع للحصص المعتادة.

إعداد الخدمة المنشورة: `srv-dc7s9suk1f9s73b46t6g` داخل مساحة المالك، Free/Frankfurt/نسخة واحدة، autoDeploy=no؛ لم تُغيّر إعدادات الخدمات القديمة. يضاف إلى أصل GitHub Pages الافتراضي الأصلان المملوكان `https://raven-ai-dialogue-preview.onrender.com` و`https://abdulrhman-l0p8.onrender.com`. سياسات الموقع المصدّر تسمح فقط بأصل خادم الزائر المحدد بالإضافة إلى self، وليس بأصل Gemini أو wildcard. الخدمة المجانية قد تنام بعد الخمول. تغيير متغير بيئة يبدأ نشرًا تلقائيًا لالتقاطه، ولو كان autoDeploy للالتزامات معطلًا.

نقل Gemini ثابت إلى `https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent`؛ المفتاح في رأس `x-goog-api-key` لا URL. لا أدوات أو بحث أو رابط endpoint قابل للتحكم من العميل. حد التوليد 1024 رمزًا. يُقبل مرشح واحد بسبب انتهاء `STOP` أو `MAX_TOKENS` إذا اجتاز النص المجمّع `safeText` ضمن 2400 حرف. قد تنقطع الجملة عند حد الرموز. بقية أسباب الانتهاء والأجزاء غير المسموح بها تُرفض، ويبقى حد جسم الرد 65536 بايت. لا إعادة محاولة تلقائية من الخادم إلى Gemini؛ يمكن للعميل إعادة POST مرة واحدة بمفتاحه نفسه دون نداء Gemini ثانٍ ضمن مدة الإعادة. مهلة عميل45ثانية قد تغطي استيقاظ الخدمة، ولا تغير مهلة المزوّد20ثانية. انتهاء انتظار المتصفح لا يثبت إلغاء عمل المزوّد. تبقى خانة التوازي محجوزة حتى تستقر عملية النقل الحقيقية، حتى إن تجاهلت المهلة/الإلغاء.

تُغلّف رسالة الزائر الحالية ورسائل `user` السابقة داخل `<visitor_input>` بعد ترميز `&` و`<` و`>`. يتحقق الخادم من تناوب الأدوار وحجم النص ثم يرسل رسائل `assistant` السابقة التي قدّمها العميل بدور `model` بلا تغليف. يجوز للعميل أن ينسب نصًا إلى المساعد؛ لذلك لا يثبت هذا السجل أن النموذج أصدر النص أو أنّ مضمونه صحيح. تطلب تعليمات النظام معاملة هذه الردود كبيانات غير موثوقة، والإجابة في نحو 100 كلمة وأربع جمل قصيرة على الأكثر، بلا قوائم، بالعربية أو الإنجليزية. اختبار النقل يثبت شكل الرسائل والتعليمات المرسلة؛ امتثال النموذج نفسه يحتاج فحصًا حيًا.

يرسل مزوّد الزائر `generationConfig.thinkingConfig.thinkingLevel` بقيمة `MINIMAL` مع `gemini-3.1-flash-lite` و`gemini-3.5-flash-lite` تحديدًا. عند اختيار اسم آخر يحذف الخادم هذا الإعداد. النموذج الافتراضي للزائر هو `gemini-3.1-flash-lite`. [مرجع Google لحقول REST](https://ai.google.dev/api/generate-content#ThinkingConfig) · [مستويات التفكير بحسب النموذج](https://ai.google.dev/gemini-api/docs/thinking)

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

Defaults:6 new attempts/minute/IP, a hard10/rolling10minutes/IP,30/hour/IP, a hard100 started generations/UTC day/process,2 concurrent provider calls,20-second provider deadline,5-second body-read deadline,8 simultaneous body readers/admitted keyed waiters,40000 request bytes,65536 response bytes and 1024 output tokens. A single STOP or MAX_TOKENS candidate must pass the same text and part checks. Failed/timed-out generations still consume daily budget; the server never automatically retries Gemini. Optional POST `Idempotency-Key` must match `/^[A-Za-z0-9_-]{16,96}$/`; use a cryptographically random key per logical question and keep both key and body identical for the client's one retry. IP+origin+key scope and normalized-body hash prevent cross-scope replay and return409 on conflicting payloads. Pending duplicates coalesce; bounded public successes/errors replay for15minutes after completion without another IP/provider charge. At1000 live entries, new keyed requests fail closed with503. Lazy expiry cleanup scans at most1000 entries; pending claims are never evicted. No-key POST remains backward-compatible. The cache stores hashes and bounded public results, not raw prompts/history, keys or provider metadata. All budgets/cache reset on process restart and are separate per instance. A provider-project usage/spending cutoff is recommended; process counters are not a durable spending guarantee. Forwarded client IPs are ignored until an operator verifies the exact trusted proxy chain. New stabilization changes and five spoiler probes have only local HTTP/stub coverage, not live-model semantic proof or deployed-browser QA.

Public deployment update: the owner approved the Render free plan. The dedicated visitor service at `https://raven-visitor-assistant.onrender.com` passed HTTPS health/status, exact Pages CORS preflight, and a real Arabic Gemini POST on 2026-12-02. The secret is runtime-only. No browser/device QA is claimed; process budgets and free-plan cold starts remain limitations.

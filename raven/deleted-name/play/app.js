/* Public player view only. The current scene, earned materials and available
   actions come from the case server. No story catalog or rules live here. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const investigationLab = document.body.hasAttribute('data-investigation-lab');
  const PENDING_KEY = investigationLab ? 'raven_lab_pending_operation_v1' : 'raven_case_pending_operation_v1';
  const CHECKPOINT_PREFIX = investigationLab ? 'raven_lab_checkpoint_v1.' : 'raven_case_checkpoint_v1.';
  const CHECKPOINT_FORMAT = 'raven-browser-checkpoint-v1';
  const CHECKPOINT_LIMIT = 6 * 1024 * 1024;
  const OPENING_KEY = 'raven.case.opening.v1';
  const API = '/api/case/';
  const TEXT = {
    ar: {
      findMaterial:'ابحث في موادي المكتسبة',materialKind:'نوع المادة',clearFilter:'أزل التصفية',allKinds:'كل الأنواع',
      kindDocument:'وثيقة',kindTestimony:'إفادة',kindRecording:'تسجيل',kindMap:'خريطة',kindNote:'مذكرة',kindLetter:'مراسلة بحسب عنوانها',
      noMatch:'لا توجد مادة مكتسبة تطابق بحثك.',matches:'المواد المطابقة',linkMaterial:'اربط مادتين واكتب تفسيرك',
      skip:'انتقل إلى القضية',title:'القضية',back:'العودة إلى صفحة القضية',language:'لغة العرض',workbench:'غرفة التحقيق — معاينة أدوات',
      actions:'ماذا تريد أن تفعل؟',review:'راجع اختيارك',materials:'المواد التي وصلت إليك',comparison:'مقارنة المواد',firstMaterial:'المادة الأولى',secondMaterial:'المادة الثانية',
      compareSource:'للمقارنة',compareFirst:'ضع في الخانة الأولى',compareSecond:'ضع في الخانة الثانية',replaceFirst:'استبدل المادة الأولى',replaceSecond:'استبدل المادة الثانية',viewFirst:'اعرض في الخانة الأولى',viewSecond:'اعرض في الخانة الثانية',comparisonReturn:'العودة إلى موضع القراءة',comparisonScope:'اختيار المواد هنا للقراءة فقط؛ لا يشاركها مع أحد.',comparisonPlaced:'حُدّث عرض المقارنة.',
      notebook:'دفتر خاص',notebookScope:'ملاحظات خاصة بجلسة القضية على الخادم. لا تصل إلى الشخصيات تلقائيًا. النص الذي لم تؤكده يبقى في هذه الصفحة فقط.',notesDownload:'تنزيل ملاحظاتي',notesDownloadScope:'التنزيل يشمل الملاحظات المؤكدة فقط، ولا يشمل نصًا ما زلت تكتبه.',
      permissions:'المواد التي شاركتها',timeline:'نطاقات التسجيل التي فحصتها',reports:'التقرير وما سجلته ومصادره',receipts:'إيصالات داخل القصة',receiptScope:'الإيصال القصصي يصف الاستلام داخل القصة؛ لا يعني إرسالًا إلى جهة حقيقية أو اعتماد صحة التقرير.',
      refresh:'تحديث حالة القضية',export:'تنزيل سجل القضية',loading:'جارٍ التحقق من توفر القضية',loadingBody:'تحتاج هذه التجربة إلى خادم القضية.',
      unavailable:'القضية المتصلة غير متاحة هنا',unavailableBody:'يمكنك قراءة الافتتاح من صفحة القضية. هذه الصفحة لا تشغّل القضية الكاملة دون خادمها، ولا تستبدلها بمحاكاة.',retryConnection:'تحقق مرة أخرى',
      startTitle:'ابدأ جلسة القضية',startBody:'يتابع الخادم هذه الجلسة. إذا لم تنقل اختيارًا من الافتتاح، ستختار نقطة الدخول داخل المشهد.',start:'ابدأ أو تابع جلستي',
      openingTitle:'اختيار الافتتاح الذي ستنقله',openingScope:'هذا اختيار محلي من الافتتاح، وليس إثباتًا لإرسال سابق إلى الخادم. لا يتضمن ملاحظاتك الخاصة.',startWithOpening:'ابدأ بهذا الاختيار',startWithoutOpening:'ابدأ دون استيراد الاختيار',openingInvalid:'اختيار الافتتاح المحفوظ غير صالح لهذه النسخة؛ لن يُستورد. يمكنك البدء دونه.',openingChoice:'الرد المختار',openingRecipient:'المستلم المختار داخل الافتتاح',precise:'توضيح دقيق',wait:'تأجيل الرد',refuse:'رفض التسجيل الآن',lie:'إنكار الرسالة',both:'يوناس وكلير',draft:'مسودة فقط — لا مستلم',none:'لا مستلم',
      confirmed:'حُفظت هذه الخطوة على خادم التجربة.',memory:'هذه الجلسة في ذاكرة الخادم فقط؛ قد تفقدها إعادة تشغيله. يمكنك تنزيل سجل للقراءة.',
      browserStartBody:'لم نجد تقدمًا محفوظًا لهذه القضية في هذا المتصفح، ولا توجد جلسة نشطة على الخادم يمكن متابعتها. يمكنك بدء جلسة جديدة أو العودة إلى صفحة القضية.',browserStart:'ابدأ جلسة جديدة',
      browserSaved:'حُفظ تقدمك في هذا المتصفح. حذف بيانات المتصفح يمسحه؛ ليس حفظًا سحابيًا أو حسابًا بين الأجهزة.',browserUnsaved:'لم يُحفظ آخر تقدم في هذا المتصفح. أبقِ الصفحة مفتوحة واحتفظ بسجل للقراءة.',
      browserSaveTitle:'تعذّر حفظ تقدمك في هذا المتصفح',browserSaveBody:'تظل الحالة المعروضة متاحة للقراءة والتنزيل. أبقِ الصفحة مفتوحة، وتحقق من توفر مساحة للتخزين أو استخدم متصفحًا حديثًا قبل المتابعة.',browserSaveRetry:'حاول حفظ هذه الخطوة',
      browserNewerTitle:'يوجد تقدم أحدث في تبويب آخر',browserNewerBody:'حُفظت نسخة أحدث في هذا المتصفح. حدّث حالة القضية قبل إجراء اختيار جديد؛ لن نستبدل النسخة الأحدث.',
      browserConflictTitle:'التقدم المحفوظ يختلف عن هذه الصفحة',browserConflictBody:'السجل المحفوظ لا يطابق الحالة المعروضة هنا. أوقفنا التغييرات لحماية السجلين. يمكنك تنزيل الحالة المعروضة؛ لم نستبدل السجل المحفوظ.',
      browserCorruptTitle:'تعذّرت قراءة التقدم المحفوظ',browserCorruptBody:'أُبقي السجل المحفوظ دون تغيير. أعد المحاولة بعد التحقق من الاتصال؛ لن تبدأ الصفحة قضية جديدة فوقه.',
      browserRestoreTitle:'تعذّرت استعادة القضية المحفوظة',browserRestoreBody:'لم يقبل الخادم السجل المحفوظ أو تعذّر الاتصال به. بقي السجل في هذا المتصفح دون تغيير. أعد المحاولة؛ لم نبدأ قضية جديدة.',
      browserPendingOther:'هذا الإجراء مرتبط بجلسة أخرى أو لا يمكن التأكد من جلسته. احتفظ بسجله؛ لن نرسله إلى الجلسة الحالية.',
      browserNotebookUnconfirmed:'تعذّر تأكيد حفظ نسخة الدفتر المعروضة في هذا المتصفح. يمكنك تنزيل الملاحظات الظاهرة قبل المغادرة. يظل النص الذي تكتبه في هذه الصفحة فقط.',
      browserNotebookScope:'ملاحظات خاصة بهذه القضية؛ تُحفظ مع تقدمك في هذا المتصفح ولا تصل إلى الشخصيات تلقائيًا. النص الذي لم تؤكده يبقى في هذه الصفحة فقط.',
      storagePaused:'توقفت تغييرات القضية بسبب تعذّر تأكيد الحفظ',storageUnconfirmed:'الحالة المعروضة للقراءة فقط. لم يؤكد الخادم حفظ آخر إجراء؛ احتفظ بمعرّف العملية وتحقق من الحالة بعد استعادة التخزين.',saveUnconfirmed:'الحفظ غير مؤكد؛ الحالة للقراءة فقط حتى يستعيد الخادم التخزين.',chooseRange:'اختر نطاقًا مكتسبًا لمراجعة ما أظهره',
      pendingTitle:'نتيجة الإجراء لم تُحسم بعد',pendingBody:'قد يكون الخادم نفّذ اختيارك. إعادة المحاولة التالية تستخدم العملية نفسها ولا تنشئ اختيارًا جديدًا.',retryOperation:'تابع العملية نفسها',pendingBusy:'جارٍ تنفيذ اختيارك…',
      pendingCorruptTitle:'تعذّرت قراءة سجل عملية سابقة',pendingCorruptBody:'أُبقي السجل المحلي الأصلي دون تغيير. يمكنك تنزيله للاحتفاظ به؛ لا يمكن إرسال إجراء جديد من هذه الصفحة قبل مراجعة هذه الحالة.',pendingDownload:'تنزيل سجل العملية المحلي',
      pendingNoStorage:'تعذّر حفظ مرجع العملية في هذا المتصفح. أبقِ الصفحة مفتوحة حتى تتضح النتيجة.',
      conflict:'تغيّرت حالة القضية. حدّثها ثم راجع اختيارك من جديد.',versionPaused:'هذه القضية متاحة للقراءة فقط بسبب اختلاف إصدار المحتوى',version:'إصدار جلسة القضية يختلف عن الإصدار المطلوب. نزّل سجلك المتاح قبل استئناف العمل على إصدار آخر.',
      rejected:'لم يقبل الخادم هذا الإجراء. راجع الحقول والاختيارات المتاحة.',session:'تعذّر الوصول إلى الجلسة. تحقّق من الاتصال قبل إعادة المحاولة.',blocked:'تعذّر التحقق من مصدر الطلب؛ لم يُؤكَّد تنفيذ الإجراء.',
      error:'تعذّر إكمال الطلب الآن.',emptyMaterials:'لم تصل إليك مواد بعد.',chooseMaterial:'اختر مادة',source:'المصدر',noSource:'لا يوجد مصدر معروض.',
      preview:'راجع قبل التأكيد',confirm:'تأكيد الاختيار',edit:'العودة للتعديل',choice:'الاختيار',fieldsScope:'هذه القيم ستُرسل إلى خادم القضية. راجع الجهة ونطاق المشاركة في المشهد؛ لا تُرفق ملاحظاتك الخاصة تلقائيًا.',
      sourceRefs:'المصادر المختارة',noSelection:'لم تختر شيئًا',select:'اختر',unsupported:'هذا الإجراء يحتاج نوع إدخال غير مدعوم في هذه النسخة.',
      noNotes:'لا توجد ملاحظات مؤكدة بعد.',noteUnavailable:'يظهر خيار إضافة ملاحظة عندما يتيحه المشهد.',noteAdded:'حُدّث دفتر الجلسة.',
      noActions:'لا توجد اختيارات إضافية في هذا المشهد.',updated:'حُدّثت حالة القضية.',languageChanged:'تغيّرت لغة العرض دون إرسال اختيار جديد.',
      recipient:'المستلم',shared:'مادة تمت مشاركتها داخل القصة',recorded:'ما سجلته',revision:'نسخة الجلسة',reportScope:'هذه صياغة اللاعب واختياراته المسجلة، وليست حقائق يثبتها النظام تلقائيًا.',
      receipt:'إيصال قصصي',relates:'مرتبط بإيصال سابق',reportLink:'مراجعة النسخة المرتبطة',exportFailed:'تعذّر تنزيل السجل. لم تتغير حالة القضية.',
      receiptPreview:'ما سيُسجَّل في الإيصال',capturedReport:'النسخة المسجلة لهذا الإيصال',attachments:'المواد المرفقة',materialRecipients:'مستلمو المواد',noAttachments:'لا توجد مواد مرفقة.',noMaterialRecipients:'لا يتضمن هذا الاختيار مشاركة مواد.',cancel:'إلغاء المراجعة',
      attachmentBundle:'اختر حزمة المرفقات',bundleHelp:'اختر إحدى الحزم المتاحة، ثم راجع النص والمرفقات والمستلمين قبل التأكيد.',requiredAttachments:'مرفقات مطلوبة في كل الحزم المتاحة',additionalAttachments:'مرفقات إضافية في اختيارك',noAdditionalAttachments:'لا توجد مرفقات إضافية في هذه الحزمة.',bundleChanged:'تغيّر اختيار المرفقات. راجع اختيارك من جديد قبل التأكيد.',
      attachmentChoices:'اختر المرفقات الإضافية',attachmentChoicesHelp:'المرفقات المطلوبة محددة أدناه. اختر الإضافات التي تريدها، ثم راجع النص والمستلمين قبل التأكيد.',fixedAttachments:'مرفقات ثابتة لهذا الاختيار',fixedAttachmentsHelp:'هذه المرفقات جزء من الاختيار المتاح. راجع النص والمستلمين قبل التأكيد.',requiredBadge:'مطلوب',optionalBadge:'اختياري',selectedBadge:'محدد',unselectedBadge:'غير محدد',togetherAttachments:'مواد تُرفق معًا',togetherHelp:'هذا اختيار واحد يشمل جميع المواد التالية.',attachmentCount:'المرفقات المحددة',requiredCount:'المطلوبة',optionalCount:'الإضافية',optionalAttachments:'المرفقات الإضافية المتاحة',
      exportScope:'الملف سجل للقراءة والاحتفاظ بنسخة، ولا يتيح استيراد الجلسة هنا.',
      noInput:'لا توجد قيم إضافية لهذا الاختيار.',yes:'نعم',no:'لا',
      sharedEntries:'مشاركات مسجلة',sceneIllustration:'تصوّر بصري للمشهد؛ المرجع في النص والمواد المعروضة.',materialIllustration:'تصوّر بصري؛ المرجع في النص والمواد المعروضة.',
      artFailed:'تعذر تحميل الصورة التوضيحية. يمكنك متابعة النص والاختيارات أو إعادة تحميل الصورة.',artRetry:'أعد تحميل الصورة',artLoading:'جارٍ تحميل الصورة…',artTimeout:'استغرق تحميل الصورة وقتًا أطول من المتوقع. يمكنك إعادة المحاولة أو متابعة القراءة.',
      names:{noah:'نوح',elena:'إيلينا',claire:'كلير',jonas:'يوناس',mateo:'ماتيو',matteo:'ماتيو',victor:'فيكتور',assessment_review:'الجهة التي أصدرت التقييم',incident_followup:'الجهة المتابعة لواقعة المكتبة'}
    },
    en: {
      findMaterial:'Search my earned materials',materialKind:'Material type',clearFilter:'Clear filters',allKinds:'All types',
      kindDocument:'Document',kindTestimony:'Testimony',kindRecording:'Recording',kindMap:'Map',kindNote:'Note',kindLetter:'Correspondence by title',
      noMatch:'No earned material matches your search.',matches:'Matching materials',linkMaterial:'Connect two materials and write your interpretation',
      skip:'Skip to the case',title:'The case',back:'Return to the case page',language:'Display language',workbench:'Investigation room — tools preview',
      actions:'What would you like to do?',review:'Review your choice',materials:'Materials you have received',comparison:'Compare materials',firstMaterial:'First material',secondMaterial:'Second material',
      compareSource:'Compare',compareFirst:'Use as first material',compareSecond:'Use as second material',replaceFirst:'Replace first material',replaceSecond:'Replace second material',viewFirst:'View as first material',viewSecond:'View as second material',comparisonReturn:'Return to reading',comparisonScope:'These selections are for reading only; they do not share materials with anyone.',comparisonPlaced:'Comparison view updated.',
      notebook:'Private notebook',notebookScope:'Notes are private to your case session on the server. They do not reach characters automatically. Unconfirmed text stays on this page only.',notesDownload:'Download my notes',notesDownloadScope:'The download includes confirmed notes only, not text you are still writing.',
      permissions:'Materials you shared',timeline:'Recording ranges you examined',reports:'Your report, recorded choices, and sources',receipts:'Receipts within the story',receiptScope:'A fictional receipt records delivery within the story. It does not mean delivery to a real organization or approval of a report’s accuracy.',
      refresh:'Refresh case state',export:'Download case record',loading:'Checking case availability',loadingBody:'This experience needs the case server.',
      unavailable:'The connected case is unavailable here',unavailableBody:'You can read the opening on the case page. This page cannot run the full case without its server and does not substitute a simulation.',retryConnection:'Check again',
      startTitle:'Begin a case session',startBody:'The server follows this session. Without an imported opening choice, you will choose your entry point in the scene.',start:'Start or resume my session',
      openingTitle:'Opening choice to import',openingScope:'This is a local opening choice, not proof of earlier delivery to the server. Your private notes are not included.',startWithOpening:'Start with this choice',startWithoutOpening:'Start without importing',openingInvalid:'The saved opening choice is not valid for this version and will not be imported. You can start without it.',openingChoice:'Selected response',openingRecipient:'Recipient selected in the opening',precise:'Precise clarification',wait:'Defer the response',refuse:'Decline to record for now',lie:'Deny the message',both:'Jonas and Claire',draft:'Draft only — no recipient',none:'No recipient',
      confirmed:'This step was saved on the experience server.',memory:'This session is held in server memory only; a restart may lose it. You can download a reading copy.',
      browserStartBody:'No saved progress for this case was found in this browser. The server has no active session to resume. You can start a new session or return to the case page.',browserStart:'Start a new session',
      browserSaved:'Progress is saved in this browser. Clearing browser data removes it; this is not cloud saving or an account shared between devices.',browserUnsaved:'The latest progress was not saved in this browser. Keep this page open and retain a reading copy.',
      browserSaveTitle:'Progress could not be saved in this browser',browserSaveBody:'The displayed state remains available for reading and downloading. Keep this page open, check available storage, or use a current browser before continuing.',browserSaveRetry:'Try saving this step',
      browserNewerTitle:'Another tab has newer progress',browserNewerBody:'A newer version was saved in this browser. Refresh the case before making another choice; the newer record will not be replaced.',
      browserConflictTitle:'The saved progress differs from this page',browserConflictBody:'The saved record does not match the state displayed here. Changes are paused to protect both records. You can download the displayed state; the saved record was not replaced.',
      browserCorruptTitle:'Saved progress could not be read',browserCorruptBody:'The saved record was left unchanged. Retry after checking the connection; this page will not start a new case over it.',
      browserRestoreTitle:'The saved case could not be restored',browserRestoreBody:'The server could not accept the saved record, or the connection failed. The record remains unchanged in this browser. Retry; a new case was not started.',
      browserPendingOther:'This operation belongs to another session, or its session cannot be confirmed. Keep its record; it will not be sent to the current session.',
      browserNotebookUnconfirmed:'This browser could not confirm saving the displayed notebook. You can download its entries before leaving. Text you are still typing stays on this page only.',
      browserNotebookScope:'Notes are private to this case and saved with progress in this browser. They do not reach characters automatically. Unconfirmed text stays on this page only.',
      storagePaused:'Case changes paused because saving could not be confirmed',storageUnconfirmed:'The displayed state is read-only. The server has not confirmed saving the last action; retain its operation reference and check again after storage is restored.',saveUnconfirmed:'Saving is unconfirmed; this state is read-only until server storage recovers.',chooseRange:'Choose an earned range to review what it showed',
      pendingTitle:'The action’s outcome is not confirmed',pendingBody:'The server may have carried out your choice. The next retry uses the same operation rather than creating a new choice.',retryOperation:'Check the same operation',pendingBusy:'Carrying out your choice…',
      pendingCorruptTitle:'A previous operation record could not be read',pendingCorruptBody:'The original local record was left unchanged. Download it to keep a copy; this page cannot submit a new action until this situation is reviewed.',pendingDownload:'Download local operation record',
      pendingNoStorage:'This browser could not retain the operation reference. Keep the page open until its outcome is known.',
      conflict:'The case state changed. Refresh it, then review your choice again.',versionPaused:'This case is read-only because its content version differs',version:'The case session uses a different content version. Download any available record before continuing with another version.',
      rejected:'The server did not accept this action. Review the fields and available choices.',session:'The session could not be reached. Check the connection before retrying.',blocked:'The request origin could not be verified; the action was not confirmed.',
      error:'The request could not finish right now.',emptyMaterials:'You have not received materials yet.',chooseMaterial:'Choose a material',source:'Source',noSource:'No source is shown.',
      preview:'Review before confirming',confirm:'Confirm choice',edit:'Back to editing',choice:'Choice',fieldsScope:'These values will be sent to the case server. Review the recipient and sharing scope in the scene; private notes are not attached automatically.',
      sourceRefs:'Selected sources',noSelection:'Nothing selected',select:'Choose',unsupported:'This action needs an input type that this version does not support.',
      noNotes:'No confirmed notes yet.',noteUnavailable:'An add-note action appears when the scene makes it available.',noteAdded:'The session notebook was updated.',
      noActions:'There are no further choices in this scene.',updated:'The case state was updated.',languageChanged:'The display language changed without submitting a new choice.',
      recipient:'Recipient',shared:'Material shared within the story',recorded:'What you recorded',revision:'Session revision',reportScope:'These are the player’s recorded words and choices, not facts automatically established by the system.',
      receipt:'Fictional receipt',relates:'Related to an earlier receipt',reportLink:'Review the related version',exportFailed:'The record could not be downloaded. The case state did not change.',
      receiptPreview:'What this receipt will record',capturedReport:'Recorded version for this receipt',attachments:'Attached materials',materialRecipients:'Material recipients',noAttachments:'No materials are attached.',noMaterialRecipients:'This choice includes no material sharing.',cancel:'Cancel review',
      attachmentBundle:'Choose an attachment bundle',bundleHelp:'Choose an available bundle, then review the text, attachments and recipients before confirming.',requiredAttachments:'Required in every available bundle',additionalAttachments:'Additional attachments in your selection',noAdditionalAttachments:'This bundle has no additional attachments.',bundleChanged:'The attachment selection changed. Review your choice again before confirming.',
      attachmentChoices:'Choose additional attachments',attachmentChoicesHelp:'Required attachments are marked below. Choose any additions, then review the text and recipients before confirming.',fixedAttachments:'Fixed attachments for this choice',fixedAttachmentsHelp:'These attachments belong to the available choice. Review the text and recipients before confirming.',requiredBadge:'Required',optionalBadge:'Optional',selectedBadge:'Selected',unselectedBadge:'Not selected',togetherAttachments:'Materials attached together',togetherHelp:'This single choice includes all the materials below.',attachmentCount:'Selected attachments',requiredCount:'Required',optionalCount:'Additional',optionalAttachments:'Available additional attachments',
      exportScope:'This file is a reading and backup copy. Importing a session is not supported here.',
      noInput:'This choice has no additional fields.',yes:'Yes',no:'No',
      sharedEntries:'recorded shares',sceneIllustration:'Scene illustration; refer to the text and available materials.',materialIllustration:'Illustration; refer to the text and available materials.',
      artFailed:'The illustration could not load. You can continue with the text and choices or retry the image.',artRetry:'Retry image',artLoading:'Loading image…',artTimeout:'The image is taking longer than expected. You can retry or continue reading.',
      names:{noah:'Noah',elena:'Elena',claire:'Claire',jonas:'Jonas',mateo:'Mateo',matteo:'Mateo',victor:'Victor',assessment_review:'The organization that issued the assessment',incident_followup:'The organization following up the library incident'}
    }
  };
  let lang = new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : 'ar';
  let config = null, state = null, epoch = 0, busy = false, pending = null, corruptPending = null, review = null, openingImport = null, openingInvalid = false, pendingIssue = null;
  let banner = null;
  let checkpointIssue = null, checkpointSaved = false, checkpointCandidate = null, pendingAcknowledgement = null;
  const browserMode = () => config?.persistence === 'browser-checkpoint';
  const checkpointKey = () => CHECKPOINT_PREFIX + encodeURIComponent(config.caseId);
  const checkpointLock = () => 'raven-case-save:' + config.caseId;
  const drafts = new Map();
  const artworkRecords = new Map();
  let usedArtwork = new Set(), artworkSequence = 0;
  const bundleSelections = new Map();
  const openMaterials = new Set();
  const materialIndex = new Map();
  const kindLabels = {document:'kindDocument',testimony:'kindTestimony',recording:'kindRecording',map:'kindMap',note:'kindNote',letter:'kindLetter'};
  const letterWords = new Set(['رسالة','الرسالة','رسائل','الرسائل','مراسلة','المراسلة','مراسلات','المراسلات','برقية','البرقية','letter','letters','message','messages','correspondence','telegram','email','postcard'].map(searchText));
  const readingPlaceKey = investigationLab ? 'raven_lab_last_read_v1' : 'raven_case_last_read_v1';
  let lastReadMaterial = null;
  const comparisonOrigins = new Map();
  let lastComparisonSlot = null, comparisonControlSequence = 0;
  const openShares = new Set(),captureAnchors = new Map();
  let newlyEarned = new Set();
  const materialById = id => state?.materials.find(material => material.id === id);
  const tr = key => TEXT[lang][key] || key;
  const localized = value => typeof value === 'string' ? value : value && typeof value === 'object' ? (value[lang] || value.ar || value.en || '') : '';
  const timePattern = /\b\d{1,2}:\d{2}(?:\s*[–—-]\s*\d{1,2}:\d{2})?\b/g;
  const optionLabel = text => String(text).replace(timePattern,range => '\u2066' + range + '\u2069');
  function displayText(node, value) {
    const text = String(value);let start = 0;node.replaceChildren();
    for (const match of text.matchAll(timePattern)) {
      node.append(document.createTextNode(text.slice(start,match.index)));
      const range = document.createElement('bdi');range.dir = 'ltr';range.textContent = match[0];node.append(range);start = match.index + match[0].length;
    }
    node.append(document.createTextNode(text.slice(start)));
  }
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) displayText(node,text);
    if (className) node.className = className;
    return node;
  };
  const button = (id, text, handler, primary = false) => {
    const node = element('button', text, primary ? 'primary' : '');
    node.type = 'button';if (id) node.id = id;node.addEventListener('click', handler);return node;
  };
  const domId = (prefix, value) => prefix + '-' + encodeURIComponent(String(value));
  const announce = text => { $('announcement').textContent = text; };
  const focus = id => {
    const node = $(id);if (!node) return;
    // A notebook or comparison link must also work when its source is filtered out.
    if (node.closest('details.material[hidden]')) clearMaterialFilters();
    if (node instanceof HTMLDetailsElement) node.open = true;
    for (let parent = node.parentElement; parent; parent = parent.parentElement) if (parent instanceof HTMLDetailsElement) parent.open = true;
    node.focus({preventScroll:true});
    const rect = node.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) node.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  const safeImage = value => {
    if (typeof value !== 'string' || !/^\/raven\/deleted-name\/assets\/(?:scenes|characters)\/[a-zA-Z0-9_-]+\.(?:webp|png|jpg)$/.test(value)) return null;
    return value;
  };
  function artwork(item, isScene = false) {
    const src = safeImage(item?.image);if (!src) return null;
    const row = Number.isInteger(item.imageRow) && item.imageRow >= 0 && item.imageRow <= 2 ? item.imageRow : null;
    const key = JSON.stringify([state.caseId,state.contentVersion,state.checkpointInfo?.sessionTag || null,isScene,item.id,src,row]);
    usedArtwork.add(key);
    let record = artworkRecords.get(key);
    if (record) {record.title = localized(item.title);record.update();return record.figure;}
    const figure = element('figure', undefined, 'case-art'),frame = element('div',undefined,'case-art-image');
    const image = element('img');image.alt = '';image.loading = 'lazy';image.decoding = 'async';
    if (row !== null) {
      frame.classList.add('case-art-atlas');frame.style.setProperty('--image-top', String(row * -100) + '%');
    }
    const caption = element('figcaption',undefined,'muted');caption.tabIndex = -1;
    const status = element('p',undefined,'case-art-status');status.id = 'case-art-status-' + (++artworkSequence);
    caption.id = 'case-art-caption-' + artworkSequence;
    status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
    const retry = button('case-art-retry-' + artworkSequence,'',() => {
      if (record.disposed || !figure.isConnected || !['failed','timeout'].includes(record.phase)) return;
      clearTimeout(record.timer);
      const attempt = ++record.attempt;
      record.phase = 'retrying';record.update();
      record.timer = setTimeout(() => {
        if (record.disposed || record.attempt !== attempt || record.phase !== 'retrying') return;
        record.phase = 'timeout';record.update();
      },20000);
      // Validate only the original local path. Retry parameters never come from
      // story data, and an explicit retry must not wait for lazy-load visibility.
      image.loading = 'eager';image.src = src + '?raven-art-retry=' + attempt;
    });
    retry.className = 'case-art-retry';retry.setAttribute('aria-describedby',status.id);
    record = {
      figure, title:localized(item.title), phase:'pending', attempt:0, timer:null, disposed:false,
      update() {
        const unavailable = ['failed','retrying','timeout'].includes(record.phase);
        frame.hidden = unavailable;
        caption.textContent = tr(isScene ? 'sceneIllustration' : 'materialIllustration');
        const message = record.phase === 'retrying' ? 'artLoading' : record.phase === 'timeout' ? 'artTimeout' : 'artFailed';
        status.hidden = !unavailable;status.textContent = unavailable ? tr(message) : '';
        retry.hidden = !unavailable;retry.textContent = tr(record.phase === 'retrying' ? 'artLoading' : 'artRetry');
        retry.setAttribute('aria-label',tr('artRetry') + ': ' + record.title);
        retry.setAttribute('aria-disabled',String(record.phase === 'retrying'));
      },
      dispose() {
        record.disposed = true;clearTimeout(record.timer);
        image.removeEventListener('error',failed);image.removeEventListener('load',loaded);
        image.removeAttribute('src');
      }
    };
    const failed = () => {
      if (record.disposed) return;
      clearTimeout(record.timer);record.phase = 'failed';record.update();
    };
    const loaded = () => {
      if (record.disposed || !image.naturalWidth) return;
      clearTimeout(record.timer);
      const restoreFocus = document.activeElement === retry;
      record.phase = 'loaded';record.update();
      if (restoreFocus && figure.isConnected && caption.getClientRects().length) caption.focus({preventScroll:true});
    };
    image.addEventListener('error',failed);image.addEventListener('load',loaded);
    frame.append(image);figure.append(frame,caption,status,retry);
    artworkRecords.set(key,record);record.update();image.src = src;
    return figure;
  }
  function pruneArtwork() {
    // Retain only artwork in the current earned projection. This in-page cache
    // prevents language/status renders from silently retrying failed images.
    for (const [key,record] of artworkRecords) if (!usedArtwork.has(key)) {record.dispose();artworkRecords.delete(key);}
  }
  function pair(list, label, value) {
    const group = element('div');group.append(element('dt',label));
    const description = element('dd');if (value instanceof Node) description.append(value);else description.textContent = value;
    group.append(description);list.append(group);
  }
  function sourceLink(id, title) {
    const material = materialById(id);if (!material) return element('span',String(id));
    const link = element('a',localized(title || material.title));link.href = '#' + domId('material',id);
    link.addEventListener('click',event => {event.preventDefault();rememberMaterial(id);focus(domId('material',id));});
    const reference = element('div',undefined,'source-reference');reference.append(link,comparisonTools(id));return reference;
  }
  function comparisonTools(id) {
    const tools = element('details',undefined,'comparison-source-tools');
    const summary = element('summary',tr('compareSource'));summary.setAttribute('aria-label',tr('compareSource') + ': ' + localized(materialById(id)?.title));
    const choices = element('div',undefined,'buttons');
    for (const slot of ['a','b']) {
      const control = button('comparison-source-' + (++comparisonControlSequence),'',() => pinComparison(id,slot,control));
      control.dataset.compareMaterial = id;control.dataset.compareSlot = slot;
      labelComparisonControl(control);
      choices.append(control);
    }
    tools.append(summary,choices);return tools;
  }
  function comparisonPeers(container, id, slot) {
    return [...container.querySelectorAll('[data-compare-material][data-compare-slot]')].filter(node => node.dataset.compareMaterial === id && node.dataset.compareSlot === slot);
  }
  function pinComparison(id, slot, origin) {
    if (!materialById(id) || !['a','b'].includes(slot)) return;
    const container = origin.parentElement.closest('[id]');
    comparisonOrigins.set(slot,{node:origin,materialId:id,slot,containerId:container?.id,
      occurrence:container ? comparisonPeers(container,id,slot).indexOf(origin) : 0,offset:origin.getBoundingClientRect().top});
    lastComparisonSlot = slot;
    $('compare-' + slot).value = id;
    $('comparison').open = true;renderComparison();focus('compare-' + slot);announce(tr('comparisonPlaced'));
  }
  function returnToComparisonSource(slot = lastComparisonSlot) {
    const origin = comparisonOrigins.get(slot);
    if (!origin || !materialById(origin.materialId)) return;
    const {node,materialId,containerId,occurrence,offset} = origin;
    const container = $(containerId);
    const target = node.isConnected ? node : container && comparisonPeers(container,materialId,slot)[occurrence];
    // A language or state render can replace nodes. Resolve the same source
    // context again; otherwise return to the currently earned material itself.
    if (target) {
      focus(target.id);
      window.scrollBy({top:target.getBoundingClientRect().top - offset,behavior:'instant'});
    } else focus(domId('material',materialId));
  }
  function labelComparisonControl(control) {
    const first = control.dataset.compareSlot === 'a',selected = materialById($('compare-' + control.dataset.compareSlot).value);
    const key = selected?.id === control.dataset.compareMaterial ? (first ? 'viewFirst' : 'viewSecond') : selected ? (first ? 'replaceFirst' : 'replaceSecond') : (first ? 'compareFirst' : 'compareSecond');
    control.textContent = tr(key) + (selected && selected.id !== control.dataset.compareMaterial ? ': ' + localized(selected.title) : '');
  }
  function updateComparisonTools() {
    for (const control of document.querySelectorAll('[data-compare-material][data-compare-slot]')) labelComparisonControl(control);
    for (const [slot,origin] of comparisonOrigins) if (!materialById(origin.materialId) || $('compare-' + slot).value !== origin.materialId) comparisonOrigins.delete(slot);
    if (!comparisonOrigins.has(lastComparisonSlot)) lastComparisonSlot = [...comparisonOrigins.keys()].at(-1) || null;
    if ($('comparison-return')) $('comparison-return').hidden = !lastComparisonSlot;
  }
  function download(value, name) {
    const blob = new Blob([typeof value === 'string' ? value : JSON.stringify(value,null,2) + '\n'],{type:'application/json'});
    const url = URL.createObjectURL(blob),link = element('a');link.href = url;link.download = name;link.click();setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  function readPending() {
    let raw;
    try {raw = sessionStorage.getItem(PENDING_KEY);} catch {return;}
    if (!raw) return;
    try {
      const value = JSON.parse(raw);
      if (!value || Object.keys(value).some(key => !['id','revision','contentVersion','actionId','values','sessionTag'].includes(key)) || typeof value.id !== 'string' || !Number.isInteger(value.revision) || value.revision < 0 || typeof value.contentVersion !== 'string' || typeof value.actionId !== 'string' || !value.values || typeof value.values !== 'object' || Array.isArray(value.values) || (value.sessionTag !== undefined && (typeof value.sessionTag !== 'string' || !value.sessionTag))) throw new Error('Invalid operation record');
      pending = value;
    } catch {corruptPending = raw;}
  }
  function readOpening() {
    if (new URL(location.href).searchParams.get('opening') === 'none') return;
    let raw;try {raw = sessionStorage.getItem(OPENING_KEY);} catch {return;}
    if (!raw) return;
    try {
      const value = JSON.parse(raw);
      const choices = ['precise','wait','refuse','lie'];
      if (!value || Array.isArray(value) || Object.keys(value).some(key => !['version','choice','recipient'].includes(key)) || value.version !== 'paper-opening-2026-11-05-r2' || !choices.includes(value.choice)) throw new Error('Invalid opening choice');
      const written = ['precise','lie'].includes(value.choice);
      if (written ? !['jonas','both','draft'].includes(value.recipient) : value.recipient !== null) throw new Error('Invalid recipient');
      openingImport = {version:value.version,choice:value.choice,recipient:value.recipient};
    } catch {openingInvalid = true;}
  }
  function keepPending(value) {
    pending = value;
    try {sessionStorage.setItem(PENDING_KEY,JSON.stringify(value));return true;} catch {return false;}
  }
  function clearPending() {
    pending = null;pendingIssue = null;pendingAcknowledgement = null;
    try {sessionStorage.removeItem(PENDING_KEY);} catch { /* No other browser data is touched. */ }
  }
  class CheckpointError extends Error {
    constructor(kind) {super(kind);this.kind = kind;}
  }
  function envelope(value) {
    const info = value?.checkpointInfo;
    if (!value || value.format !== CHECKPOINT_FORMAT || typeof value.checkpoint !== 'string' || !/^raven1\.[A-Za-z0-9_-]{39,}$/.test(value.checkpoint) || value.checkpoint.length > CHECKPOINT_LIMIT || !info || typeof info.sessionTag !== 'string' || !info.sessionTag || typeof info.historyTag !== 'string' || !/^[a-f0-9]{64}$/.test(info.historyTag) || info.caseId !== config.caseId || typeof info.contentVersion !== 'string' || !info.contentVersion || !Number.isSafeInteger(info.revision) || info.revision < 0) throw new CheckpointError('corrupt');
    return {format:CHECKPOINT_FORMAT,checkpoint:value.checkpoint,checkpointInfo:{sessionTag:info.sessionTag,historyTag:info.historyTag,caseId:info.caseId,contentVersion:info.contentVersion,revision:info.revision}};
  }
  function savedCheckpoint() {
    let raw;
    try {raw = localStorage.getItem(checkpointKey());} catch {throw new CheckpointError('save');}
    if (raw === null) return null;
    try {return envelope(JSON.parse(raw));} catch (error) {throw error instanceof CheckpointError ? error : new CheckpointError('corrupt');}
  }
  async function checkpointGuard(callback) {
    // Web Locks serializes the read/compare/write across tabs on this origin.
    // Without it, remain read-only rather than risk replacing newer progress.
    let acquired = false;
    try {
      if (!navigator.locks?.request) throw new CheckpointError('save');
      return await navigator.locks.request(checkpointLock(),{mode:'exclusive'},() => {acquired = true;return callback();});
    } catch (error) {if (!acquired) throw new CheckpointError('save');throw error;}
  }
  function compareCheckpoint(saved, next) {
    if (!saved) return;
    if (saved.checkpointInfo.sessionTag !== next.checkpointInfo.sessionTag || saved.checkpointInfo.contentVersion !== next.checkpointInfo.contentVersion) throw new CheckpointError('conflict');
    if (saved.checkpointInfo.revision > next.checkpointInfo.revision) throw new CheckpointError('newer');
    if (saved.checkpointInfo.revision === next.checkpointInfo.revision && saved.checkpointInfo.historyTag !== next.checkpointInfo.historyTag) throw new CheckpointError('conflict');
  }
  async function storeCheckpoint(value, lockHeld = false) {
    let next;
    try {next = envelope({format:CHECKPOINT_FORMAT,checkpoint:value.checkpoint,checkpointInfo:value.checkpointInfo});}
    catch {throw new CheckpointError('save');}
    if (next.checkpointInfo.caseId !== value.caseId || next.checkpointInfo.contentVersion !== value.contentVersion || next.checkpointInfo.revision !== value.revision) throw new CheckpointError('save');
    const write = () => {
      compareCheckpoint(savedCheckpoint(),next);
      const raw = JSON.stringify(next);
      try {localStorage.setItem(checkpointKey(),raw);if (localStorage.getItem(checkpointKey()) !== raw) throw new Error('Save not retained');}
      catch {throw new CheckpointError('save');}
    };
    return lockHeld ? write() : checkpointGuard(write);
  }
  function checkpointFailure(error) {
    checkpointSaved = false;checkpointIssue = error instanceof CheckpointError ? error.kind : 'save';
  }
  function browserLocked() {return browserMode() && (!checkpointSaved || Boolean(checkpointIssue));}
  function pendingMatches() {
    return !browserMode() || Boolean(pending?.sessionTag && state?.checkpointInfo?.sessionTag === pending.sessionTag && state.contentVersion === pending.contentVersion);
  }
  async function currentState() {
    // Called within the case lock in browser mode, including the HTTP read and
    // any restore. A tab cannot fork the saved history during server recovery.
    const saved = browserMode() ? savedCheckpoint() : null;
    let current;
    try {current = await request('state');}
    catch (error) {if (!browserMode() || error.status !== 401) throw error;}
    if (!browserMode()) return current;
    let recovery = saved;
    if (checkpointCandidate) {
      let candidate;
      try {candidate = envelope({format:CHECKPOINT_FORMAT,...checkpointCandidate});} catch { /* Keep an invalid response readable, but never restore it. */ }
      if (candidate) {
        if (saved && (saved.checkpointInfo.sessionTag !== candidate.checkpointInfo.sessionTag || saved.checkpointInfo.contentVersion !== candidate.checkpointInfo.contentVersion)) throw new CheckpointError('conflict');
        if (saved && saved.checkpointInfo.revision === candidate.checkpointInfo.revision && saved.checkpointInfo.historyTag !== candidate.checkpointInfo.historyTag) throw new CheckpointError('conflict');
        const unsavedAcknowledgement = pendingAcknowledgement && !pendingAcknowledgement.persisted && pendingAcknowledgement.revision === candidate.checkpointInfo.revision && pendingAcknowledgement.historyTag === candidate.checkpointInfo.historyTag;
        if (unsavedAcknowledgement) {
          compareCheckpoint(saved,candidate);
          if (current?.checkpointInfo && current.revision >= candidate.checkpointInfo.revision && current.checkpointInfo.historyTag !== candidate.checkpointInfo.historyTag) throw new CheckpointError('conflict');
        }
        if (current?.checkpointInfo && current.revision === candidate.checkpointInfo.revision && current.checkpointInfo.historyTag !== candidate.checkpointInfo.historyTag) throw new CheckpointError('conflict');
        if (!saved || candidate.checkpointInfo.revision > saved.checkpointInfo.revision) recovery = candidate;
      }
    }
    // A quota-failed acknowledged step may exist only in this page. Restore
    // that newer checkpoint instead of replacing it with an older saved step.
    if (current && (!recovery || current.revision >= recovery.checkpointInfo.revision)) return current;
    if (!recovery) {if (pending || state) throw new CheckpointError('restore');throw new ApiError(401,'no_session');}
    if (pending && (!pending.sessionTag || pending.sessionTag !== recovery.checkpointInfo.sessionTag)) throw new CheckpointError('conflict');
    try {return await request('restore','POST',{checkpoint:recovery.checkpoint});}
    catch {throw new CheckpointError('restore');}
  }
  function clearAcknowledgedPending(value) {
    if (pendingAcknowledgement?.revision === value.revision && pendingAcknowledgement.historyTag === value.checkpointInfo?.historyTag) pendingAcknowledgement.persisted = true;
    if (pending && pendingAcknowledgement?.id === pending.id && pendingAcknowledgement.checkpoint === value.checkpoint && pendingAcknowledgement.revision === value.revision) clearPending();
  }
  function canRetryCheckpoint() {
    return checkpointCandidate && state && checkpointCandidate.caseId === state.caseId && checkpointCandidate.contentVersion === state.contentVersion && checkpointCandidate.revision === state.revision && checkpointCandidate.checkpointInfo?.sessionTag === state.checkpointInfo?.sessionTag && checkpointCandidate.checkpointInfo?.historyTag === state.checkpointInfo?.historyTag;
  }
  async function retryCheckpoint() {
    if (busy) return;
    // A malformed newer response may leave an older valid candidate in memory.
    // Saving that record cannot confirm that the displayed reading is saved.
    if (!canRetryCheckpoint() || checkpointIssue !== 'save') return refresh();
    const token = ++epoch;setBusy(true);
    try {
      await storeCheckpoint(checkpointCandidate);
      if (token !== epoch) return;
      checkpointSaved = true;checkpointIssue = null;
      clearAcknowledgedPending(checkpointCandidate);
      render();announce(tr('browserSaved'));
    } catch (error) {if (token === epoch) {checkpointFailure(error);render();}}
    finally {if (token === epoch) setBusy(false);}
  }
  function readingCopy(value) {
    // Reading downloads contain visible, earned content only. Never serialize
    // the response wholesale: a checkpoint is an opaque bearer credential.
    const keys = ['caseId','contentVersion','revision','scene','materials','notes','shares','captures','receipts','opening'];
    const record = {schemaVersion:1,scope:'case-reading-copy'};
    for (const key of keys) if (value[key] !== undefined) record[key] = value[key];
    return record;
  }
  function pendingBanner() {
    if (corruptPending !== null) return {title:'pendingCorruptTitle',message:'pendingCorruptBody',kind:'corrupt'};
    if (browserMode() && checkpointIssue) return {title:({save:'browserSaveTitle',newer:'browserNewerTitle',conflict:'browserConflictTitle',corrupt:'browserCorruptTitle',restore:'browserRestoreTitle'})[checkpointIssue],message:({save:'browserSaveBody',newer:'browserNewerBody',conflict:'browserConflictBody',corrupt:'browserCorruptBody',restore:'browserRestoreBody'})[checkpointIssue],kind:'checkpoint'};
    if (state?.storageUnavailable || state?.saveStatus === 'unconfirmed') return {title:'storagePaused',message:'storageUnconfirmed',kind:'storage'};
    if (state?.contentVersionMismatch) return {title:'versionPaused',message:'version',kind:'version'};
    if (state?.readOnly) return {title:'storagePaused',message:'storageUnconfirmed',kind:'storage'};
    if (pending) return {title:busy ? 'pendingBusy' : 'pendingTitle',message:pendingIssue || 'pendingBody',kind:'pending'};
    return banner;
  }
  function renderBanner() {
    const display = pendingBanner();$('connection').hidden = !display;
    if (!display) {$('connection-actions').replaceChildren();return;}
    $('connection-title').textContent = tr(display.title);$('connection-message').textContent = tr(display.message);
    const actions = $('connection-actions');actions.replaceChildren();
    if (display.kind === 'pending' && (!browserMode() || pendingMatches())) actions.append(button('operation-retry',tr('retryOperation'),retryPending));
    if (display.kind === 'pending' && browserMode() && !pendingMatches()) {$('connection-message').textContent = tr('browserPendingOther');actions.append(button('pending-download',tr('pendingDownload'),() => download(pending,'raven-pending-operation.json')));}
    if (display.kind === 'checkpoint') {
      actions.append(button('checkpoint-retry',tr(checkpointIssue === 'save' && canRetryCheckpoint() ? 'browserSaveRetry' : 'retryConnection'),retryCheckpoint));
      if (state) actions.append(button('checkpoint-export',tr('export'),() => download(readingCopy(state),'raven-case-record.json')));
      if (pending) actions.append(button('pending-download',tr('pendingDownload'),() => download(pending,'raven-pending-operation.json')));
    }
    if (display.kind === 'corrupt') actions.append(button('pending-download',tr('pendingDownload'),() => download(corruptPending,'raven-pending-operation.json')));
    if (['storage','version'].includes(display.kind)) {
      actions.append(button(display.kind + '-refresh',tr('refresh'),refresh));
      if (pending) actions.append(button('pending-download',tr('pendingDownload'),() => download(pending,'raven-pending-operation.json')));
    }
    if (display.kind === 'start') {
      if (openingImport) {
        const summary = element('section',undefined,'opening-summary');summary.id = 'opening-summary';
        summary.append(element('h3',tr('openingTitle')),element('p',tr('openingScope'),'muted'));
        const list = element('dl');pair(list,tr('openingChoice'),tr(openingImport.choice));pair(list,tr('openingRecipient'),openingImport.recipient === 'jonas' ? TEXT[lang].names.jonas : tr(openingImport.recipient || 'none'));summary.append(list);actions.append(summary);
        actions.append(button('case-start',tr('startWithOpening'),() => startSession(true),true),button('case-start-without-opening',tr('startWithoutOpening'),() => startSession(false)));
      } else {
        if (openingInvalid) {const note = element('p',tr('openingInvalid'),'muted');note.id = 'opening-warning';actions.append(note);}
        actions.append(button('case-start',tr(browserMode() ? 'browserStart' : 'start'),() => startSession(false),true));
      }
    }
    if (['unavailable','error'].includes(display.kind)) actions.append(button('connection-retry',tr('retryConnection'),connect));
    for (const node of actions.querySelectorAll('button')) node.disabled = busy;
  }
  function setBusy(value) {
    busy = value;document.body.setAttribute('aria-busy',String(value));
    if (state && browserMode()) $('save-status').textContent = tr(checkpointSaved && !checkpointIssue ? 'browserSaved' : 'browserUnsaved');
    const locked = busy || browserLocked() || Boolean(pending) || corruptPending !== null || Boolean(state?.readOnly || state?.storageUnavailable || state?.saveStatus === 'unconfirmed');
    for (const control of document.querySelectorAll('#actions input,#actions textarea,#actions select,#actions button,#notebook-actions input,#notebook-actions textarea,#notebook-actions select,#notebook-actions button,#review-actions button')) {
      // Comparing already-earned sources is reading, even when case writes are paused.
      if (!control.hasAttribute('data-compare-material')) control.disabled = locked || control.hasAttribute('data-attachment-required');
    }
    $('state-refresh').disabled = busy;$('case-export').disabled = busy;renderBanner();
    publishReviewView();
  }
  class ApiError extends Error {
    constructor(status,code) {super(code);this.status = status;this.code = code;}
  }
  async function request(path, method = 'GET', data) {
    const controller = new AbortController(),timer = setTimeout(() => controller.abort(),18000);
    try {
      const response = await fetch(API + path,{method,credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json',...(data ? {'Content-Type':'application/json'} : {})},body:data ? JSON.stringify(data) : undefined,signal:controller.signal});
      if (!(response.headers.get('content-type') || '').includes('application/json')) throw new ApiError(response.status || 503,'case_unavailable');
      const value = await response.json();
      if (!response.ok) throw new ApiError(response.status,value?.error || 'unavailable');
      return value;
    } finally {clearTimeout(timer);}
  }
  function validProjection(value) {
    return value && typeof value.caseId === 'string' && typeof value.contentVersion === 'string' && Number.isInteger(value.revision) && value.scene && typeof value.scene.id === 'string' && Array.isArray(value.materials) && Array.isArray(value.actions);
  }
  async function receive(value, moveFocus = false, token = epoch, lockHeld = false) {
    if (!validProjection(value)) throw new ApiError(503,'case_unavailable');
    // Never discard a newer in-memory reading after a failed browser save.
    if (browserMode() && state && value.checkpointInfo?.sessionTag === state.checkpointInfo?.sessionTag) {
      if (value.revision < state.revision) throw new CheckpointError('restore');
      if (value.revision === state.revision && value.checkpointInfo?.historyTag !== state.checkpointInfo?.historyTag) throw new CheckpointError('conflict');
    }
    let saveError = null;
    if (browserMode()) {try {await storeCheckpoint(value,lockHeld);} catch (error) {saveError = error;}}
    if (token !== epoch) return false;
    if (browserMode()) {
      try {envelope({format:CHECKPOINT_FORMAT,...value});checkpointCandidate = value;} catch { /* Preserve a prior recoverable checkpoint if this response is malformed. */ }
      checkpointSaved = !saveError;checkpointIssue = null;
      if (saveError) checkpointFailure(saveError);
      if (checkpointSaved) clearAcknowledgedPending(value);
    }
    if (!state || state.caseId !== value.caseId || state.contentVersion !== value.contentVersion || readingSessionTag(state) !== readingSessionTag(value)) {
      if ($('material-filters')) {$('material-search').value = '';$('material-type').value = '';}
      comparisonOrigins.clear();lastComparisonSlot = null;
      restoreReadingPlace(value);
    }
    newlyEarned = new Set(state ? value.materials.filter(material => !state.materials.some(previous => previous.id === material.id)).map(material => material.id) : []);
    state = {...value,notes:Array.isArray(value.notes) ? value.notes : [],shares:Array.isArray(value.shares) ? value.shares : [],receipts:Array.isArray(value.receipts) ? value.receipts : [],captures:value.captures && typeof value.captures === 'object' ? value.captures : {}};
    review = null;bundleSelections.clear();banner = null;render();
    if (moveFocus) focus('scene-title');announce(tr('updated'));return true;
  }
  async function connect() {
    const token = ++epoch;banner = {title:'loading',message:'loadingBody',kind:'loading'};setBusy(true);
    try {
      const result = await request('config');if (token !== epoch) return;
      if (!result?.enabled || typeof result.contentVersion !== 'string' || (result.persistence === 'browser-checkpoint' && typeof result.caseId !== 'string')) throw new ApiError(503,'case_unavailable');
      config = result;
      try {
        const load = async lockHeld => {const current = await currentState();if (token === epoch) await receive(current,false,token,lockHeld);};
        if (browserMode()) await checkpointGuard(() => load(true));else await load(false);
      }
      catch (error) {
        if (token !== epoch) return;
        if (error.status === 401 && !pending && !corruptPending) {
          if (browserMode()) await checkpointGuard(() => {if (savedCheckpoint()) throw new CheckpointError('restore');});
          checkpointIssue = null;state = null;banner = {title:'startTitle',message:browserMode() ? 'browserStartBody' : 'startBody',kind:'start'};$('case-app').hidden = true;
        } else throw error;
      }
    } catch (error) {
      if (token === epoch) {
        if (browserMode() && error instanceof CheckpointError) {
          // A storage/lock failure still permits reading the live server view.
          // This fallback never starts/restores a session or sends an action.
          if (!state) {try {const reading = await request('state');if (token === epoch) await receive(reading,false,token);} catch { /* The saved record remains untouched. */ }}
          if (token === epoch) checkpointFailure(error);
        } else banner = {title:'unavailable',message:'unavailableBody',kind:'unavailable'};
      }
    } finally {if (token === epoch) setBusy(false);}
  }
  async function startSession(importOpening = false) {
    if (!config || busy || pending || corruptPending !== null || checkpointIssue) return;
    const token = ++epoch;setBusy(true);
    try {
      const start = async lockHeld => {
        const saved = browserMode() ? savedCheckpoint() : null;
        let result;
        if (saved) {try {result = await request('restore','POST',{checkpoint:saved.checkpoint});} catch {throw new CheckpointError('restore');}}
        else result = await request('start','POST',{contentVersion:config.contentVersion,...(importOpening && openingImport ? {opening:openingImport} : {})});
        if (token === epoch) await receive(result,true,token,lockHeld);
      };
      // Starting and storing share a lock so two empty tabs cannot start two
      // independent sessions before either has written its first checkpoint.
      if (browserMode()) await checkpointGuard(() => start(true));else await start(false);
    } catch (error) {if (token === epoch) {if (error instanceof CheckpointError) checkpointFailure(error);else banner = {title:'error',message:'session',kind:'error'};}}
    finally {if (token === epoch) setBusy(false);}
  }
  function errorMessage(error) {
    return ({revision_conflict:'conflict',content_version_mismatch:'version',request_id_conflict:'conflict',invalid_request:'rejected',session_unavailable:'session',cross_site:'blocked'})[error.code] || 'error';
  }
  async function sendPending() {
    if (!pending || busy || corruptPending !== null || browserLocked() || state?.readOnly || state?.storageUnavailable || state?.saveStatus === 'unconfirmed') return;
    if (!pendingMatches()) {pendingIssue = 'browserPendingOther';renderBanner();return;}
    const operation = pending,token = ++epoch;setBusy(true);
    try {
      const send = async lockHeld => {
        if (browserMode()) {
          compareCheckpoint(savedCheckpoint(),envelope({format:CHECKPOINT_FORMAT,...state}));
          if (!keepPending(operation)) throw new CheckpointError('save');
        }
        const {sessionTag,...body} = operation;
        const result = await request('actions','POST',body);
        if (token !== epoch) return;
        if (!validProjection(result)) throw new ApiError(503,'case_unavailable');
        if (browserMode()) pendingAcknowledgement = {id:operation.id,revision:result.revision,checkpoint:result.checkpoint,historyTag:result.checkpointInfo?.historyTag,persisted:false};else clearPending();
        drafts.delete(operation.actionId);await receive(result,operation.actionId !== 'case.note',token,lockHeld);
        if (token === epoch && operation.actionId === 'case.note') {
          const unconfirmed = browserLocked() || state.storageUnavailable || state.saveStatus === 'unconfirmed';
          focus(unconfirmed ? 'connection-title' : domId('action','case.note'));
          announce(unconfirmed ? $('save-status').textContent : tr('noteAdded'));
        }
      };
      // Keep the lock through the HTTP action and checkpoint write. Locking
      // only setItem permits delayed responses to overwrite a post-restart fork.
      if (browserMode()) await checkpointGuard(() => send(true));else await send(false);
    } catch (error) {
      if (token !== epoch) return;
      // Unknown outcomes retain the original operation. Restoring a cookie is
      // automatic; retrying that operation always requires the player's click.
      if (error instanceof CheckpointError) checkpointFailure(error);
      else if (browserMode() && error.status === 401) {
        try {await checkpointGuard(async () => {const restored = await currentState();if (token === epoch) await receive(restored,false,token,true);});}
        catch (restoreError) {if (token === epoch) checkpointFailure(restoreError instanceof CheckpointError ? restoreError : new CheckpointError('restore'));}
      } else if (error instanceof ApiError && ([400,403].includes(error.status) || error.code === 'revision_conflict')) {
        clearPending();banner = {title:'error',message:errorMessage(error),kind:'error'};
      } else if (error instanceof ApiError && [401,409].includes(error.status)) pendingIssue = errorMessage(error);
      if (token === epoch) announce(pending ? tr('pendingBody') : tr(banner?.message || 'error'));
    } finally {if (token === epoch) setBusy(false);}
  }
  function retryPending() {return sendPending();}
  function submitAction(action, values) {
    if (!state || busy || pending || corruptPending !== null || browserLocked() || state.readOnly || state.storageUnavailable || state.saveStatus === 'unconfirmed') return;
    const operation = {id:crypto.randomUUID(),revision:state.revision,contentVersion:state.contentVersion,actionId:action.id,values,...(browserMode() ? {sessionTag:state.checkpointInfo.sessionTag} : {})};
    const saved = keepPending(operation);if (!saved) announce(tr('pendingNoStorage'));
    review = null;$('review-panel').hidden = true;
    if (browserMode() && !saved) {checkpointFailure(new CheckpointError('save'));render();return;}
    void sendPending();
  }
  function valuesFrom(form, fields) {
    const values = {};
    for (const field of fields) {
      if (field.type === 'materialRefs') values[field.id] = [...form.querySelectorAll('input[type="checkbox"]')].filter(node => node.dataset.fieldId === field.id && node.checked).map(node => node.value);
      else {
        const input = [...form.elements].find(node => node.dataset.fieldId === field.id);
        if (input && (input.value !== '' || field.required)) values[field.id] = input.value;
      }
    }
    return values;
  }
  function valueView(value, field) {
    if (Array.isArray(value)) {
      const list = element('ul',undefined,'source-list');
      for (const item of value) {const row = element('li');row.append(typeof item === 'string' ? sourceLink(item) : element('span',String(item)));list.append(row);}
      return value.length ? list : element('span',tr('noSelection'));
    }
    if (field?.type === 'select') {const option = field.options?.find(item => item.value === value);if (option) return element('span',localized(option.label));}
    if (typeof value === 'string' && materialById(value)) return sourceLink(value);
    return element('span',typeof value === 'boolean' ? tr(value ? 'yes' : 'no') : value == null ? tr('noSelection') : String(value));
  }
  const hasReceiptPreview = action => action.receiptPreview?.scope === 'story-only';
  function canonical(value) {
    const sorted = item => Array.isArray(item) ? item.map(sorted) : item && typeof item === 'object' ? Object.fromEntries(Object.keys(item).sort().map(key => [key,sorted(item[key])])) : item;
    return JSON.stringify(sorted(value));
  }
  function receiptBundleKey(action) {
    const preview = action.receiptPreview;
    // Group only complete, current, no-input receipt choices. Legacy or
    // incomplete projections keep their ordinary action controls.
    if (!hasReceiptPreview(action) || typeof action.id !== 'string' || !action.id || (action.fields !== undefined && (!Array.isArray(action.fields) || action.fields.length))) return null;
    if (typeof preview.kind !== 'string' || !localized(preview.title) || typeof preview.fromCapture !== 'string' || !Array.isArray(preview.materials) || !Array.isArray(preview.shares)) return null;
    const capture = preview.capture;
    if (!capture || typeof capture.actionId !== 'string' || !Number.isInteger(capture.revision) || !capture.values || typeof capture.values !== 'object' || Array.isArray(capture.values) || !Array.isArray(capture.fields)) return null;
    if (preview.relatesTo !== undefined && !state.receipts.some(receipt => receipt.id === preview.relatesTo && receipt.scope === 'story-only')) return null;
    const ids = new Set();
    for (const material of preview.materials) {
      if (!material || typeof material.id !== 'string' || ids.has(material.id) || !materialById(material.id)) return null;
      ids.add(material.id);
    }
    if (preview.shares.some(share => !share || !ids.has(share.materialId) || typeof share.recipient !== 'string')) return null;
    if ([...ids].some(id => !preview.shares.some(share => share.materialId === id))) return null;
    return canonical({kind:preview.kind,title:preview.title,fromCapture:preview.fromCapture,capture:preview.capture,relatesTo:preview.relatesTo || null,recipients:[...new Set(preview.shares.map(share => share.recipient))].sort()});
  }
  function receiptBundleGroups() {
    const candidates = new Map(),groups = new Map();
    for (const action of state.actions) {
      if (action.id === 'case.note') continue;
      const key = receiptBundleKey(action);if (key === null) continue;
      if (!candidates.has(key)) candidates.set(key,[]);candidates.get(key).push(action);
    }
    for (const actions of candidates.values()) {
      // A material must retain the same recipient scope across alternatives.
      // The UI selects an existing action; it never synthesizes share sets.
      const scopes = new Map();let compatible = true;
      for (const action of actions) for (const material of action.receiptPreview.materials) {
        const scope = canonical({title:material.title,recipients:action.receiptPreview.shares.filter(share => share.materialId === material.id).map(share => share.recipient).sort()});
        if (scopes.has(material.id) && scopes.get(material.id) !== scope) compatible = false;
        scopes.set(material.id,scope);
      }
      if (!compatible) continue;
      const common = actions[0].receiptPreview.materials.filter(material => actions.every(action => action.receiptPreview.materials.some(item => item.id === material.id)));
      const group = {id:actions[0].id,actions,common,choices:attachmentChoices(actions,common)};for (const action of actions) groups.set(action,group);
    }
    return groups;
  }
  function attachmentChoices(actions, common) {
    // Checkboxes describe only a complete family of existing choices. A
    // partial family, or two actions with the same materials, keeps the select.
    const signature = materials => canonical(materials.map(material => material.id).sort());
    const byMaterials = new Map();
    for (const action of actions) {
      const key = signature(action.receiptPreview.materials);
      if (byMaterials.has(key)) return null;
      byMaterials.set(key,action);
    }
    const base = byMaterials.get(signature(common));if (!base) return null;
    const required = new Set(common.map(material => material.id)),optional = new Map();
    for (const action of actions) for (const material of action.receiptPreview.materials) if (!required.has(material.id)) optional.set(material.id,material);
    const occurrences = new Map();
    for (const material of optional.values()) {
      const key = canonical(actions.map(action => action.receiptPreview.materials.some(item => item.id === material.id)));
      if (!occurrences.has(key)) occurrences.set(key,[]);occurrences.get(key).push(material);
    }
    const groups = [...occurrences.values()];
    // Avoid bit masks (which truncate beyond 31 bits), and never enumerate
    // an exponential family. Unique valid subsets plus this count prove
    // that every combination has an exact, authorized action.
    if (groups.length > Math.log2(actions.length) || 2 ** groups.length !== actions.length) return null;
    const bySelection = new Map();
    for (const action of actions) {
      const ids = new Set(action.receiptPreview.materials.map(material => material.id));
      const key = canonical(groups.map(materials => materials.every(material => ids.has(material.id))));
      if (bySelection.has(key)) return null;
      bySelection.set(key,action);
    }
    return {base,groups,bySelection};
  }
  function attachmentList(materials, className) {
    const list = element('ul',undefined,'source-list ' + className);
    for (const material of materials) {const row = element('li');row.append(sourceLink(material.id,material.title));list.append(row);}
    return list;
  }
  function renderReceiptBundle(group, parent) {
    if (group.choices) {renderAttachmentChoices(group,parent);return;}
    const form = element('form',undefined,'choice receipt-bundle');form.id = domId('bundle',group.id);form.dataset.receiptBundles = '';form.tabIndex = -1;
    form.dataset.attachmentSelector = 'select';
    form.append(element('h3',localized(group.actions[0].receiptPreview.title)));
    const help = element('p',tr('bundleHelp'),'muted');help.id = form.id + ':help';form.append(help);
    if (group.common.length) form.append(element('h3',tr('requiredAttachments')),attachmentList(group.common,'bundle-required'));
    const select = element('select');select.id = form.id + ':select';select.required = true;select.setAttribute('aria-describedby',help.id);
    const label = element('label',tr('attachmentBundle'));label.htmlFor = select.id;
    select.append(new Option(tr('attachmentBundle'),''));
    for (const action of group.actions) select.append(new Option(optionLabel(localized(action.label)),action.id));
    select.value = bundleSelections.get(group.id) || '';
    const summary = element('div',undefined,'bundle-summary');summary.setAttribute('aria-live','polite');
    const selectedAction = () => group.actions.find(action => action.id === select.value && state.actions.includes(action));
    const update = () => {
      const action = selectedAction();summary.replaceChildren();form.dataset.actionId = action?.id || '';
      if (!action) return;
      const extra = action.receiptPreview.materials.filter(material => !group.common.some(item => item.id === material.id));
      summary.append(element('p',localized(action.label),'bundle-selection'),element('h3',tr('additionalAttachments')));
      summary.append(extra.length ? attachmentList(extra,'bundle-additional') : element('p',tr('noAdditionalAttachments'),'muted'));
      const recipients = [...new Set(action.receiptPreview.shares.map(share => share.recipient))];
      const details = element('dl');pair(details,tr('materialRecipients'),recipients.map(recipient => TEXT[lang].names[recipient] || String(recipient)).join(lang === 'ar' ? '، ' : ', '));summary.append(details);
    };
    select.addEventListener('change',() => {
      const action = selectedAction();if (action) bundleSelections.set(group.id,action.id);else bundleSelections.delete(group.id);
      review = null;renderReview();update();announce(tr('bundleChanged'));
    });
    const submit = element('button',tr('preview'),'primary');submit.type = 'submit';
    form.append(label,select,summary,submit);update();
    form.addEventListener('submit',event => {
      event.preventDefault();if (busy || pending || corruptPending !== null || browserLocked() || !form.reportValidity()) return;
      const action = selectedAction();if (!action) return;
      review = {action,values:{},revision:state.revision,contentVersion:state.contentVersion,returnFocus:select.id};renderReview();focus('review-title');
    });
    parent.append(form);
  }
  function renderAttachmentChoices(group, parent) {
    const choices = group.choices,fixed = choices.groups.length === 0;
    const form = element('form',undefined,'choice receipt-bundle');form.id = domId('bundle',group.id);form.dataset.receiptBundles = '';form.dataset.attachmentSelector = fixed ? 'fixed' : 'checkbox';form.tabIndex = -1;
    form.append(element('h3',localized(group.actions[0].receiptPreview.title)));
    const help = element('p',tr(fixed ? 'fixedAttachmentsHelp' : 'attachmentChoicesHelp'),'muted');help.id = form.id + ':help';form.append(help);
    const summary = element('p',undefined,'bundle-counts');summary.setAttribute('aria-live','polite');form.append(summary);
    const materialList = materials => {
      const list = element('ul',undefined,'attachment-members');
      for (const material of materials) {
        const row = element('li');row.append(sourceLink(material.id,material.title));
        const source = localized(materialById(material.id).source);row.append(element('p',source ? tr('source') + ': ' + source : tr('noSource'),'muted'));list.append(row);
      }
      return list;
    };
    const card = (materials,required,index) => {
      const row = element('div',undefined,'attachment-card');row.dataset.attachmentCard = required ? 'required' : 'optional';
      const input = element('input');input.type = 'checkbox';input.id = form.id + (required ? ':required:' : ':optional:') + index;
      if (required) {input.dataset.attachmentRequired = '';input.checked = true;input.disabled = true;}
      else {input.dataset.attachmentGroup = '';input.value = String(index);}
      const label = element('label',undefined,'check-label');label.htmlFor = input.id;
      label.append(input,element('span',materials.length === 1 ? localized(materials[0].title) : tr('togetherAttachments')));
      const status = element('span',required ? tr('requiredBadge') + ' · ' + tr('selectedBadge') : tr('optionalBadge'),'attachment-badge');row.append(label,status);
      if (materials.length > 1) row.append(element('p',tr('togetherHelp'),'muted'));
      row.append(materialList(materials));return {row,input,status};
    };
    if (group.common.length) {
      const required = element('fieldset',undefined,'bundle-required');required.append(element('legend',tr(fixed ? 'fixedAttachments' : 'requiredAttachments')));
      group.common.forEach((material,index) => required.append(card([material],true,index).row));form.append(required);
    } else if (fixed) form.append(element('p',tr('noAttachments'),'muted'));
    const controls = [];
    if (!fixed) {
      const optional = element('fieldset',undefined,'bundle-optional');optional.append(element('legend',tr('optionalAttachments')));
      choices.groups.forEach((materials,index) => {const control = card(materials,false,index);controls.push(control);optional.append(control.row);});form.append(optional);
    }
    const pendingChoice = pending?.revision === state.revision && pending?.contentVersion === state.contentVersion ? group.actions.find(action => action.id === pending.actionId) : null;
    const cached = group.actions.find(action => action.id === bundleSelections.get(group.id)),initial = pendingChoice || cached || choices.base;
    for (let index = 0;index < controls.length;index++) controls[index].input.checked = choices.groups[index].every(material => initial.receiptPreview.materials.some(item => item.id === material.id));
    const selectedAction = () => {
      const action = choices.bySelection.get(canonical(controls.map(control => control.input.checked)));
      return state.actions.includes(action) ? action : null;
    };
    const selection = element('p',undefined,'bundle-selection');
    const update = () => {
      const action = selectedAction();form.dataset.actionId = action?.id || '';
      const count = action?.receiptPreview.materials.length || 0;
      summary.textContent = tr('attachmentCount') + ': ' + count + ' · ' + tr('requiredCount') + ': ' + group.common.length + ' · ' + tr('optionalCount') + ': ' + (count - group.common.length);
      displayText(selection,action ? localized(action.label) : tr('noSelection'));
      for (const control of controls) control.status.textContent = tr('optionalBadge') + ' · ' + tr(control.input.checked ? 'selectedBadge' : 'unselectedBadge');
    };
    const submit = element('button',tr('preview'),'primary');submit.type = 'submit';submit.id = form.id + ':review';
    let returnFocus = controls[0]?.input.id || submit.id;
    for (const control of controls) control.input.addEventListener('change',() => {
      if (busy || pending || corruptPending !== null || browserLocked()) return;
      const action = selectedAction();if (action) bundleSelections.set(group.id,action.id);else bundleSelections.delete(group.id);
      returnFocus = control.input.id;review = null;renderReview();update();announce(tr('bundleChanged'));
    });
    form.append(selection,submit);update();
    form.addEventListener('submit',event => {
      event.preventDefault();if (busy || pending || corruptPending !== null || browserLocked() || !form.reportValidity()) return;
      const action = selectedAction();if (!action) return;
      review = {action,values:{},revision:state.revision,contentVersion:state.contentVersion,returnFocus};renderReview();focus('review-title');
    });
    parent.append(form);
  }
  function captureValues(capture) {
    const list = element('dl');
    for (const [fieldId,value] of Object.entries(capture.values || {})) {
      const field = Array.isArray(capture.fields) ? capture.fields.find(item => item.id === fieldId) : null;
      pair(list,localized(field?.label) || (Array.isArray(value) ? tr('sourceRefs') : tr('recorded')),valueView(value,field));
    }
    return list;
  }
  function receiptLink(id) {
    const receipt = state.receipts.find(item => item.id === id && item.scope === 'story-only');
    if (!receipt) return null;
    const link = element('a',String(receipt.id));link.dir = 'auto';link.href = '#' + domId('receipt',receipt.id);
    link.addEventListener('click',event => {event.preventDefault();focus(domId('receipt',receipt.id));});return link;
  }
  function renderReceiptPreview(preview) {
    const section = element('section',undefined,'receipt-preview');section.setAttribute('aria-labelledby','receipt-preview-title');
    const title = element('h3',tr('receiptPreview'));title.id = 'receipt-preview-title';
    section.append(title,element('p',localized(preview.title)),element('p',tr('receiptScope'),'muted'));
    if (preview.capture) {
      // This inline snapshot is the server's authorized receipt input. The
      // current capture alias may contain a different, newer version.
      const capture = element('section',undefined,'material receipt-capture');
      capture.append(element('h3',localized(preview.capture.label || preview.capture.title) || tr('capturedReport')),element('p',tr('revision') + ': ' + String(preview.capture.revision),'muted'),captureValues(preview.capture));
      section.append(capture);
    }
    const shares = Array.isArray(preview.shares) ? preview.shares : [];
    const recipients = [...new Set(shares.map(share => share.recipient))];
    const details = element('dl');
    pair(details,tr('materialRecipients'),recipients.length ? recipients.map(recipient => TEXT[lang].names[recipient] || String(recipient)).join(lang === 'ar' ? '، ' : ', ') : tr('noMaterialRecipients'));
    const related = receiptLink(preview.relatesTo);if (related) pair(details,tr('relates'),related);
    section.append(details,element('h3',tr('attachments')));
    const materials = Array.isArray(preview.materials) ? preview.materials.filter(material => materialById(material.id)) : [];
    if (!materials.length) section.append(element('p',tr('noAttachments'),'muted'));
    else {
      const list = element('ul',undefined,'shared-materials receipt-attachments');
      for (const material of materials) {
        const earned = materialById(material.id),row = element('li');row.append(sourceLink(material.id,material.title));
        const source = localized(earned.source);row.append(element('p',source ? tr('source') + ': ' + source : tr('noSource'),'muted'));
        const receiving = [...new Set(shares.filter(share => share.materialId === material.id).map(share => share.recipient))];
        if (receiving.length) row.append(element('p',tr('materialRecipients') + ': ' + receiving.map(recipient => TEXT[lang].names[recipient] || String(recipient)).join(lang === 'ar' ? '، ' : ', '),'muted'));
        list.append(row);
      }
      section.append(list);
    }
    return section;
  }
  function renderReview() {
    $('review-panel').hidden = !review;if (!review) return;
    const body = $('review-body');body.replaceChildren(element('p',localized(review.action.label)));
    if (hasReceiptPreview(review.action)) body.append(renderReceiptPreview(review.action.receiptPreview));
    if (review.action.fields?.length) body.append(element('p',tr('fieldsScope'),'muted'));
    const list = element('dl');for (const field of review.action.fields || []) pair(list,localized(field.label),valueView(review.values[field.id],field));
    body.append(list);
    $('review-actions').replaceChildren(button('review-confirm',tr('confirm'),() => {
      if (!review || review.revision !== state.revision || review.contentVersion !== state.contentVersion || !state.actions.includes(review.action)) {review = null;renderReview();announce(tr('conflict'));return;}
      submitAction(review.action,review.values);
    },true),button('review-edit',tr(review.action.fields?.length ? 'edit' : 'cancel'),() => {const id = review.returnFocus || domId('action',review.action.id);review = null;renderReview();focus(id);}));
  }
  function renderAction(action, parent) {
    if (typeof action.id !== 'string') return;
    const fields = Array.isArray(action.fields) ? action.fields : [];
    const form = element('form',undefined,'choice');form.dataset.actionId = action.id;form.id = domId('action',action.id);form.tabIndex = -1;
    const cached = drafts.get(action.id) || {};
    if (fields.length) form.append(element('h3',localized(action.label)));
    let supported = true;
    fields.forEach((field,index) => {
      const id = domId('field',action.id + ':' + field.id),name = field.id;
      if (typeof name !== 'string' || !['text','textarea','select','materialRefs'].includes(field.type)) {supported = false;return;}
      if (field.type === 'materialRefs') {
        const group = element('fieldset');group.append(element('legend',localized(field.label)));
        const options = Array.isArray(field.options) ? field.options : state.materials.map(material => ({value:material.id,label:material.title}));
        for (const option of options) {
          if (!materialById(option.value)) continue;
          const label = element('label',undefined,'check-label'),input = element('input');input.type = 'checkbox';input.id = id + ':' + index + ':' + encodeURIComponent(option.value);input.value = option.value;input.dataset.fieldId = name;input.checked = Array.isArray(cached[name]) && cached[name].includes(option.value);
          label.append(input,element('span',localized(option.label)));group.append(label);
        }
        form.append(group);return;
      }
      const label = element('label',localized(field.label));label.htmlFor = id;
      const input = element(field.type === 'textarea' ? 'textarea' : field.type === 'select' ? 'select' : 'input');input.id = id;input.name = name;input.dataset.fieldId = name;input.required = Boolean(field.required);
      if (field.type === 'select') {
        input.append(new Option(tr('select'),''));
        for (const option of field.options || []) if (typeof option.value === 'string') input.append(new Option(optionLabel(localized(option.label)),option.value));
      } else {input.maxLength = Number.isInteger(field.maxLength) ? Math.min(2000,field.maxLength) : 2000;input.dir = 'auto';if (field.type === 'textarea') input.rows = 4;else input.type = 'text';}
      input.value = typeof cached[name] === 'string' ? cached[name] : '';form.append(label,input);
    });
    if (!supported) {form.append(element('p',tr('unsupported')));parent.append(form);return;}
    const submit = element('button',fields.length ? tr('preview') : localized(action.label),'primary');submit.type = 'submit';submit.dataset.actionId = action.id;form.append(submit);
    const remember = () => {
      drafts.set(action.id,valuesFrom(form,fields));
      if (review?.action.id === action.id) {review = null;renderReview();announce(tr('conflict'));}
    };form.addEventListener('input',remember);form.addEventListener('change',remember);
    form.addEventListener('submit',event => {
      event.preventDefault();if (busy || pending || corruptPending !== null || browserLocked() || !form.reportValidity()) return;
      const values = valuesFrom(form,fields);drafts.set(action.id,values);
      if (fields.some(field => field.required && field.type === 'materialRefs' && !values[field.id]?.length)) {announce(tr('rejected'));form.querySelector('input[type="checkbox"]')?.focus();return;}
      if (!fields.length && !hasReceiptPreview(action)) {submitAction(action,values);return;}
      review = {action,values:JSON.parse(JSON.stringify(values)),revision:state.revision,contentVersion:state.contentVersion};renderReview();focus('review-title');
    });
    parent.append(form);
  }
  function searchText(value) {
    return value.normalize('NFKD').replace(/[\p{M}ـ]/gu,'').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }
  function readingText(value) {
    return typeof value === 'string' ? value : [value?.ar,value?.en].filter(Boolean).join(' ');
  }
  function applyMaterialFilters() {
    const query = $('material-search').value;
    const words = searchText(query).split(' ').filter(Boolean),kind = $('material-type').value;
    let count = 0;
    for (const item of materialIndex.values()) {
      const matchesType = !kind || kind === item.type || (kind === 'letter' && item.letter);
      item.row.hidden = !(matchesType && words.every(word => item.text.includes(word)));
      if (!item.row.hidden) count++;
    }
    $('material-clear').hidden = !query && !kind;
    $('material-matches').textContent = count ? tr('matches') + ': ' + count.toLocaleString(lang) : tr('noMatch');
  }
  function clearMaterialFilters() {
    $('material-search').value = '';$('material-type').value = '';applyMaterialFilters();
  }
  function refreshMaterialFilters() {
    if (!$('material-filters')) return;
    const available = new Set();
    for (const item of materialIndex.values()) {
      available.add(item.type);
      if (item.letter) available.add('letter');
    }
    const field = $('material-type'),previous = field.value;
    field.replaceChildren(new Option(tr('allKinds'),''));
    for (const [key,label] of Object.entries(kindLabels)) if (available.has(key)) field.add(new Option(tr(label),key));
    field.value = available.has(previous) ? previous : '';
    $('material-filters').hidden = !materialIndex.size;
    $('notebook-search-link').hidden = !materialIndex.size;
    $('notebook-board-link').hidden = materialIndex.size < 2 || !readingSessionTag(state);
    if (!investigationLab) $('notebook-board-link').href = '../../investigation-lab/' + (lang === 'en' ? '?lang=en' : '') + '#lab-link-form';
    applyMaterialFilters();
  }
  function renderMaterials() {
    const list = $('materials-list');
    for (const previous of list.querySelectorAll('details[data-material-id]')) {
      if (previous.open) openMaterials.add(previous.dataset.materialId);else openMaterials.delete(previous.dataset.materialId);
    }
    list.replaceChildren();
    materialIndex.clear();
    if (!state.materials.length) list.append(element('p',tr('emptyMaterials'),'muted'));
    for (const material of state.materials) {
      const row = element('details',undefined,'material');row.id = domId('material',material.id);row.tabIndex = -1;row.dataset.materialId = material.id;
      row.open = openMaterials.has(material.id) || newlyEarned.has(material.id);
      const title = readingText(material.title);
      materialIndex.set(material.id,{row,type:material.type,
        letter:searchText(title).split(' ').some(word => letterWords.has(word)),
        text:searchText([title,readingText(material.source),readingText(material.body)].join(' '))});
      const summary = element('summary',localized(material.title));summary.id = domId('material-summary',material.id);row.append(summary);
      summary.addEventListener('click',() => {if (!row.open) rememberMaterial(material.id);});
      row.addEventListener('toggle',() => {if (row.isConnected) {if (row.open) openMaterials.add(material.id);else openMaterials.delete(material.id);}});
      const picture = artwork(material);if (picture) row.append(picture);
      row.append(element('p',localized(material.body),'material-text'),element('p',tr('source') + ': ' + (localized(material.source) || tr('noSource')),'muted'),comparisonTools(material.id));list.append(row);
    }
    newlyEarned.clear();refreshMaterialFilters();
    for (const id of ['compare-a','compare-b']) {
      const select = $(id),previous = select.value;select.replaceChildren(new Option(tr('chooseMaterial'),''));
      for (const material of state.materials) select.append(new Option(optionLabel(localized(material.title)),material.id));
      select.value = previous;
    }
    renderComparison();
  }
  function renderComparison() {
    const body = $('comparison-body');body.replaceChildren();
    for (const id of ['compare-a','compare-b']) {
      const material = materialById($(id).value);if (!material) continue;
      const column = element('section');column.append(element('h3',localized(material.title)),element('blockquote',localized(material.body)),element('p',localized(material.source),'muted'));
      const slot = id === 'compare-a' ? 'a' : 'b';
      if (comparisonOrigins.get(slot)?.materialId === material.id) {
        const back = button('comparison-return-' + slot,tr('comparisonReturn'),() => returnToComparisonSource(slot));
        back.setAttribute('aria-label',tr('comparisonReturn') + ': ' + localized(material.title));column.append(back);
      }
      body.append(column);
    }
    updateComparisonTools();
  }
  // A reading position is an earned material ID, never a note, title or case checkpoint.
  function restoreReadingPlace(value) {
    lastReadMaterial = null;
    const session = readingSessionTag(value);
    if (!session) return;
    try {
      const raw = localStorage.getItem(readingPlaceKey);
      if (!raw || raw.length > 4096) return;
      const mark = JSON.parse(raw);
      if (mark?.session === session && mark.caseId === value.caseId && mark.version === value.contentVersion &&
          value.materials.some(material => material.id === mark.id)) lastReadMaterial = mark.id;
    } catch { /* Reading works with unavailable storage or an old bookmark. */ }
  }
  function rememberMaterial(id) {
    if (!materialById(id)) return;
    lastReadMaterial = id;
    const session = readingSessionTag(state);
    if (session) {
      try { localStorage.setItem(readingPlaceKey,JSON.stringify({session,caseId:state.caseId,version:state.contentVersion,id})); }
      catch { /* Keep the bookmark in this page when storage is unavailable. */ }
    }
    renderReadingLink();
  }
  function renderReadingLink() {
    const control = $('notebook-read-material');
    if (!control) return;
    const last = materialById(lastReadMaterial);
    const target = last || state.materials[0];
    control.hidden = !target;
    if (!target) {control.textContent = '';control.onclick = null;return;}
    const label = lang === 'en'
      ? (last ? 'Reopen the last material you read' : 'Read your first material')
      : (last ? 'ارجع إلى آخر مادة قرأتها' : 'اقرأ أول مادة وصلتك');
    control.textContent = label + ' · ' + localized(target.title);
    control.onclick = () => {
      rememberMaterial(target.id);
      const row = $(domId('material',target.id));
      if (row) {row.open = true;focus(domId('material-summary',target.id));}
    };
  }
  function renderNotes() {
    renderReadingLink();
    const list = $('notes-list');list.replaceChildren();
    for (const note of state.notes) {const item = element('li');item.append(element('p',String(note.text || '')),sourceLink(note.sourceId));list.append(item);}
    if (!state.notes.length) list.append(element('li',tr('noNotes'),'muted'));
    $('notes-download').disabled = !state.notes.length;
  }
  function renderShares() {
    const body = $('permissions-body');
    for (const previous of body.querySelectorAll('details[data-recipient]')) {
      if (previous.open) openShares.add(previous.dataset.recipient);else openShares.delete(previous.dataset.recipient);
    }
    body.replaceChildren();$('permissions-panel').hidden = !state.shares.length;
    const groups = new Map();
    for (const share of state.shares) {if (!groups.has(share.recipient)) groups.set(share.recipient,[]);groups.get(share.recipient).push(share);}
    for (const [recipient,shares] of groups) {
      const group = element('details');group.dataset.recipient = recipient;group.open = openShares.has(recipient);
      const summary = element('summary',(TEXT[lang].names[recipient] || String(recipient)) + ' — ' + shares.length + ' ' + tr('sharedEntries'));summary.id = domId('shares-summary',recipient);group.append(summary);
      const list = element('ul',undefined,'shared-materials');
      for (const share of shares) {const row = element('li');row.append(sourceLink(share.materialId),element('span',tr('revision') + ': ' + share.revision,'muted'));list.append(row);}
      group.append(list);group.addEventListener('toggle',() => {if (group.isConnected) {if (group.open) openShares.add(recipient);else openShares.delete(recipient);}});body.append(group);
    }
  }
  function renderTimeline() {
    const recordings = state.materials.filter(material => material.type === 'recording');
    const previous = $('timeline-range')?.value || '',body = $('timeline-body');body.replaceChildren();$('timeline-panel').hidden = !recordings.length;
    if (!recordings.length) return;
    const label = element('label',tr('chooseRange'));label.htmlFor = 'timeline-range';
    const select = element('select');select.id = 'timeline-range';select.append(new Option(tr('select'),''));
    for (const recording of recordings) select.append(new Option(optionLabel(localized(recording.title)),recording.id));
    select.value = previous;const inspection = element('article',undefined,'timeline-event');inspection.id = 'timeline-inspection';
    const show = () => {
      inspection.replaceChildren();const recording = recordings.find(item => item.id === select.value);inspection.hidden = !recording;
      if (recording) inspection.append(element('h3',localized(recording.title)),element('p',localized(recording.body),'material-text'),sourceLink(recording.id));
    };
    select.addEventListener('change',show);body.append(label,select,inspection);show();
  }
  function renderCaptures() {
    const body = $('reports-body');body.replaceChildren();const captures = Object.entries(state.captures);$('reports-panel').hidden = !captures.length;
    captureAnchors.clear();const versions = new Map();
    if (captures.length) body.append(element('p',tr('reportScope'),'muted'));
    for (const [key,capture] of captures) {
      // The API can expose both the current capture and its immutable receipt
      // snapshot. One identical version needs one card, with both links intact.
      const signature = JSON.stringify([capture.actionId,capture.revision,capture.values]);
      if (versions.has(signature)) {captureAnchors.set(key,versions.get(signature));continue;}
      const article = element('article',undefined,'material');article.id = domId('capture',key);article.tabIndex = -1;
      versions.set(signature,article.id);captureAnchors.set(key,article.id);
      article.append(element('h3',localized(capture.label || capture.title) || tr('recorded')),element('p',tr('revision') + ': ' + String(capture.revision),'muted'));
      article.append(captureValues(capture));body.append(article);
    }
  }
  function renderReceipts() {
    const receipts = state.receipts.filter(receipt => receipt.scope === 'story-only');
    const body = $('receipts-body');body.replaceChildren();$('receipts-panel').hidden = !receipts.length;
    for (const receipt of receipts) {
      const article = element('article',undefined,'material');article.id = domId('receipt',receipt.id);article.tabIndex = -1;
      article.append(element('h3',tr('receipt') + ' — ' + localized(receipt.title)));
      const list = element('dl');pair(list,tr('revision'),String(receipt.revision));pair(list,tr('receipt'),String(receipt.id));article.append(list);
      if (receipt.fromCapture && state.captures[receipt.fromCapture]) {const target = captureAnchors.get(receipt.fromCapture);const link = element('a',tr('reportLink'));link.href = '#' + target;link.addEventListener('click',event => {event.preventDefault();focus(target);});article.append(link);}
      if (receipt.relatesTo) article.append(element('p',tr('relates') + ': ' + String(receipt.relatesTo)));
      body.append(article);
    }
  }
  function beliefView() {
    if (!state) return {caseId:null,locale:lang,materials:[],notes:[],locked:true};
    return {
      caseId:state.caseId,contentVersion:state.contentVersion,revision:state.revision,locale:lang,
      materials:state.materials.map(material => ({id:material.id,title:structuredClone(material.title)})),
      notes:state.notes.map(note => ({id:note.id,text:note.text,sourceId:note.sourceId})),
      saveStatus:state.saveStatus,persistence:state.persistence,
      checkpointSaved:Boolean(browserMode() && checkpointSaved && !checkpointIssue),
      locked:Boolean(busy || pending || corruptPending !== null || browserLocked() || state.readOnly || state.storageUnavailable || state.saveStatus === 'unconfirmed'),
    };
  }
  function publishReviewView() {
    document.dispatchEvent(new CustomEvent('raven:belief-view',{detail:beliefView()}));
  }
  function prepareBeliefNote({text,sourceId,returnFocus} = {}) {
    if (!state || beliefView().locked || review) return {ok:false,reason:'locked'};
    const action = state.actions.find(item => item.id === 'case.note');
    if (!action) return {ok:false,reason:'unavailable'};
    if (String(drafts.get('case.note')?.text || '').trim()) return {ok:false,reason:'draft-exists'};
    const maximum = Math.min(2000,action.fields?.find(field => field.id === 'text')?.maxLength || 2000);
    if (typeof text !== 'string' || !text.trim() || text.length > maximum || typeof sourceId !== 'string' || !materialById(sourceId)) return {ok:false,reason:'invalid'};
    // Reuse the normal review/confirmation and idempotent save path. Preparing
    // this private note is not a write and never replaces the notebook draft.
    review = {action,values:{text,sourceId},revision:state.revision,contentVersion:state.contentVersion,
      ...(typeof returnFocus === 'string' && document.getElementById(returnFocus) ? {returnFocus} : {})};
    renderReview();focus('review-title');return {ok:true};
  }
  window.RavenBeliefReview = Object.freeze({getView:beliefView,prepareNote:prepareBeliefNote});
  function readingSessionTag(value) {
    // Scope private reading tools without exposing the session cookie or
    // requiring browser-checkpoint storage. Older servers keep their fallback.
    if (value?.clientSessionTag !== undefined) return typeof value.clientSessionTag === 'string' && /^[a-f0-9]{64}$/.test(value.clientSessionTag) ? value.clientSessionTag : null;
    return value?.checkpointInfo?.sessionTag || null;
  }
  function publishLabView() {
    if (!investigationLab) return;
    // An optional reading surface receives only the already-earned player view.
    // No flags, author rules, checkpoint token, receipts or private notebook leave
    // this controller. The opaque session tag is not an authentication token.
    document.dispatchEvent(new CustomEvent('raven:case-view', {detail:state ? {
      caseId:state.caseId,contentVersion:state.contentVersion,revision:state.revision,
      sessionId:readingSessionTag(state),locale:lang,
      materials:structuredClone(state.materials),
      actions:state.actions.map(action => ({id:action.id,label:structuredClone(action.label)})),
    } : {caseId:null,locale:lang}}));
  }
  function render() {
    const focusedArtwork = document.activeElement?.matches('.case-art-retry,.case-art figcaption') ? document.activeElement.id : null;
    usedArtwork = new Set();
    document.documentElement.lang = lang;document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';document.title = 'RAVEN — ' + tr('title');
    for (const node of document.querySelectorAll('[data-ui]')) node.textContent = tr(node.dataset.ui);
    if (browserMode()) {
      document.querySelector('[data-ui="notebookScope"]').textContent = tr(checkpointIssue ? 'browserNotebookUnconfirmed' : 'browserNotebookScope');
    }
    $('language-controls').setAttribute('aria-label',tr('language'));
    for (const language of ['ar','en']) $('language-' + language).setAttribute('aria-pressed',String(lang === language));
    $('home-link').href = '../../' + (lang === 'en' ? '?lang=en' : '');$('case-link').href = '../' + (lang === 'en' ? '?lang=en' : '');
    if ($('workbench-link')) $('workbench-link').href = '../../investigation-lab/' + (lang === 'en' ? '?lang=en' : '');
    $('case-app').hidden = !state;renderBanner();if (!state) {pruneArtwork();publishLabView();publishReviewView();return;}
    $('save-status').textContent = browserMode() ? tr(checkpointSaved && !checkpointIssue ? 'browserSaved' : 'browserUnsaved') : (state.readOnly && !state.contentVersionMismatch) || state.storageUnavailable || state.saveStatus === 'unconfirmed' ? tr('saveUnconfirmed') : state.persistence === 'disk-file' && state.saveStatus === 'confirmed' ? tr('confirmed') : state.persistence === 'process-memory' && state.saveStatus === 'memory' ? tr('memory') : tr('saveUnconfirmed');
    displayText($('scene-title'),localized(state.scene.title));$('scene-label').textContent = '';
    const prose = $('scene-body');prose.replaceChildren();if (localized(state.scene.body)) prose.append(element('p',localized(state.scene.body)));
    for (const line of state.scene.lines || []) {const speech = element('div',undefined,'speech');if (localized(line.speaker)) speech.append(element('span',localized(line.speaker),'speaker'));speech.append(element('p',localized(line.text)));prose.append(speech);}
    const art = $('scene-art');art.replaceChildren();const picture = artwork(state.scene,true);if (picture) art.append(picture);
    $('actions').replaceChildren();$('notebook-actions').replaceChildren();
    const bundles = receiptBundleGroups(),renderedBundles = new Set();
    for (const action of state.actions) {
      const bundle = bundles.get(action);
      if (!bundle) renderAction(action,$(action.id === 'case.note' ? 'notebook-actions' : 'actions'));
      else if (!renderedBundles.has(bundle)) {renderReceiptBundle(bundle,$('actions'));renderedBundles.add(bundle);}
    }
    if (!state.actions.some(action => action.id !== 'case.note')) $('actions').append(element('p',tr('noActions'),'muted'));
    if (!state.actions.some(action => action.id === 'case.note')) $('notebook-actions').append(element('p',tr('noteUnavailable'),'muted'));
    renderMaterials();renderNotes();renderShares();renderTimeline();renderCaptures();renderReceipts();renderReview();updateComparisonTools();setBusy(busy);
    pruneArtwork();
    if (focusedArtwork && $(focusedArtwork) && !$(focusedArtwork).hidden) $(focusedArtwork).focus({preventScroll:true});
    publishLabView();
  }
  function changeLanguage(language) {
    if (!['ar','en'].includes(language) || language === lang) return;
    const previous = document.activeElement?.id,selection = document.activeElement instanceof HTMLTextAreaElement ? [document.activeElement.selectionStart,document.activeElement.selectionEnd] : null;
    lang = language;
    // Browser progress must finish saving under its lock even if its response
    // arrives after a language change. Rendering already uses the current lang.
    if (!browserMode()) {++epoch;busy = false;}
    const url = new URL(location.href);if (lang === 'en') url.searchParams.set('lang','en');else url.searchParams.delete('lang');history.replaceState(history.state,'',url);
    render();if (previous && $(previous)) {$(previous).focus({preventScroll:true});if (selection && $(previous) instanceof HTMLTextAreaElement) $(previous).setSelectionRange(...selection);}
    announce(tr('languageChanged'));document.dispatchEvent(new CustomEvent('raven:language',{detail:{language:lang}}));if (!state && !busy) void connect();
  }
  async function refresh() {
    if (busy) return;const token = ++epoch;setBusy(true);
    try {
      const load = async lockHeld => {const result = await currentState();if (token === epoch) await receive(result,true,token,lockHeld);};
      if (browserMode()) await checkpointGuard(() => load(true));else await load(false);
    }
    catch (error) {if (token === epoch) {if (error instanceof CheckpointError) checkpointFailure(error);else banner = {title:'error',message:errorMessage(error),kind:'error'};announce(tr(banner?.message || 'browserRestoreBody'));}}
    finally {if (token === epoch) setBusy(false);}
  }
  async function exportCase() {
    if (!state || busy) return;const token = epoch;
    try {const record = browserMode() && browserLocked() ? readingCopy(state) : await request('export');if (token !== epoch) return;download(browserMode() ? readingCopy(record) : record,'raven-case-record.json');announce(tr('exportScope'));}
    catch {if (token === epoch) {if (browserMode()) {download(readingCopy(state),'raven-case-record.json');announce(tr('exportScope'));} else announce(tr('exportFailed'));}}
  }
  for (const language of ['ar','en']) $('language-' + language).addEventListener('click',() => changeLanguage(language));
  for (const id of ['compare-a','compare-b']) $(id).addEventListener('change',renderComparison);
  $('comparison-return')?.addEventListener('click',() => returnToComparisonSource());
  $('state-refresh').addEventListener('click',refresh);$('case-export').addEventListener('click',exportCase);
  $('material-search')?.addEventListener('input',applyMaterialFilters);
  $('material-type')?.addEventListener('change',applyMaterialFilters);
  $('material-clear')?.addEventListener('click',() => {clearMaterialFilters();focus('material-search');});
  $('notebook-search-link')?.addEventListener('click',event => {event.preventDefault();focus('material-search');});
  $('notes-download').addEventListener('click',() => {if (state) download({caseId:state.caseId,contentVersion:state.contentVersion,scope:'private-case-notes',notes:state.notes},'raven-private-case-notes.json');});
  window.addEventListener('storage',event => {
    if (!browserMode() || (event.key !== null && event.key !== checkpointKey()) || !state) return;
    try {
      if (event.storageArea !== localStorage) return;
      const saved = savedCheckpoint();
      if (!saved) throw new CheckpointError('save');
      compareCheckpoint(saved,envelope({format:CHECKPOINT_FORMAT,...state}));
    } catch (error) {checkpointFailure(error);render();}
  });
  // A new case prototype must never silently import the other case's opening.
  readPending();if (!investigationLab) readOpening();render();void connect();
})();

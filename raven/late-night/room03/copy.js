export const title=['آخر عرض — الغرفة 03','Last Screening — Room 03'];
export const objects={
  tickets:['تذاكر المناوبة','Shift tickets'], cabinet:['خزانة الأرشيف','Archive cabinet'],
  drawer:['درج المنضدة','Desk drawer'], wall:['لوح الأرقام','Number wall'],
  projector:['جهاز العرض','Projector'], panel:['لوحة صيانة العرض','Projection service panel'],
  box:['الصندوق الميكانيكي','Mechanical box'], door:['باب الخروج','Exit door'],
  manual:['دليل المشغّل','Operator’s manual']
};
export const items={
  'drawer-key':['مفتاح الدرج','Drawer key'], transparency:['الصفيحة الشفافة','Transparency'],
  manual:objects.manual,'projector-part':['قطعة جهاز العرض','Projector fitting'],'exit-key':['مفتاح الخروج','Exit key']
};
export const puzzles={
  tickets:['خزانة التذاكر','Ticket cabinet'],slide:['الصفيحة ولوح الأرقام','Transparency and wall'],
  panel:['دارة المصابيح','Lamp circuit'],tiles:['فسيفساء الصندوق','Box mosaic'],door:objects.door
};
export const descriptions={
  tickets:['أربع قصاصات تركها عامل العرض. على وجه كل تذكرة وقت، وعلى حافتها علامة مطبوعة.','Four stubs from the projectionist’s shift. Each has a time on its face and a mark on its edge.'],
  cabinet:['تحمل لوحة الخزانة عبارة «من أول عرض إلى آخر عرض». للقفل أربع خانات.','The label reads “From the first screening to the last”. The lock has four digits.'],
  drawer:['عند حافة المنضدة نتوء نحاسي وثقب مفتاح صغير.','A brass pull and a small keyhole sit at the edge of the desk.'],
  wall:['تغطي الحائط أرقام متجاورة. بجانبها علامة قصيرة سجّل بها المشغّل موضع الصفيحة.','A field of numbers covers the wall. A registration notch marks where the projectionist placed a transparency.'],
  projector:['للجهاز تجويف فارغ. أمام عدسته ستارة عرض مطوية وشريط تعليمات.','There is a gap in the projector’s housing. A rolled screen and instruction reel hang in front of its lens.'],
  panel:['أربعة مفاتيح وخمسة مصابيح. قارن المصابيح بمخطط جهاز العرض قبل اختبار الدارة.','Four switches feed five lamps. Compare the lamps with the projected diagram before testing the circuit.'],
  box:['ثماني قطع منزلقة ومكان فارغ على غطاء الصندوق. راجع الرسم في الدليل قبل تحريكها.','Eight tiles and a single space sit in the lid. Check the drawing in the manual before moving a tile.'],
  door:['توقّفت موسيقى الصالة. بقي باب الخروج ومقبضه النحاسي.','The cinema has gone quiet. A brass lock is set into the exit door.'],
  manual:['أوراق مثقوبة من دفتر المشغّل. احتفظ بها لتراجع وضع القطع في الصندوق.','Perforated pages from the operator’s notes. Keep them to check the arrangement of the box tiles.']
};
export const reasons={
  'read-tickets':['افحص تذاكر المناوبة أولًا.','Inspect the shift tickets first.'],
  'open-cabinet':['افتح خزانة الأرشيف للوصول إلى محتوياتها.','Unlock the archive cabinet to reach its contents.'],
  'take-drawer-key':['تحتاج إلى مفتاح الدرج من الخزانة.','Collect the drawer key from the cabinet.'],
  'open-drawer':['يفتح مفتاح الدرج هذا القفل.','The drawer key fits this lock.'],
  'take-transparency':['خذ الصفيحة الشفافة من الدرج.','Collect the transparency from the drawer.'],
  'place-transparency':['ركّب الصفيحة على لوح الأرقام.','Place the transparency against the number wall.'],
  'open-compartment':['تبقى القطعة خلف الحيّز المقفل في الحائط.','The fitting is still inside the locked wall recess.'],
  'take-projector-part':['خذ قطعة الجهاز من حيّز الحائط.','Collect the projector fitting from the wall recess.'],
  'fit-part':['ثبّت القطعة في الجهاز أولًا.','Install the fitting in the projector first.'],
  'lower-screen':['أنزل شاشة العرض لتتمكن من قراءة الشريط.','Lower the screen so you can read the reel.'],
  'run-projector':['شغّل جهاز العرض لتعرف الدارة المطلوبة.','Start the projector to read the circuit brief.'],
  'test-lamps':['تحقق من دارة المصابيح لتحرير غطاء الصندوق.','Test the lamp circuit to release the box lid.'],
  'solve-tiles':['أكمل صورة القطع المنزلقة لفتح الصندوق.','Complete the sliding mosaic to open the box.'],
  'take-exit-key':['خذ مفتاح الخروج من الصندوق.','Take the exit key from the box.'],
  'adjacent-only':['تنزلق القطعة المجاورة للفراغ أفقيًا أو رأسيًا.','Only a tile next to the empty space can slide horizontally or vertically.'],
  'training-only':['يمكن إيقاف التدريب. يستمر عدّ التحدي حتى موعده.','Training can be paused. The challenge clock runs to its deadline.'],
  'start-first':['ابدأ الجولة لتستعمل أدوات الغرفة.','Start a run to use the room controls.'],
  'not-available':['لم تصل إلى هذا الشيء بعد.','That object is not accessible yet.'],
  'ticket-order':['لم يفتح القفل. راجع توقيت كل تذكرة وعلامتها.','The cabinet stayed closed. Check each ticket’s time and mark.'],
  'slide-marks':['بقي الحيّز مغلقًا. طابق موضع الصفيحة واتجاه شقّها مع علامة الحائط.','The recess stayed closed. Match the position and notch of the transparency to the wall.'],
  'slide-digits':['لم يفتح الحيّز. اقرأ الأرقام وفق ترتيب نوافذ الصفيحة.','The recess stayed closed. Read the digits in numbered-window order.'],
  'lamp-pattern':['بقي غطاء الصندوق مقفلًا. قارن المصابيح الخمسة بالمخطط.','The lid stayed locked. Compare the five lamps with the diagram.'],
  'tile-order':['بقي الصندوق مغلقًا. قارن ترتيب القطع بالرسم في الدليل.','The box stayed shut. Compare the tiles with the drawing in the manual.']
};
export const solvedText={
  tickets:['انفتح قفل الخزانة. ظهر مفتاح صغير داخلها.','The cabinet opened. A small key is inside.'],
  slide:['تحرّر حيّز الحائط. يمكنك الآن التقاط قطعة جهاز العرض.','The wall recess opened. The projector fitting is within reach.'],
  panel:['أضاء نمط الدارة المطلوب وتحرّر غطاء الصندوق الميكانيكي.','The lamp pattern matched. The mechanical box lid released.'],
  tiles:['انتظمت الفسيفساء وارتفع الغطاء، فكشف مفتاح الخروج.','The mosaic aligned and the lid lifted, revealing the exit key.']
};

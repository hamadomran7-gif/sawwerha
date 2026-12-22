---
description: فحص صحة سريع للمشاريع الثلاثة (درس Boris Cherny 20.1)
---
1. شغّل كل الفحوص من قسم «الفحوص» في CLAUDE.md، ولخّص النتيجة في سطر لكل مشروع.
2. افتح https://api.sawwerha.app/health و https://sawwerha.app و https://mustahaqati.org و https://emtithali.com وتأكد أنها تعمل.
3. نماذج امتثالي هي طريق الدخل، فافحصها حيّة بلا كتابة:
   - من صفحة على emtithali.com في المتصفح المدمج، أرسل POST إلى ‎/api/submit‎ برأس `x-dry-run: 1` لكل نوع: طلب العروض، و`preorder-wa`، و`partner-join`، و`partner-referral`. الحقول الإلزامية في `KINDS` في `emtithali/site/_worker.js`.
   - المطلوب لكل نوع: 200 و`{"success":true,"dry_run":true}`.
   - وافحص نموذج `#wa-form` كاملاً بإضافة الرأس نفسه إلى fetch في الصفحة، ثم احذف ما تركه الفحص في localStorage.
4. اقرأ قسم «المتبقي» في `docs/03-الحالة-والروابط.md` واذكر البنود المفتوحة، وميّز ما يحتاج حمد فقط (دفع أو توقيع أو هوية).
5. اقترح أهم خطوة واحدة لكل مشروع ونفّذها إن لم تحتج حمد.

# agent-config-audit

فاحص للقراءة فقط يجرد ما يشغّل كوداً من إعدادات الوكلاء في المستودع (خطافات `.claude/settings.json` وخوادم `.mcp.json` والإضافات وقواعد السماح وتجاوز الصلاحيات)، والاعتماديات، والأسرار في `settings.local.json`، والأحرف المخفية في `CLAUDE.md`، ويعلّم المشبوه بـ«!!». لا يشغّل شيئاً مما يجده، ولا يتصل بالشبكة، ويحجب قيم الأسرار.

- المصدر: مهارة agent-config-audit لـCole Medin، رخصة MIT (نصها الأصلي في `LICENSE` هنا): https://github.com/coleam00/skills/tree/main/.claude/skills/agent-config-audit
- الملف: `.claude/skills/agent-config-audit/scripts/agent_config_audit.py` عند الـcommit `8c30da9d042935248293eaab22439754f494c006`، منسوخ بلا أي تعديل.
- SHA-256: `949c4d24876c15c4ab7163d5a25ef17c3e5a814b2851da7293e8bc50876fc3da` (git blob ‏`490fda2f7802263b0bac7477ec1e69d3da50788d`). للتحقق: `sha256sum tools/agent-config-audit/agent_config_audit.py`.
- المكتبة القياسية وحدها، Python 3.11 أو أحدث.

## التشغيل

من جذر المستودع، بعد أي تغيير في `.claude/` أو `.mcp.json` أو `package.json` أو `requirements.txt` أو ملفات القفل:

    python3 -I tools/agent-config-audit/agent_config_audit.py .

بلا `--user` ولا `--history`، فهما يقرآن مجلد المنزل وسجلات المحادثات خارج المستودع. و`-I` يمنع Python من تحميل أي ملف من المستودع مكان المكتبة القياسية.

## معنى «!!»

كل سطر يبدأ بـ`!!` علامة مشبوهة مع سببها، مثل: خطاف يجلب كوداً من الشبكة ويشغّله (`pipe-to-shell`)، أو قاعدة سماح واسعة (`broad-allow`)، أو تجاوز للصلاحيات (`bypass-permissions`)، أو سرّ مكتوب في إعداد (`secret-in-config`)، أو بيان اعتماديات بلا ملف قفل (`no-lockfile`)، أو أحرف مخفية (`hidden-characters`). السكربت يخرج بالرمز 0 حتى حين يجد «!!»، فخطوة الفحوص تعدّ أسطرها بنفسها. وغياب «!!» لا يعني الأمان: اقرأ الجرد كله.

## في الفحوص الآلية

خطوة «إعدادات الوكلاء» في `.github/workflows/checks.yml`: بلاغ فقط (`::warning::`) حتى 2026-12-06 شاملاً، ومن 2026-12-07 بتوقيت UTC تُفشل الفحوص عند أي «!!» أو خطأ في السكربت. المراجعة الأسبوعية يوم 6 ديسمبر تبقيها أو تتراجع عنها.

## التراجع

    git revert $(git log --format=%H --diff-filter=A -1 -- tools/agent-config-audit/agent_config_audit.py)

يزيل المجلد وخطوة الفحوص وسطر `CLAUDE.md` معاً، لأنها في commit واحد.

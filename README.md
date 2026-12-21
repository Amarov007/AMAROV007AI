# AMAROV007-AI — دليل أدوات الذكاء الاصطناعي

دليل عربي RTL مبني على Next.js App Router وTypeScript وTailwind. لا يحتاج إلى خادم تطبيقات أو قاعدة بيانات أو أسرار. التصميم والخطوط وشعارات الأدوات محلية. الروابط الخارجية اختيارية لزيارة المواقع الرسمية.

## تشغيل محلي

استخدم Node.js 22 وnpm. من جذر المستودع:

```sh
npm ci
npm run dev
```

افتح http://localhost:3000. لإنتاج نسخة ثابتة مستقلة ومعاينة **مجلد out نفسه**:

```sh
npx next typegen
npm run typecheck
npm run build
npx serve out
```

افتح عنوان HTTP الذي يطبعه serve بدل فتح الملف عبر file://. `npm start` مخصص لمعاينة بيئة التطوير المُدارة وليس جزءاً من نشر Pages. `next.config.ts` يضبط `output: 'export'` عند البناء و`images.unoptimized` ويقرأ `NEXT_PUBLIC_BASE_PATH` عند النشر في مسار فرعي. مثال لمحاكاة بناء المستودع الفرعي على Linux: `NEXT_PUBLIC_BASE_PATH=/AMAROV007-AI npm run build` ثم قدّم محتويات out تحت هذا المسار. لا تضع اسم الفرع في المسار.

## الرفع والنشر على GitHub Pages

1. أنشئ مستودعاً فارغاً باسم `AMAROV007-AI` على GitHub. استبدل USER باسم حسابك ثم نفّذ من الجذر:

```sh
git init -b main
git add .
git status --short
git commit -m 'Publish AMAROV007-AI'
git remote add origin https://github.com/USER/AMAROV007-AI.git
git push -u origin main
```

2. اختر **Settings → Pages → Build and deployment → Source → GitHub Actions**. إذا بدأ أول تشغيل قبل تفعيل Pages، أعد تشغيله من **Actions → Build and deploy AMAROV007-AI → Run workflow** على `main`. بعد ذلك كل دفع إلى `main` يفحص الأنواع ويبني وينشر `out/` تلقائياً. يحدد `configure-pages` مسار المستودع للجذر أو الموقع الفرعي. افتح رابط deploy (عادة `https://USER.github.io/AMAROV007-AI/`). لا تحتاج إلى PAT أو ملف `.env` أو رفع `out/` أو `.nojekyll` لهذه الطريقة.

3. **عند الرفع من المتصفح**: ارفع الملفات والمجلدات الواردة في الشجرة أدناه، لا المجلد الأب ولا ملف ZIP. تحقق خصوصاً من `package.json` و`package-lock.json` و`next.config.ts` و`postcss.config.mjs` و`tsconfig.json` و`src/` و`public/`. إذا تجاهل المتصفح الملفات المخفية، أنشئ `.gitignore` و`.github/workflows/deploy.yml` بالاسم الكامل عبر Add file → Create new file وانسخ محتواهما من المشروع. لا ترفع `.env` أو `node_modules/` أو `.next/`. لا توجد أي ملفات إعداد سرية مطلوبة. يفضل Git لتفادي ضياع الملفات.

## البيانات والسلوك

- `src/catalog.ts` يعرّف Entry وTool والبيانات التحريرية. أضف شعاراً تحت `public/logos/ID.svg` لكل معرّف. رموز الميزات A لواجهة برمجية، M لدعم MCP عبر المنتج أو تكامل، R لمعالجة العربية. عدم وجود الرمز يعني أن الدعم غير مؤكد. الأرقام لفئات الدفع والتصنيف والسرعة والخصوصية فهارس تبدأ بصفر في القوائم المصدّرة.
- الأسعار بالدولار عيّنة إرشادية لخطط أفراد شهرية مختارة وليست تغذية حية أو حصراً لجميع الأسعار. الصفر للنسخة المجانية، وnull للدفع بالاستهلاك؛ فلتر الميزانية يقارن أدنى اشتراك مدرج دون افتراض سعر للاستهلاك. راجع روابط المزوّدين قبل القرارات المالية. حدود السياق بالرموز عندما يُذكر نموذج، والسرعة تقدير نوعي لا قياس معياري. التشغيل المحلي خيار وليس ضماناً لطريقة معالجة كل طلب.
- `src/filter.ts` مصدر موحد للبحث والعدادات واسترجاع الرابط. الاختيارات داخل الفئة بدائل باستثناء القدرات التي يجب تحققها مجتمعة. افصل عبارات الاستبعاد بفاصلة. المفتاح `/` ينقل التركيز إلى البحث. روابط المفضلة والسجل تستعيد العرض على الجهاز نفسه ولا تنقل بيانات المتصفح.
- `src/components.tsx` للبطاقات والمعاينة وحاسبة التكلفة والمقارنة وتنزيل CSV. `src/app/page.tsx` يربط حالات الواجهة والمحرك. يحتفظ المتصفح محلياً بالمفضلة وآخر 20 معاينة. لا تُرسل البيانات إلى خادم. مسار الصحة ثابت ولا يفحص قاعدة البيانات.
- `src/db/` و`drizzle.config.json` من القالب ومخصصان لخادم اختياري منفصل فقط؛ لا تستوردهما في البناء الثابت. لا حاجة إلى تشغيل migrations.
- شعارات الأدوات من [Lobe Icons](https://github.com/lobehub/lobe-icons) بترخيص MIT (انظر `LOGOS-LICENSE.txt`). العلامات لأصحابها. الخطوط عبر Fontsource، وأيقونات الواجهة من Lucide.

## شجرة المستودع الكاملة

الملفات المتولدة والتبعيات والأسرار مستثناة. كل الشيفرة في هذه الملفات مباشرة.

```text
.github/workflows/deploy.yml
public/atlas.webp
public/logos/adobefirefly.svg
public/logos/assemblyai.svg
public/logos/brave.svg
public/logos/capcut.svg
public/logos/claude.svg
public/logos/claudecode.svg
public/logos/cline.svg
public/logos/clipdrop.svg
public/logos/comfyui.svg
public/logos/copilot.svg
public/logos/coqui.svg
public/logos/cursor.svg
public/logos/deepl.svg
public/logos/deepseek.svg
public/logos/dify.svg
public/logos/dreammachine.svg
public/logos/elevenlabs.svg
public/logos/exa.svg
public/logos/figma.svg
public/logos/firecrawl.svg
public/logos/fishaudio.svg
public/logos/flux.svg
public/logos/gemini.svg
public/logos/geminicli.svg
public/logos/githubcopilot.svg
public/logos/grok.svg
public/logos/groq.svg
public/logos/huggingface.svg
public/logos/ideogram.svg
public/logos/kagi.svg
public/logos/kling.svg
public/logos/krea.svg
public/logos/lmstudio.svg
public/logos/lovable.svg
public/logos/make.svg
public/logos/manus.svg
public/logos/metaai.svg
public/logos/midjourney.svg
public/logos/mistral.svg
public/logos/monica.svg
public/logos/n8n.svg
public/logos/notebooklm.svg
public/logos/notion.svg
public/logos/novelai.svg
public/logos/obsidian.svg
public/logos/ollama.svg
public/logos/openai.svg
public/logos/openrouter.svg
public/logos/perplexity.svg
public/logos/pika.svg
public/logos/poe.svg
public/logos/qwen.svg
public/logos/recraft.svg
public/logos/replit.svg
public/logos/runway.svg
public/logos/sora.svg
public/logos/suno.svg
public/logos/tavily.svg
public/logos/udio.svg
public/logos/v0.svg
public/logos/vidu.svg
public/logos/windsurf.svg
public/logos/youmind.svg
public/logos/zapier.svg
src/app/api/health/route.ts
src/app/globals.css
src/app/layout.tsx
src/app/page.tsx
src/catalog.ts
src/components.tsx
src/db/index.ts
src/db/schema.ts
src/filter.ts
.gitignore
LOGOS-LICENSE.txt
README.md
drizzle.config.json
eslint.config.mjs
next.config.ts
package-lock.json
package.json
postcss.config.mjs
tsconfig.json
```

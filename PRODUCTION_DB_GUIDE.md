# MONGER: Байнгын Өгөгдлийн Сан (PostgreSQL) & Домэйн Тохиргооны Гарын Авлага

Render-ийн үнэгүй хувилбар дээр SQLite файл (`monger.db`) сервер унтаж асах үед шинэчлэгддэг тул бодит бизнес эхлүүлэхдээ **үнэгүй байнгын PostgreSQL бааз** холбох хэрэгтэй.

---

## 1. Үнэгүй PostgreSQL Бааз Холбох (Neon эсвэл Supabase — 3 минут)

1. **[neon.tech](https://neon.tech)** (эсвэл **[supabase.com](https://supabase.com)**) руу орж үнэгүй бүртгүүлнэ.
2. Шинэ проект үүсгээд **Connection String (PostgreSQL URL)**-ээ хуулж авна:
   - Жишээ: `postgresql://user:password@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
3. **[Render Dashboard](https://dashboard.render.com)** -> өөрийн `monger-backend` сервис рүү орно.
4. Зүүн цэснээс **Environment** руу ороод **Add Environment Variable** дарна:
   - **Key:** `DATABASE_URL`
   - **Value:** Хуулж авсан PostgreSQL URL-аа тавина
   - Мөн нэмэлтээр:
     - **Key:** `USE_SQLITE_FALLBACK` -> **Value:** `false`
     - **Key:** `SECRET_KEY` -> урт нууц түлхүүр бичнэ
5. **Save Changes** дарахад Render автоматаар дахин асч, хүснэгтүүд болон Улаанбаатарын 10 газар, 4 хэлтэй QR цэсүүдийг PostgreSQL рүү шууд үүсгэнэ.

> Тэмдэглэл: Код нь `postgres://` гэж эхэлсэн URL-ийг ч автоматаар `postgresql://` болгон хөрвүүлдэг тул ямар ч алдаа гарахгүй.

---

## 2. Албан Ёсны Домэйн (`monger.mn`) Холбох

1. **Datacom.mn** эсвэл **ITZone**-оос `monger.mn` домэйн худалдаж авна (~35,000₮/жил).
2. **[Vercel Dashboard](https://vercel.com)** -> `monger` төсөл -> **Settings** -> **Domains** хэсэгт орно.
3. `monger.mn` болон `www.monger.mn` гэж нэмнэ.
4. Vercel-ээс өгөх DNS бичлэгүүдийг Datacom-ийн DNS тохиргоонд оруулна:
   - `A` бичлэг (`@`): `76.76.21.21`
   - `CNAME` бичлэг (`www`): `cname.vercel-dns.com`
5. 5–30 минутын дотор SSL сертификат автоматаар асч, `https://monger.mn` шууд ажиллана!

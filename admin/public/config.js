/* استابِ پیکربندی runtime (توسعهٔ محلی).
 *
 * در پروداکشن، entrypoint کانتینر این فایل را با مقادیر واقعیِ env بازنویسی
 * می‌کند (نگاه کنید به docker/40-config-js.sh). نگه‌داشتن یک __ENV__ خالی در
 * dev باعث می‌شود getEnv() به import.meta.env (از .env) fallback کند و تگ
 * <script src="/config.js"> در dev خطای 404 ندهد. */
window.__ENV__ = {}

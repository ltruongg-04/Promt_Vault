export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-screen bg-white dark:bg-slate-950">
      <h1 className="text-6xl font-bold text-slate-300 dark:text-slate-700">
        404
      </h1>
      <p className="text-xl text-slate-600 dark:text-slate-400 mt-4">
        Trang không tồn tại
      </p>
      <a
        href="/"
        className="mt-6 px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
      >
        Về trang chủ
      </a>
    </main>
  );
}

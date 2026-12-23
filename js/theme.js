(() => {
  const KEY = "edubiaya:tema";
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  let theme = prefersDark ? "dark" : "light";

  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "light") theme = saved;
  } catch (error) {
    // localStorage bisa diblokir; pakai preferensi sistem untuk sesi ini.
  }

  document.documentElement.dataset.theme = theme;
})();

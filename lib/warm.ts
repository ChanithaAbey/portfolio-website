/** Give upcoming print plates a screen to decode before their scroll animation begins. */
export function warmNearbyPictures() {
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const img = entry.target as HTMLImageElement;
      observer.unobserve(img);
      img.loading = "eager";
      void img.decode().catch(() => {});
    }
  }, { rootMargin: "100% 0px" });
  document.querySelectorAll(".home img[loading=lazy], .colophon img[loading=lazy]").forEach((img) => observer.observe(img));
  return () => observer.disconnect();
}

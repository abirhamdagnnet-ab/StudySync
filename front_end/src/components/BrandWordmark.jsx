function BrandWordmark({ className = "", variant = "default" }) {
  const studyColor = variant === "inverse" ? "text-white" : "text-slate-950";
  const syncColor = variant === "inverse" ? "text-cyan-200" : "text-indigo-700";

  return (
    <span className={`font-extrabold tracking-tight ${className}`}>
      <span className={studyColor}>Study</span>
      <span className={syncColor}>Sync</span>
    </span>
  );
}

export default BrandWordmark;

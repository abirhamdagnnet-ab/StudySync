function Card({ children, className = "", ...props }) {
  return (
    <section className={`rounded-xl border border-slate-200/80 bg-white shadow-sm ${className}`} {...props}>
      {children}
    </section>
  );
}

export default Card;

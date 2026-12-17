
function PageHeader({ title, subtitle, eyebrow = "CRAFTORA" }) {
  return (
    <section className="page-header">
      <span className="section-eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </section>
  );
}

export default PageHeader;

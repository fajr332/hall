const steps = [
  { number: "١", title: "اكتشف مشكلة", description: "تجول بين المشاكل، ودور على اللي يشبه اهتمامك" },
  { number: "٢", title: "استلهم فكرة", description: "خذ المشكلة كنقطة بداية، وخل إبداعك يكمل" },
  { number: "٣", title: "ابدأ بطريقتك", description: "مشروع تخرج، هاكاثون، أو فكرة تصنع فرق" },
];

export function HowItWorks() {
  return (
    <section className="how-section" aria-labelledby="how-title">
      <div className="page-shell">
        <h2 className="how-heading" id="how-title">كيف تعمل؟ بكل بساطة</h2>
        <div className="steps">
          {steps.map((step) => (
            <div className="step" key={step.number}>
              <div className="step-art">{step.number}</div>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
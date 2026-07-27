import { useMemo, useState } from "react";
import "./App.css";
import IntroCanvas from "./IntroCanvas";

const initialRisks = [
  { id: 1, title: "Bilgi aktarımının yetersiz olması", level: "high", score: 16, description: "Departmanlar arasında güncel bilgi akışı sağlanamıyor." },
  { id: 2, title: "Kritik verilerin yedeklenmemesi", level: "critical", score: 20, description: "Merkezi ve otomatik yedekleme süreci bulunmuyor." },
  { id: 3, title: "Müşteri taleplerinin gecikmesi", level: "high", score: 18, description: "Talepler ortak bir önceliklendirme sistemine göre işlenmiyor." },
  { id: 4, title: "Tek tedarikçiye bağımlılık", level: "medium", score: 12, description: "Kritik girdilerin büyük bölümü tek kaynaktan sağlanıyor." },
];

const levelNames = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
  critical: "Kritik",
};

export default function App() {
  const [risks, setRisks] = useState(initialRisks);
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState("medium");

  const summary = useMemo(() => ({
    total: risks.length,
    critical: risks.filter((risk) => risk.level === "critical").length,
    high: risks.filter((risk) => risk.level === "high").length,
    other: risks.filter((risk) => !["critical", "high"].includes(risk.level)).length,
  }), [risks]);

  function addRisk(event) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const scores = { low: 4, medium: 9, high: 15, critical: 20 };
    setRisks((current) => [
      ...current,
      {
        id: Date.now(),
        title: title.trim(),
        description: description.trim(),
        level,
        score: scores[level],
      },
    ]);

    setTitle("");
    setDescription("");
    setLevel("medium");
  }

  return (
    <div className="app">
      <IntroCanvas />

      <header className="header">
        <div className="brand">KARYA</div>
        <nav>
          <a href="#risks">Riskler</a>
          <a href="#matrix">Matris</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-karya">KARYA</div>
          <h1>Riskler görünür olduğunda, <em>yönetilebilir.</em></h1>
          <p>Kurumsal riskleri tek bir görünümde tanımlayın, sınıflandırın ve takip edin.</p>
          <a className="hero-button" href="#risks">Riskleri görüntüle</a>
        </section>

        <section className="summary">
          <article><span>Toplam</span><strong>{summary.total}</strong></article>
          <article><span>Kritik</span><strong>{summary.critical}</strong></article>
          <article><span>Yüksek</span><strong>{summary.high}</strong></article>
          <article><span>Diğer</span><strong>{summary.other}</strong></article>
        </section>

        <section className="section" id="risks">
          <div className="section-heading">
            <span>Risk envanteri</span>
            <h2>Tanımlanan riskler.</h2>
          </div>

          <div className="risk-cloud">
            {risks.map((risk) => (
              <button
                key={risk.id}
                className={`risk-bubble ${risk.level} ${activeId === risk.id ? "active" : ""}`}
                onClick={() => setActiveId(activeId === risk.id ? null : risk.id)}
              >
                <strong>{risk.title}</strong>
                <span>{levelNames[risk.level]} · {risk.score}</span>
                {activeId === risk.id && <p>{risk.description}</p>}
              </button>
            ))}
          </div>
        </section>

        <section className="section" id="matrix">
          <div className="section-heading">
            <span>Kurumsal risk matrisi</span>
            <h2>Önem seviyeleri.</h2>
          </div>

          <div className="matrix">
            {["low", "medium", "high", "critical"].map((item) => (
              <article key={item} className={`matrix-card ${item}`}>
                <span>{levelNames[item]}</span>
                <strong>{risks.filter((risk) => risk.level === item).length}</strong>
                <p>kayıt</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <form className="form" onSubmit={addRisk}>
            <div className="section-heading">
              <span>Yeni kayıt</span>
              <h2>Yeni bir risk tanımlayın.</h2>
            </div>

            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Risk başlığı"
            />

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Risk açıklaması"
              rows="4"
            />

            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              <option value="low">Düşük</option>
              <option value="medium">Orta</option>
              <option value="high">Yüksek</option>
              <option value="critical">Kritik</option>
            </select>

            <button type="submit">Riski ekle</button>
          </form>
        </section>
      </main>
    </div>
  );
}

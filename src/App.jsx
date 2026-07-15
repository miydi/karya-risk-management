import { Fragment, useEffect, useState } from 'react'
import './App.css'

const DEPARTMENTS = [
  'Genel Yönetim',
  'Operasyon',
  'Bilgi Teknolojileri',
  'İnsan Kaynakları',
  'Finans',
  'Satış ve Pazarlama',
  'Müşteri Hizmetleri',
  'Üretim',
  'Kalite Yönetimi',
  'Tedarik Zinciri',
]

const CATEGORIES = [
  'Operasyonel',
  'Finansal',
  'Teknolojik',
  'Siber Güvenlik',
  'İnsan Kaynakları',
  'İletişim',
  'Müşteri Deneyimi',
  'Tedarik Zinciri',
  'Kalite',
  'Mevzuat',
]

const STATUSES = [
  'Açık',
  'Değerlendiriliyor',
  'Aksiyon Planlandı',
  'Uygulanıyor',
  'Çözüldü',
]

const CATEGORY_MAP = {
  Teknik: 'Teknolojik',
  Zaman: 'Operasyonel',
  Finans: 'Finansal',
  Güvenlik: 'Siber Güvenlik',
  'İnsan Kaynağı': 'İnsan Kaynakları',
  'Günlük Yaşam': 'Operasyonel',
  'İş Hayatı': 'Operasyonel',
  Eğitim: 'Operasyonel',
  Sağlık: 'İnsan Kaynakları',
  İletişim: 'İletişim',
  'Dijital Güvenlik': 'Siber Güvenlik',
  Ulaşım: 'Operasyonel',
  Diğer: 'Operasyonel',
}

function getRiskLevel(score) {
  if (score >= 17) return 'Kritik'
  if (score >= 10) return 'Yüksek'
  if (score >= 5) return 'Orta'
  return 'Düşük'
}

function getLevelClass(level) {
  const classes = {
    Düşük: 'low',
    Orta: 'medium',
    Yüksek: 'high',
    Kritik: 'critical',
  }

  return classes[level] || 'low'
}

function getStatusClass(status) {
  const classes = {
    Açık: 'open',
    Değerlendiriliyor: 'review',
    'Aksiyon Planlandı': 'planned',
    Uygulanıyor: 'progress',
    Çözüldü: 'resolved',
  }

  return classes[status] || 'open'
}

function normalizeRisk(risk) {
  const probability = Number(risk.probability) || 1
  const impact = Number(risk.impact) || 1
  const score = probability * impact

  return {
    id: risk.id || Date.now() + Math.random(),
    issueTitle:
      risk.issueTitle ||
      risk.title ||
      'Başlığı belirtilmemiş sorun',
    department: risk.department || 'Genel Yönetim',
    issueDescription:
      risk.issueDescription ||
      'Sorunun ayrıntılı açıklaması henüz eklenmemiştir.',
    riskDescription:
      risk.riskDescription ||
      risk.title ||
      'Oluşabilecek risk henüz açıklanmamıştır.',
    category:
      CATEGORY_MAP[risk.category] ||
      risk.category ||
      'Operasyonel',
    probability,
    impact,
    score,
    level: getRiskLevel(score),
    actionPlan:
      risk.actionPlan ||
      'Önerilen aksiyon planı henüz belirlenmemiştir.',
    responsibleUnit:
      risk.responsibleUnit ||
      risk.department ||
      'İlgili Birim',
    targetDate: risk.targetDate || '',
    status: STATUSES.includes(risk.status)
      ? risk.status
      : risk.status === 'İzleniyor'
        ? 'Değerlendiriliyor'
        : 'Açık',
    createdAt: risk.createdAt || new Date().toISOString(),
  }
}

function formatDate(dateValue) {
  if (!dateValue) return 'Belirtilmedi'

  return new Intl.DateTimeFormat('tr-TR').format(
    new Date(`${dateValue}T00:00:00`)
  )
}

function App() {
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [risks, setRisks] = useState(() => {
    try {
      const karyaRisks = localStorage.getItem('karyaRisks')

      if (karyaRisks) {
        const parsedRisks = JSON.parse(karyaRisks)

        return Array.isArray(parsedRisks)
          ? parsedRisks.map(normalizeRisk)
          : []
      }

      const oldRisks = localStorage.getItem('riskLabRisks')

      if (oldRisks) {
        const parsedOldRisks = JSON.parse(oldRisks)

        return Array.isArray(parsedOldRisks)
          ? parsedOldRisks.map(normalizeRisk)
          : []
      }

      return []
    } catch {
      return []
    }
  })

  const [issueTitle, setIssueTitle] = useState('')
  const [department, setDepartment] = useState('Genel Yönetim')
  const [issueDescription, setIssueDescription] = useState('')
  const [riskDescription, setRiskDescription] = useState('')
  const [category, setCategory] = useState('Operasyonel')
  const [probability, setProbability] = useState(1)
  const [impact, setImpact] = useState(1)
  const [actionPlan, setActionPlan] = useState('')
  const [responsibleUnit, setResponsibleUnit] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [status, setStatus] = useState('Açık')

  const [statusFilter, setStatusFilter] = useState('Tümü')
  const [categoryFilter, setCategoryFilter] = useState('Tümü')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    localStorage.setItem('karyaRisks', JSON.stringify(risks))
  }, [risks])

  function resetForm() {
    setIssueTitle('')
    setDepartment('Genel Yönetim')
    setIssueDescription('')
    setRiskDescription('')
    setCategory('Operasyonel')
    setProbability(1)
    setImpact(1)
    setActionPlan('')
    setResponsibleUnit('')
    setTargetDate('')
    setStatus('Açık')
    setEditingId(null)
    setFormOpen(false)
  }

  function scrollToForm() {
    setTimeout(() => {
      document
        .getElementById('risk-form')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  function openNewRiskForm() {
    resetForm()
    setFormOpen(true)
    scrollToForm()
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (issueTitle.trim() === '') {
      alert('Lütfen sorun başlığını girin.')
      return
    }

    if (riskDescription.trim() === '') {
      alert('Lütfen oluşabilecek riski açıklayın.')
      return
    }

    if (actionPlan.trim() === '') {
      alert('Lütfen önerilen aksiyon planını girin.')
      return
    }

    const numericProbability = Number(probability)
    const numericImpact = Number(impact)
    const score = numericProbability * numericImpact

    const riskData = {
      issueTitle: issueTitle.trim(),
      department,
      issueDescription: issueDescription.trim(),
      riskDescription: riskDescription.trim(),
      category,
      probability: numericProbability,
      impact: numericImpact,
      score,
      level: getRiskLevel(score),
      actionPlan: actionPlan.trim(),
      responsibleUnit: responsibleUnit.trim() || department,
      targetDate,
      status,
    }

    if (editingId !== null) {
      setRisks((currentRisks) =>
        currentRisks.map((risk) =>
          risk.id === editingId
            ? {
                ...risk,
                ...riskData,
              }
            : risk
        )
      )
    } else {
      const newRisk = {
        id: Date.now(),
        ...riskData,
        createdAt: new Date().toISOString(),
      }

      setRisks((currentRisks) => [...currentRisks, newRisk])
    }

    resetForm()
  }

  function handleEdit(risk) {
    setIssueTitle(risk.issueTitle)
    setDepartment(risk.department)
    setIssueDescription(risk.issueDescription)
    setRiskDescription(risk.riskDescription)
    setCategory(risk.category)
    setProbability(risk.probability)
    setImpact(risk.impact)
    setActionPlan(risk.actionPlan)
    setResponsibleUnit(risk.responsibleUnit)
    setTargetDate(risk.targetDate)
    setStatus(risk.status)
    setEditingId(risk.id)
    setFormOpen(true)
    scrollToForm()
  }

  function handleDelete(id) {
    const shouldDelete = window.confirm(
      'Bu risk kaydını silmek istediğinize emin misiniz?'
    )

    if (!shouldDelete) return

    setRisks((currentRisks) =>
      currentRisks.filter((risk) => risk.id !== id)
    )
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const criticalRiskCount = risks.filter(
    (risk) => risk.level === 'Kritik'
  ).length

  const solvedRiskCount = risks.filter(
    (risk) => risk.status === 'Çözüldü'
  ).length

  const overdueRiskCount = risks.filter((risk) => {
    if (!risk.targetDate || risk.status === 'Çözüldü') {
      return false
    }

    const target = new Date(`${risk.targetDate}T00:00:00`)

    return target < today
  }).length

  const filteredRisks = risks.filter((risk) => {
    const matchesStatus =
      statusFilter === 'Tümü'
        ? true
        : statusFilter === 'Kritik'
          ? risk.level === 'Kritik'
          : risk.status === statusFilter

    const matchesCategory =
      categoryFilter === 'Tümü'
        ? true
        : risk.category === categoryFilter

    const searchableText = [
      risk.issueTitle,
      risk.issueDescription,
      risk.riskDescription,
      risk.department,
      risk.category,
      risk.actionPlan,
      risk.responsibleUnit,
    ]
      .join(' ')
      .toLocaleLowerCase('tr-TR')

    const matchesSearch = searchableText.includes(
      searchTerm.trim().toLocaleLowerCase('tr-TR')
    )

    return matchesStatus && matchesCategory && matchesSearch
  })

  const impactValues = [1, 2, 3, 4, 5]
  const probabilityValues = [5, 4, 3, 2, 1]

  function getRisksForCell(probabilityValue, impactValue) {
    return risks.filter(
      (risk) =>
        Number(risk.probability) === probabilityValue &&
        Number(risk.impact) === impactValue
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="navbar-logo">KARYA</span>

          <span className="navbar-subtitle">
            Kurumsal Aksiyon ve Risk Yönetim Aracı
          </span>
        </div>

        <div className="navbar-links">
          <a href="#risk-list">Riskler</a>
          <a href="#risk-matrix">Risk Matrisi</a>

          <button
            type="button"
            className="navbar-button"
            onClick={openNewRiskForm}
          >
            Yeni Kayıt
          </button>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-content">
          <p className="brand">KARYA</p>

          <p className="brand-description">
            Kurumsal Aksiyon ve Risk Yönetim Aracı
          </p>

          <h1>Riskleri analiz edin, aksiyonları yönetin.</h1>

          <p className="description">
            Kurumsal süreçlerde tespit edilen sorunları kayıt altına
            alın, oluşturdukları riskleri değerlendirin ve iyileştirici
            aksiyonları tek platform üzerinden takip edin.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={openNewRiskForm}
          >
            Yeni Risk Kaydı Oluştur
          </button>
        </div>
      </header>

      <section className="showcase-section">
        <article className="showcase-card showcase-purple">
          <span className="showcase-number">01</span>

          <h3>Sorunu Tanımlayın</h3>

          <p>
            Kurumsal süreçlerde ortaya çıkan sorunları departman,
            kategori ve açıklama bilgileriyle kayıt altına alın.
          </p>
        </article>

        <article className="showcase-card showcase-cream">
          <span className="showcase-number">02</span>

          <h3>Riski Analiz Edin</h3>

          <p>
            Olasılık ve etki değerleri üzerinden risk puanını ve
            öncelik seviyesini otomatik olarak hesaplayın.
          </p>
        </article>

        <article className="showcase-card showcase-green">
          <span className="showcase-number">03</span>

          <h3>Aksiyonu Yönetin</h3>

          <p>
            Sorumlu birim, hedef tarih ve aksiyon planı üzerinden
            iyileştirme sürecini uçtan uca takip edin.
          </p>
        </article>
      </section>

      <main className="dashboard">
        <article className="summary-card">
          <span>Toplam Risk Kaydı</span>
          <strong>{risks.length}</strong>
          <small>Sistemde kayıtlı tüm riskler</small>
        </article>

        <article className="summary-card">
          <span>Kritik Risk</span>
          <strong>{criticalRiskCount}</strong>
          <small>Acil aksiyon gerektiren kayıtlar</small>
        </article>

        <article className="summary-card">
          <span>Çözülen Risk</span>
          <strong>{solvedRiskCount}</strong>
          <small>Başarıyla tamamlanan aksiyonlar</small>
        </article>

        <article className="summary-card">
          <span>Geciken Aksiyon</span>
          <strong>{overdueRiskCount}</strong>
          <small>Hedef tarihi geçmiş kayıtlar</small>
        </article>
      </main>

      {formOpen && (
        <section className="form-section" id="risk-form">
          <div className="section-heading">
            <p className="section-eyebrow">Kayıt Yönetimi</p>

            <h2>
              {editingId !== null
                ? 'Risk Kaydını Güncelle'
                : 'Yeni Risk Kaydı'}
            </h2>

            <p>
              Sorunu, oluşturduğu riski ve önerilen aksiyon planını
              eksiksiz girin.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="full-width">
                Sorun Başlığı
                <input
                  type="text"
                  placeholder="Örneğin: Departmanlar arası bilgi aktarımının yetersiz olması"
                  value={issueTitle}
                  onChange={(event) =>
                    setIssueTitle(event.target.value)
                  }
                />
              </label>

              <label>
                Departman
                <select
                  value={department}
                  onChange={(event) =>
                    setDepartment(event.target.value)
                  }
                >
                  {DEPARTMENTS.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Risk Kategorisi
                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value)
                  }
                >
                  {CATEGORIES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="full-width">
                Sorunun Açıklaması
                <textarea
                  rows="3"
                  placeholder="Tespit edilen sorunun mevcut durumu ve süreç üzerindeki etkisi..."
                  value={issueDescription}
                  onChange={(event) =>
                    setIssueDescription(event.target.value)
                  }
                />
              </label>

              <label className="full-width">
                Oluşabilecek Risk
                <textarea
                  rows="3"
                  placeholder="Sorunun devam etmesi hâlinde ortaya çıkabilecek risk..."
                  value={riskDescription}
                  onChange={(event) =>
                    setRiskDescription(event.target.value)
                  }
                />
              </label>

              <label>
                Gerçekleşme Olasılığı
                <select
                  value={probability}
                  onChange={(event) =>
                    setProbability(event.target.value)
                  }
                >
                  <option value="1">1 - Çok Düşük</option>
                  <option value="2">2 - Düşük</option>
                  <option value="3">3 - Orta</option>
                  <option value="4">4 - Yüksek</option>
                  <option value="5">5 - Çok Yüksek</option>
                </select>
              </label>

              <label>
                Risk Etkisi
                <select
                  value={impact}
                  onChange={(event) =>
                    setImpact(event.target.value)
                  }
                >
                  <option value="1">1 - Çok Düşük</option>
                  <option value="2">2 - Düşük</option>
                  <option value="3">3 - Orta</option>
                  <option value="4">4 - Yüksek</option>
                  <option value="5">5 - Çok Yüksek</option>
                </select>
              </label>

              <label className="full-width">
                Önerilen Aksiyon Planı
                <textarea
                  rows="4"
                  placeholder="Riski azaltmak veya ortadan kaldırmak için önerilen aksiyonlar..."
                  value={actionPlan}
                  onChange={(event) =>
                    setActionPlan(event.target.value)
                  }
                />
              </label>

              <label>
                Sorumlu Birim
                <input
                  type="text"
                  placeholder="Örneğin: Operasyon Yönetimi"
                  value={responsibleUnit}
                  onChange={(event) =>
                    setResponsibleUnit(event.target.value)
                  }
                />
              </label>

              <label>
                Hedef Çözüm Tarihi
                <input
                  type="date"
                  value={targetDate}
                  onChange={(event) =>
                    setTargetDate(event.target.value)
                  }
                />
              </label>

              <label className="full-width">
                Durum
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value)
                  }
                >
                  {STATUSES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-buttons">
              <button type="submit" className="primary-button">
                {editingId !== null
                  ? 'Değişiklikleri Kaydet'
                  : 'Risk Kaydını Oluştur'}
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Vazgeç
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="risk-list" id="risk-list">
        <div className="risk-list-header">
          <div>
            <p className="section-eyebrow">Risk Envanteri</p>
            <h2>Kurumsal Risk Kayıtları</h2>
          </div>

          <div className="risk-tools">
            <input
              type="text"
              className="search-input"
              placeholder="Sorun, departman veya aksiyon ara..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option>Tümü</option>

              {STATUSES.map((item) => (
                <option key={item}>{item}</option>
              ))}

              <option>Kritik</option>
            </select>

            <select
              className="filter-select"
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option>Tümü</option>

              {CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredRisks.length === 0 ? (
          <p className="empty-message">
            {risks.length === 0
              ? 'Henüz sisteme risk kaydı eklenmedi.'
              : 'Arama veya filtrelerle eşleşen kayıt bulunamadı.'}
          </p>
        ) : (
          <div className="risk-card-list">
            {filteredRisks.map((risk) => (
              <article className="risk-card" key={risk.id}>
                <div className="risk-card-top">
                  <div>
                    <div className="risk-meta">
                      <span>{risk.department}</span>
                      <span>{risk.category}</span>

                      <span
                        className={`status-badge status-${getStatusClass(
                          risk.status
                        )}`}
                      >
                        {risk.status}
                      </span>
                    </div>

                    <h3>{risk.issueTitle}</h3>
                  </div>

                  <div className="risk-score-area">
                    <strong
                      className={`risk-level level-${getLevelClass(
                        risk.level
                      )}`}
                    >
                      {risk.level}
                    </strong>

                    <span className="score-number">
                      {risk.score}
                    </span>
                  </div>
                </div>

                <div className="risk-content-grid">
                  <div className="detail-block">
                    <h4>Tespit Edilen Sorun</h4>
                    <p>{risk.issueDescription}</p>
                  </div>

                  <div className="detail-block">
                    <h4>Oluşabilecek Risk</h4>
                    <p>{risk.riskDescription}</p>
                  </div>

                  <div className="detail-block action-block">
                    <h4>Önerilen Aksiyon</h4>
                    <p>{risk.actionPlan}</p>
                  </div>
                </div>

                <div className="risk-card-footer">
                  <div className="risk-stat">
                    <span>Olasılık</span>
                    <strong>{risk.probability}/5</strong>
                  </div>

                  <div className="risk-stat">
                    <span>Etki</span>
                    <strong>{risk.impact}/5</strong>
                  </div>

                  <div className="risk-stat">
                    <span>Sorumlu Birim</span>
                    <strong>{risk.responsibleUnit}</strong>
                  </div>

                  <div className="risk-stat">
                    <span>Hedef Tarih</span>
                    <strong>{formatDate(risk.targetDate)}</strong>
                  </div>

                  <div className="card-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => handleEdit(risk)}
                    >
                      Düzenle
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(risk.id)}
                    >
                      Sil
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section
        className="matrix-section"
        id="risk-matrix"
      >
        <div className="matrix-header">
          <p className="section-eyebrow">Risk Haritası</p>

          <h2>5×5 Kurumsal Risk Matrisi</h2>

          <p>
            Riskler, gerçekleşme olasılığı ve şirket üzerindeki
            etkisine göre matriste konumlandırılır.
          </p>
        </div>

        <div className="matrix-wrapper">
          <div className="risk-matrix">
            <div className="matrix-corner">
              Olasılık / Etki
            </div>

            {impactValues.map((impactValue) => (
              <div
                className="matrix-axis-label"
                key={`impact-${impactValue}`}
              >
                Etki {impactValue}
              </div>
            ))}

            {probabilityValues.map((probabilityValue) => (
              <Fragment key={`row-${probabilityValue}`}>
                <div className="matrix-axis-label">
                  Olasılık {probabilityValue}
                </div>

                {impactValues.map((impactValue) => {
                  const score =
                    probabilityValue * impactValue

                  const level = getRiskLevel(score)

                  const cellRisks = getRisksForCell(
                    probabilityValue,
                    impactValue
                  )

                  return (
                    <div
                      key={`${probabilityValue}-${impactValue}`}
                      className={`matrix-cell matrix-${getLevelClass(
                        level
                      )}`}
                    >
                      <span className="matrix-score">
                        {score}
                      </span>

                      {cellRisks.map((risk) => (
                        <span
                          className="matrix-risk-name"
                          key={risk.id}
                        >
                          {risk.issueTitle}
                        </span>
                      ))}
                    </div>
                  )
                })}
              </Fragment>
            ))}
          </div>
        </div>

        <div className="matrix-legend">
          <span className="legend-item legend-low">
            Düşük
          </span>

          <span className="legend-item legend-medium">
            Orta
          </span>

          <span className="legend-item legend-high">
            Yüksek
          </span>

          <span className="legend-item legend-critical">
            Kritik
          </span>
        </div>
      </section>

      <footer className="footer">
        <strong>KARYA</strong>

        <span>
          Kurumsal Aksiyon ve Risk Yönetim Aracı
        </span>
      </footer>
    </div>
  )
}

export default App
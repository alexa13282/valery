"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, Compass, MapPin, Sparkles, Sun, X } from "lucide-react";

const MAP_URL = "https://yandex.by/maps/org/zezet_charter/125011235670/?ll=27.336516%2C53.951941&mode=search&sll=27.360381%2C53.947497&text=robinson%20club&z=12.8";
const sunsetAt = new Date("2026-08-31T20:05:00+03:00").getTime();
const steps = ["Привет", "Попытка №2", "Закат", "План", "Дресс-код", "Выбор", "Ответ"];

function Countdown() {
  const [left, setLeft] = useState(() => Math.max(0, sunsetAt - Date.now()));
  useEffect(() => { const timer = window.setInterval(() => setLeft(Math.max(0, sunsetAt - Date.now())), 1000); return () => window.clearInterval(timer); }, []);
  const parts = useMemo(() => { const total = Math.floor(left / 1000); return [
    { value: Math.floor(total / 86400), label: "дней" }, { value: Math.floor((total % 86400) / 3600), label: "часов" },
    { value: Math.floor((total % 3600) / 60), label: "минут" }, { value: total % 60, label: "секунд" },
  ]; }, [left]);
  if (!left) return <div className="sunset-now">Самое время ловить закат ✨</div>;
  return <div className="countdown" aria-label="Отсчёт до заката">{parts.map((part) => <div className="countdown-unit" key={part.label}><strong>{String(part.value).padStart(2, "0")}</strong><span>{part.label}</span></div>)}</div>;
}

const trackingEndpoint = import.meta.env.VITE_TRACKING_ENDPOINT as string | undefined;
const asset = (name: string) => `${import.meta.env.BASE_URL}${name}`;

function track(event: string) {
  if (!trackingEndpoint) return;
  fetch(trackingEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guest: "Лера", event }),
    keepalive: true,
  }).catch(() => undefined);
}

export default function App() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [boat, setBoat] = useState<"car" | "tor">("car");
  const [accepted, setAccepted] = useState(false);
  const [runaway, setRunaway] = useState({ x: 0, y: 0 });
  const [noAttempts, setNoAttempts] = useState(0);
  const viewSent = useRef(false);

  useEffect(() => { if (viewSent.current) return; viewSent.current = true; track("opened"); }, []);
  const go = (next: number) => { setDirection(next > step ? "next" : "prev"); setStep(Math.max(0, Math.min(steps.length - 1, next))); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const escape = () => { setNoAttempts((n) => n + 1); setRunaway({ x: Math.round((Math.random() * 2 - 1) * Math.min(130, window.innerWidth * .28)), y: Math.round((Math.random() * 2 - 1) * 105) }); };
  const accept = () => { setAccepted(true); track(`accepted:${boat}`); };

  return <main className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <div className="eyebrow"><span>31 августа</span><i/><span>Минское море</span></div>
      <div className="progress" aria-label={`Экран ${step + 1} из ${steps.length}`}>{steps.map((label, index) => <button key={label} className={index === step ? "active" : index < step ? "done" : ""} onClick={() => go(index)} aria-label={label}>{index < step ? <Check size={11}/> : index + 1}</button>)}</div>
    </header>

    <section className={`story-card slide-${direction}`} key={step}>
      {step === 0 && <div className="chapter centered">
        <div className="icon-orbit"><Sparkles size={34}/></div><p className="kicker">Начнём с самого важного</p>
        <h1>Валерия Витальевна, как ваше самочувствие?</h1>
        <p className="lead">Очень надеюсь, что температура отступила, силы вернулись и завтра ты будешь чувствовать себя хорошо.</p>
        <div className="soft-note">Береги себя сегодня. Завтра у нас планы 🌙</div>
      </div>}

      {step === 1 && <div className="chapter centered">
        <div className="attempt">ПОПЫТКА <b>№2</b></div><h1>У меня к тебе снова одно предложение…</h1>
        <p className="lead">Кажется, первая попытка была лишь красивым прологом. Поэтому приглашаю тебя завтра в одно место.</p>
        <div className="date-ticket"><span>ПОНЕДЕЛЬНИК</span><strong>31</strong><span>АВГУСТА</span></div>
        <p className="tiny-joke">Да, я настойчивый 😌</p>
      </div>}

      {step === 2 && <div className="chapter sunset-chapter">
        <div className="sun-visual"><div className="sun-disc"/><div className="water-lines"/></div>
        <div className="sunset-copy"><p className="kicker"><Sun size={16}/> Главный ориентир вечера</p><h1 className="time-title">20:05</h1><p className="lead">К этому времени мы уже должны ловить закат на воде.</p><Countdown/></div>
      </div>}

      {step === 3 && <div className="chapter"><p className="kicker"><Clock3 size={16}/> Операция «идеальный вечер»</p><h1>План на завтра</h1>
        <div className="timeline">{[
          ["19:30 ±", "Быть полностью готовой", "Пишу тебе, и начинаем движение"], ["19:50", "Мы уже на месте", "Никакой суеты — только вечер и вода"],
          ["20:05", "Садимся в лодку", "Выходим навстречу закату"], ["20:10", "Ловим тот самый свет", "30 минут плаваем и делаем красивые кадры"],
          ["20:40", "Посиделки у Минского моря", "Плед, разговоры и спокойный вечер"], ["22:00–23:00", "Верну домой", "Живой, здоровой и, надеюсь, довольной"],
        ].map(([time, title, copy], index) => <article className="timeline-item" key={time}><div className="timeline-dot">{index + 1}</div><div><time>{time}</time><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
        <a className="map-link" href={MAP_URL} target="_blank" rel="noreferrer"><MapPin size={18}/> Посмотреть место</a>
      </div>}

      {step === 4 && <div className="chapter"><p className="kicker"><Sparkles size={16}/> Сборы без паники</p><h1>Твой набор для идеального вечера</h1>
        <div className="checklist">
          <article><span>01</span><div><h3>Красивый образ</h3><p>Такой, чтобы сама от себя была в ахуе. Это обязательный пункт.</p></div></article>
          <article><span>02</span><div><h3>Что-нибудь тёплое наверх</h3><p>Чтобы ты вновь не слегла с температурой. Вечером у воды прохладно.</p></div></article>
          <article><span>03</span><div><h3>Покрывало для пикника</h3><p>Для уютных посиделок после воды.</p></div></article>
          <article><span>04</span><div><h3>Что-нибудь для фотосессии</h3><p>Если захочется сделать тот самый кадр на закате.</p></div></article>
        </div>
      </div>}

      {step === 5 && <div className="chapter boat-chapter"><p className="kicker"><Compass size={16}/> Теперь важный выбор</p><h1>На чём ловим закат?</h1>
        <div className="boat-tabs" role="tablist"><button className={boat === "car" ? "selected" : ""} onClick={() => setBoat("car")}>Aqua Car 430</button><button className={boat === "tor" ? "selected" : ""} onClick={() => setBoat("tor")}>Катер «Tor»</button></div>
        {boat === "car" ? <div className="boat-card"><img src={asset("aqua-car.webp")} alt="Aqua Car 430 на воде" width="591" height="327" decoding="async"/><div className="boat-card-copy"><span>Вариант 01</span><h2>Aqua Car 430</h2><p>Немного абсурда и ощущение, будто мы уехали на машине прямо в закат.</p></div><div className="thumb-row"><img src={asset("aqua-car-cockpit.webp")} alt="Салон Aqua Car 430" width="606" height="339" decoding="async"/></div></div>
        : <div className="boat-card"><img src={asset("tor-boat.webp")} alt="Катер Tor на воде" width="573" height="336" decoding="async"/><div className="boat-card-copy"><span>Вариант 02</span><h2>Катер «Tor»</h2><p>Больше простора, классический морской вайб и уютный навес над головой.</p></div><div className="thumb-row"><img src={asset("tor-deck.webp")} alt="Палуба катера Tor" width="614" height="341" decoding="async"/></div></div>}
      </div>}

      {step === 6 && <div className="chapter centered final-chapter">{!accepted ? <>
        <div className="icon-orbit"><Sparkles size={34}/></div><p className="kicker">Формальности почти закончены</p><h1>Так что, Валерия Витальевна?</h1>
        <p className="lead">Отказы и возражения не принимаются. Единственная уважительная причина — как там говорят… «лишь смерть нас разлучит» 😂</p><p className="soft-note">Но я пока не собираюсь. Ты, думаю, тоже.</p>
        <div className="answer-zone"><button className="accept-button" onClick={accept}><Check size={19}/> Я согласна</button><button className="runaway-button" onPointerDown={(event) => { event.preventDefault(); escape(); }} onPointerEnter={escape} style={{ transform: `translate(${runaway.x}px, ${runaway.y}px)` }}><X size={16}/> Вообще-то хотела отказаться</button></div>
        {noAttempts > 0 && <p className="runaway-hint">{noAttempts < 3 ? "Кажется, кнопка не настроена на отказы 😇" : "Попытка засчитана. Отказ — нет 😌"}</p>}
      </> : <div className="success"><div className="success-mark">✦</div><p className="kicker">Официально принято</p><h1>Тогда до завтра, Лера ✨</h1><p className="lead">В 19:30 будь готова.</p><div className="chosen-boat"><span>Наш выбор:</span><strong>{boat === "car" ? "Aqua Car 430" : "Катер «Tor»"}</strong></div></div>}</div>}
    </section>

    <nav className="bottom-nav"><button className="back" onClick={() => go(step - 1)} disabled={step === 0}><ArrowLeft size={19}/> Назад</button>{step < steps.length - 1 && <button className="next" onClick={() => go(step + 1)}>{step === 0 ? "Мне уже лучше" : "Дальше"}<ArrowRight size={19}/></button>}</nav>
    <p className="footer-note">Сделано для одного человека</p>
  </main>;
}

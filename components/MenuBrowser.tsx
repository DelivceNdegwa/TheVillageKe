'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { type Course, type Dish, ksh } from '@/lib/menu';
import { site } from '@/lib/site';
import { Phone, Search } from './Icons';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// The full menu: pick a course, jump to a section, or search every dish by name or ingredient.
// A dish with a photo shows it on hover (or tap on touch screens).
export function MenuBrowser({ courses }: { courses: Course[] }) {
  const [course, setCourse] = useState(courses[0].id);
  const [q, setQ] = useState('');
  const [active, setActive] = useState<string | null>(null);
  const [callOpen, setCallOpen] = useState(false);
  const [peek, setPeek] = useState<{ photo: string; name: string } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ x: 0, w: 0 });

  const query = norm(q.trim());
  const shown = useMemo(() => {
    const pool = query ? courses : courses.filter((c) => c.id === course);
    return pool
      .map((c) => ({ ...c, sections: c.sections.map((s) => ({ ...s, dishes: s.dishes.filter((d) => !query || norm(`${d.name} ${d.note ?? ''} ${s.title}`).includes(query)) })).filter((s) => s.dishes.length) }))
      .filter((c) => c.sections.length);
  }, [courses, course, query]);
  // when nothing is hovered, the photo panel shows the first pictured dish in view
  const fallback = useMemo(() => {
    for (const c of shown) for (const sec of c.sections) for (const d of sec.dishes) if (d.photo) return { photo: d.photo, name: d.name };
    return null;
  }, [shown]);
  const pic = peek ?? fallback;
  const count = shown.reduce((n, c) => n + c.sections.reduce((m, s) => m + s.dishes.length, 0), 0);

  // the brass bar under the course tabs slides to the chosen one
  useEffect(() => {
    const el = tabs.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    setBar(el ? { x: el.offsetLeft, w: el.offsetWidth } : { x: 0, w: 0 });
  }, [course, query]);

  // a small photo of the dish follows the pointer over pictured dishes (computers)
  const follow = (e: React.PointerEvent) => {
    const f = float.current;
    if (f) f.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 90}px)`;
  };

  // highlight the section you are reading in the side index
  useEffect(() => {
    const els = list.current?.querySelectorAll<HTMLElement>('[data-section]');
    if (!els?.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-30% 0px -60% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [shown]);

  // a new search starts at the top of the results
  useEffect(() => {
    if (!query) return;
    const el = document.getElementById('menu-list');
    if (el && el.getBoundingClientRect().top < 0) jump('menu-list');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).__lenis;
    lenis ? lenis.scrollTo(el, { offset: -150 }) : el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="mb">
      <div className="mb-bar">
        <div className="wrap mb-bar-inner">
          <div ref={tabs} className="mb-tabs" role="tablist" aria-label="Courses">
            <i className="mb-tabbar" style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} aria-hidden="true" />
            {courses.map((c) => (
              <button key={c.id} role="tab" aria-selected={!query && course === c.id} onClick={() => { setQ(''); setCourse(c.id); jump('menu-list'); }}>{c.label}</button>
            ))}
          </div>
          <label className="mb-search">
            <Search size={18} />
            <span className="sr">Search the menu</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes, e.g. pistachio" />
          </label>
        </div>
      </div>

      <div className="wrap mb-body">
        <nav className="mb-index" aria-label="Sections">
          {shown.flatMap((c) => c.sections).map((s) => (
            <button key={s.id} type="button" aria-current={active === s.id ? 'true' : undefined} onClick={() => jump(s.id)}>{s.title}</button>
          ))}
        </nav>

        <div id="menu-list" ref={list} className="mb-list" aria-live="polite" onPointerMove={follow}>
          {query && <p className="mb-count">{count ? `${count} ${count === 1 ? 'dish' : 'dishes'} match “${q.trim()}”` : `Nothing matches “${q.trim()}”. Try another word, like chicken or latte.`}</p>}
          {shown.map((c) => c.sections.map((s) => (
            <section key={s.id} id={s.id} data-section className="mb-section" aria-labelledby={`${s.id}-t`}>
              <h2 id={`${s.id}-t`}>{s.title}</h2>
              {s.story && <p className="mb-story">{s.story}</p>}
              {s.columns && <p className="mb-cols">Prices: {s.columns.join(' / ')}</p>}
              <ul>
                {s.dishes.map((d: Dish) => (
                  <li key={d.name} className={d.photo ? 'has-photo' : undefined}
                    onPointerEnter={() => d.photo && setPeek({ photo: d.photo, name: d.name })}
                    onPointerLeave={() => setPeek(null)}>
                    <div className="mb-dish">
                      <h3>{d.name}</h3>
                      <i aria-hidden="true" />
                      <span className="mb-price">{ksh(d.price)}</span>
                    </div>
                    {d.note && <p>{d.note}</p>}
                    {d.photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="mb-thumb" src={`/img/${d.photo}.webp`} alt={d.name} loading="lazy" />
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )))}
        </div>

        <div ref={float} className={`mb-float${peek ? ' is-on' : ''}`} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {peek && <img key={peek.photo} src={`/img/${peek.photo}.webp`} alt="" />}
        </div>

        <div className={`mb-peek${pic ? ' is-on' : ''}`} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {pic && <img key={pic.photo} src={`/img/${pic.photo}.webp`} alt="" />}
          {pic && <p>{pic.name}</p>}
        </div>
      </div>
      <a className="mb-order" data-open={callOpen ? '' : undefined} href={`tel:${site.tel}`} aria-label={`Call ${site.phone} to order`}
        onClick={(e) => {
          // on touch screens the first tap shows the number, the second one calls
          if (!callOpen && matchMedia('(hover: none)').matches) { e.preventDefault(); setCallOpen(true); setTimeout(() => setCallOpen(false), 5000); }
        }}>
        <Phone size={18} />
        <span>Call to order · {site.phone}</span>
      </a>
    </div>
  );
}

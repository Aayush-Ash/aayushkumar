import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { GoLink } from './Iris';
import { lockScroll } from '../lib/motion';
import { toggleScore, useScore } from '../lib/score';

const LINKS = [
  { label: 'Work', section: 'projects' },
  { label: 'Process', section: 'process' },
  { label: 'Lab', section: 'craft-lab' },
  { label: 'Skills', section: 'skills' },
  { label: 'Estimate', section: 'estimator' },
];

const Sound: React.FC = () => {
  const on = useScore();
  return (
    <button type="button" className={`sound ${on ? 'is-on' : ''}`} aria-pressed={on} aria-label={on ? 'Turn the soundtrack off' : 'Turn the soundtrack on'} title={on ? 'Sound on' : 'Sound off'} onClick={toggleScore}>
      <span>Sound</span><i /><i /><i /><i />
    </button>
  );
};

export const Nav: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [solid, setSolid] = useState(false);

  // Step out of the way going down, come back going up.
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      setSolid(y > 80);
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > innerHeight * 0.4);
      last = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Release the scroll lock before the link moves the page.
  const close = () => {
    lockScroll(false);
    setOpen(false);
  };

  return (
    <header className={`nav ${open ? 'is-open' : away ? 'is-away' : ''} ${solid ? 'is-solid' : ''}`}>
      <GoLink to={{ page: 'home' }} className="logo" aria-label="Aayush, home" onClick={close}>
        Aayush<i />
      </GoLink>
      <nav id="menu" aria-label="Main">
        {LINKS.map((l) => (
          <GoLink key={l.section} to={{ page: 'home', section: l.section }} onClick={close}>
            {l.label}
          </GoLink>
        ))}
        <GoLink to={{ page: 'home', section: 'contact' }} className="pill" onClick={close}>
          Start a project
        </GoLink>
      </nav>
      <Sound />
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
};

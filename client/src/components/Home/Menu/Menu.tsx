import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { State } from '../../../store/reducers';
import { Icon } from '../../UI';
import classes from './Menu.module.css';

/** Small dropdown on the home page for reaching the edit screens. */
export const Menu = (): JSX.Element => {
  const { isAuthenticated } = useSelector((state: State) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;

    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', onClick);
    window.addEventListener('keyup', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keyup', onKey);
    };
  }, [isOpen]);

  return (
    <div className={classes.Menu} ref={rootRef}>
      <button
        type="button"
        className={classes.MenuButton}
        aria-label="Menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Icon icon="mdiMenu" />
      </button>

      {isOpen && (
        <div className={classes.MenuList} role="menu">
          <Link to="/applications" role="menuitem">
            <Icon icon="mdiPencil" /> Edit applications
          </Link>
          <Link to="/bookmarks" role="menuitem">
            <Icon icon="mdiPencil" /> Edit bookmarks
          </Link>
          <Link to="/settings" role="menuitem">
            <Icon icon="mdiCog" /> Settings
          </Link>
          {!isAuthenticated && (
            <Link to="/settings/app" role="menuitem">
              <Icon icon="mdiLogin" /> Log in
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

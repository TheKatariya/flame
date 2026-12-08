import { KeyboardEvent, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import { State } from '../../store/reducers';
import { redirectUrl } from '../../utility';
import classes from './SearchBar.module.css';

interface Props {
  setLocalSearch: (query: string) => void;
  // URL of the first match shown on the page (Enter opens it)
  firstResultUrl: string | null;
  sameTab: boolean;
}

/**
 * Live filter for the apps and bookmarks on the page.
 * Every keystroke narrows the list below; it never searches the web.
 */
export const SearchBar = (props: Props): JSX.Element => {
  const { config, loading } = useSelector((state: State) => state.config);
  const { setLocalSearch, firstResultUrl, sameTab } = props;

  const inputRef = useRef<HTMLInputElement>(null);

  const clearSearch = () => {
    if (inputRef.current) inputRef.current.value = '';
    setLocalSearch('');
  };

  // Autofocus
  useEffect(() => {
    if (!loading && !config.disableAutofocus) {
      inputRef.current?.focus();
    }
  }, [config, loading]);

  // Escape clears the filter anywhere, "`" jumps to the search bar
  useEffect(() => {
    const keyOutsideFocus = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearSearch();
      } else if (e.key === '`' && document.activeElement !== inputRef.current) {
        inputRef.current?.focus();
        clearSearch();
      }
    };

    window.addEventListener('keyup', keyOutsideFocus);
    return () => window.removeEventListener('keyup', keyOutsideFocus);
  }, []);

  const keyHandler = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && firstResultUrl) {
      redirectUrl(firstResultUrl, sameTab);
    }
  };

  return (
    <div className={classes.SearchContainer}>
      <input
        ref={inputRef}
        type="text"
        className={classes.SearchBar}
        placeholder="Filter apps and bookmarks…"
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => setLocalSearch(e.target.value.trim())}
        onKeyDown={keyHandler}
        onDoubleClick={clearSearch}
      />
    </div>
  );
};

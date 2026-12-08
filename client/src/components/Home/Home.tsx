import { Fragment, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { bindActionCreators } from 'redux';

import { actionCreators } from '../../store';
import { State } from '../../store/reducers';
import { escapeRegex } from '../../utility';
import { AppGrid } from '../Apps/AppGrid/AppGrid';
import { BookmarkGrid } from '../Bookmarks/BookmarkGrid/BookmarkGrid';
import { SearchBar } from '../SearchBar/SearchBar';
import { Message, SectionHeadline, Spinner } from '../UI';
import { Container } from '../UI/Layout/Layout';
import { Header } from './Header/Header';
import { Menu } from './Menu/Menu';
import classes from './Home.module.css';

export const Home = (): JSX.Element => {
  const {
    apps: { categories: appCategories, loading: appsLoading },
    bookmarks: { categories: bookmarkCategories, loading: bookmarksLoading },
    config: { config },
    auth: { isAuthenticated },
  } = useSelector((state: State) => state);

  const dispatch = useDispatch();
  const { getCategories } = bindActionCreators(
    actionCreators,
    dispatch
  );

  // Live filter text
  const [localSearch, setLocalSearch] = useState<string>('');

  // Load apps and bookmarks
  useEffect(() => {
    if (!appCategories.length && !bookmarkCategories.length) {
      getCategories();
    }
  }, []);

  // Filter every category (not just pinned ones) as the user types.
  // A category whose own name matches shows all of its items.
  const { appSearchResult, bookmarkSearchResult } = useMemo(() => {
    if (!localSearch) {
      return { appSearchResult: null, bookmarkSearchResult: null };
    }

    const matches = (text: string) =>
      new RegExp(escapeRegex(localSearch), 'i').test(text);

    const appResult = appCategories
      .map((category) => ({
        ...category,
        apps: matches(category.name)
          ? category.apps
          : category.apps.filter(({ name, url, description }) =>
              matches(`${name} ${url} ${description}`)
            ),
      }))
      .filter((category) => category.apps.length > 0);

    const bookmarkResult = bookmarkCategories
      .map((category) => ({
        ...category,
        bookmarks: matches(category.name)
          ? category.bookmarks
          : category.bookmarks.filter(({ name, url }) =>
              matches(`${name} ${url}`)
            ),
      }))
      .filter((category) => category.bookmarks.length > 0);

    return { appSearchResult: appResult, bookmarkSearchResult: bookmarkResult };
  }, [localSearch, appCategories, bookmarkCategories]);

  // Enter in the search bar opens the first visible match
  const firstResultUrl =
    appSearchResult?.[0]?.apps?.[0]?.url ||
    bookmarkSearchResult?.[0]?.bookmarks?.[0]?.url ||
    null;

  const searching = !!localSearch;
  const noResults =
    searching && !appSearchResult?.length && !bookmarkSearchResult?.length;

  return (
    <Container>
      <div className={classes.TopBar}>
        {!config.hideSearch ? (
          <SearchBar
            setLocalSearch={setLocalSearch}
            firstResultUrl={firstResultUrl}
            sameTab={config.searchSameTab}
          />
        ) : (
          <div style={{ flex: 1 }}></div>
        )}
        <Menu />
      </div>

      <Header />

      {!isAuthenticated &&
      !appCategories.some((a) => a.isPinned) &&
      !bookmarkCategories.some((c) => c.isPinned) ? (
        <Message>
          Welcome to Flame! Go to <Link to="/settings/app">/settings</Link>,
          login and start customizing your new homepage
        </Message>
      ) : (
        <></>
      )}

      {!config.hideApps &&
      !noResults &&
      (!searching || !!appSearchResult?.length) &&
      (searching || isAuthenticated || appCategories.some((a) => a.isPinned)) ? (
        <Fragment>
          <SectionHeadline title="Applications" link="/applications" />
          {appsLoading ? (
            <Spinner />
          ) : (
            <AppGrid
              categories={
                !appSearchResult
                  ? appCategories.filter(({ isPinned }) => isPinned)
                  : appSearchResult
              }
              totalCategories={appCategories.length}
              searching={searching}
              fromHomepage={true}
            />
          )}
          <div className={classes.HomeSpace}></div>
        </Fragment>
      ) : (
        <></>
      )}

      {!config.hideBookmarks &&
      !noResults &&
      (!searching || !!bookmarkSearchResult?.length) &&
      (searching || isAuthenticated || bookmarkCategories.some((c) => c.isPinned)) ? (
        <Fragment>
          <SectionHeadline title="Bookmarks" link="/bookmarks" />
          {bookmarksLoading ? (
            <Spinner />
          ) : (
            <BookmarkGrid
              categories={
                !bookmarkSearchResult
                  ? bookmarkCategories.filter(({ isPinned }) => isPinned)
                  : bookmarkSearchResult
              }
              totalCategories={bookmarkCategories.length}
              searching={searching}
              fromHomepage={true}
            />
          )}
        </Fragment>
      ) : (
        <></>
      )}

      {noResults && <Message>Nothing matches “{localSearch}”</Message>}
    </Container>
  );
};

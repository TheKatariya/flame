import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { App, Category } from '../../../interfaces';
import { sortData } from '../../../utility';
import { State } from '../../../store/reducers';
import { Message } from '../../UI';
import { AppCard } from '../AppCard/AppCard';
import { AppTile } from '../AppTile/AppTile';
import classes from './AppGrid.module.css';

interface Props {
  categories: Category[];
  totalCategories?: number;
  searching: boolean;
  fromHomepage?: boolean;
}

export const AppGrid = (props: Props): JSX.Element => {
  const {
    categories,
    totalCategories,
    searching,
    fromHomepage = false,
  } = props;

  const {
    config: { config }
  } = useSelector((state: State) => state);

  const shouldBeShown = (category: Category) => {
    return !config.hideEmptyCategories || category.apps.length > 0 || !fromHomepage
  }

  // Home page: no categories, just one alphabetical wall of big icons
  if (fromHomepage) {
    const seen = new Set<number>();
    const tiles = sortData<App>(
      categories.flatMap((c) => c.apps).filter((a) => {
        if (seen.has(a.id)) return false;
        seen.add(a.id);
        return true;
      }),
      'name'
    );

    if (tiles.length) {
      return (
        <div className={classes.TileGrid}>
          {tiles.map((app) => (
            <AppTile app={app} key={`tile-${app.id}`} />
          ))}
        </div>
      );
    }

    return searching ? (
      <Message>No apps match your search criteria</Message>
    ) : (
      <Message>
        You don't have any apps. You can add a new one from{' '}
        <Link to="/applications">/applications</Link> menu
      </Message>
    );
  }

  let apps: JSX.Element;

  if (categories.length && categories.some(shouldBeShown)) {
    if (searching && !categories[0].apps.length) {
      apps = <Message>No apps match your search criteria</Message>;
    } else {
      apps = (
        <div className={classes.AppGrid}>
        {categories.filter(shouldBeShown).map(
            (category: Category): JSX.Element => (
              <AppCard
                category={category}
                fromHomepage={fromHomepage}
                key={category.id}
              />
            )
          )}
        </div>
      );
    }
  } else {
    if (totalCategories && !config.hideEmptyCategories) {
      apps = (
        <Message>
          There are no pinned categories. You can pin them from the{' '}
          <Link to="/applications">/applications</Link> menu
        </Message>
      );
    } else {
      apps = (
        <Message>
          You don't have any apps. You can add a new one from{' '}
          <Link to="/applications">/applications</Link> menu
        </Message>
      );
    }
  }

  return apps;
};

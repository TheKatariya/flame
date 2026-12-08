import { useSelector } from 'react-redux';

import { App } from '../../../interfaces';
import { State } from '../../../store/reducers';
import { iconParser, isImage, isSvg, isUrl, urlParser } from '../../../utility';
import { Icon } from '../../UI';
import classes from './AppTile.module.css';

interface Props {
  app: App;
}

/** Big icon + name. Used for the favorites-style apps grid on the home page. */
export const AppTile = ({ app }: Props): JSX.Element => {
  const { config } = useSelector((state: State) => state.config);
  const [displayUrl, redirectUrl] = urlParser(app.url);
  const { icon, name } = app;

  let iconEl: JSX.Element;

  if (icon && isImage(icon)) {
    const source = isUrl(icon) ? icon : `/uploads/${icon}`;
    iconEl = <img src={source} alt="" className={classes.Image} />;
  } else if (icon && isSvg(icon)) {
    const source = isUrl(icon) ? icon : `/uploads/${icon}`;
    iconEl = (
      <svg
        data-src={source}
        fill="var(--color-primary)"
        className={classes.Image}
      ></svg>
    );
  } else if (icon) {
    iconEl = <Icon icon={iconParser(icon)} />;
  } else {
    iconEl = <Icon icon="mdiApplication" />;
  }

  return (
    <a
      href={redirectUrl}
      target={config.appsSameTab ? '' : '_blank'}
      rel="noreferrer"
      className={classes.AppTile}
      title={app.description ? `${name} — ${app.description}` : displayUrl}
    >
      <div className={classes.IconBox}>{iconEl}</div>
      <span className={classes.Name}>{name}</span>
    </a>
  );
};

import { NavItem } from '../common/components/BottomNavBar/BottomNavBar';
import { WINDOW_TAB_ROUTES } from './routes';

export const WINDOW_TAB_ITEMS: readonly NavItem[] = [
  { key: WINDOW_TAB_ROUTES.TERMINAL, label: 'Terminal' },
  { key: WINDOW_TAB_ROUTES.SOURCE_CONTROL, label: 'Source Control' },
  { key: WINDOW_TAB_ROUTES.FILES, label: 'Files' },
  { key: WINDOW_TAB_ROUTES.SEARCH, label: 'Search' }
];

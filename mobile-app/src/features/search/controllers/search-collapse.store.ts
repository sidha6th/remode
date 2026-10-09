import { createCollapseStore } from '../../../common/controllers';
import { SEARCH_COLLAPSE_STORE } from '../constants/search.constants';

export const useSearchCollapse = createCollapseStore(SEARCH_COLLAPSE_STORE.NAME, SEARCH_COLLAPSE_STORE.VERSION);

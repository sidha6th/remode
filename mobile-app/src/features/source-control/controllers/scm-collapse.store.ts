import { createCollapseStore } from '../../../common/controllers';
import { SCM_COLLAPSE_STORE } from '../constants/git-changes.constants';

export const useScmCollapse = createCollapseStore(SCM_COLLAPSE_STORE.NAME, SCM_COLLAPSE_STORE.VERSION);

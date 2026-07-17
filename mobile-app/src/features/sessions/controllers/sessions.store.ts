import { createResourceStore } from '../../../common/controllers';
import { WindowPresence } from '../../../common/types';

export const useSessionsStore = createResourceStore<WindowPresence>();

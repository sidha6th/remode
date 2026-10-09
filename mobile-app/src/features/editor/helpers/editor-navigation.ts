import { navigationRef } from '../../../navigation/navigation-ref';
import { FILE_ROUTES } from '../../../navigation/routes';

export function returnToFilesList(): void {
  if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === FILE_ROUTES.EDITOR) {
    navigationRef.goBack();
  }
}

import React from 'react';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList, ROUTES } from './routes';
import { WindowContext } from '../common/context/window.context';
import { WindowTabsNavigator } from './WindowTabsNavigator';

type Route = RouteProp<RootStackParamList, typeof ROUTES.WINDOW>;

export function WindowRoute() {
  const { params } = useRoute<Route>();
  return (
    <WindowContext.Provider
      value={{
        sessionId: params.sessionId,
        sessionName: params.sessionName,
        workspacePath: params.workspacePath
      }}
    >
      <WindowTabsNavigator />
    </WindowContext.Provider>
  );
}

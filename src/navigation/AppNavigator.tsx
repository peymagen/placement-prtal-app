import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import LoginScreen from '../screens/LoginScreen';
import DrawerNavigator from './DrawerNavigator';
import { useAppSelector } from '../store/store';
import { IUser } from '../types/type';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { isAuthenticated, user } = useAppSelector(state => state.auth) as {
    isAuthenticated: boolean;
    user: IUser;
  };
  const userRole = user?.role || '';
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated && userRole === 'STUDENT' ? (
        // Authenticated screens - Drawer navigation
        <>
          <Stack.Screen name="Home" component={DrawerNavigator} />
          <Stack.Screen
            name="JobDetail"
            component={require('../screens/JobScreen/Detail').default}
            options={{
              headerShown: true,
              title: 'Job Details',
              headerStyle: {
                backgroundColor: '#FA8C39',
              },
              headerTintColor: '#fff',
            }}
          />
        </>
      ) : (
        // Unauthenticated screens - Login only
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{
            headerShown: false,
          }}
        />
      )}

      {/* Common screens accessible from both flows */}
    </Stack.Navigator>
  );
};

export default AppNavigator;

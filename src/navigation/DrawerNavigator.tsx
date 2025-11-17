import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { DrawerParamList } from '../types/navigation';
import HomeScreen from '../screens/HomeScreen';
import CustomDrawerContent from '../components/CustomDrawerContent';
import PersonalDetails from '../screens/PersonalDetailScreen';
import AcademicDetails from '../screens/AcademicDetailScreen';
import CoCurricular from '../screens/CoCurriculamScreen';
import Links from '../screens/Links';
import Positions from '../screens/PositionScreen';
import SkillsActivities from '../screens/SkillsActivityScreen';
import StudentResume from '../screens/ResumeScreen';
import JobList from '../screens/JobScreen/List';

const Drawer = createDrawerNavigator<DrawerParamList>();

const DrawerNavigator: React.FC = () => {
  const renderDrawerContent = (props: any) => (
    <CustomDrawerContent {...props} />
  );
  // Common listener that forces remount by passing new params
  const screenListeners = {
    focus: (e: any) => {
      // This will trigger useEffect dependencies in your screens
      // if they're listening to route.params
      console.log(e);
    },
  };

  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={renderDrawerContent}
      screenOptions={{
        headerShown: true,
        drawerStyle: {
          backgroundColor: '#fff',
          width: 280,
        },
        drawerActiveTintColor: '#FA8C39',
        drawerInactiveTintColor: '#666',
        drawerLabelStyle: {
          fontSize: 16,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#FA8C39',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{
          drawerLabel: 'Dashboard',
          title: 'Dashboard',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="PersonalDetails"
        component={PersonalDetails}
        options={{
          drawerLabel: 'Personal Details',
          title: 'Personal Details',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="AcademicDetails"
        component={AcademicDetails}
        options={{
          drawerLabel: 'Academic Details',
          title: 'Academic Details',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="CoCurricular"
        component={CoCurricular}
        options={{
          drawerLabel: 'Co-Curricular Activities',
          title: 'Co-Curricular Activities',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="Links"
        component={Links}
        options={{
          drawerLabel: 'Important Links',
          title: 'Important Links',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="Positions"
        component={Positions}
        options={{
          drawerLabel: 'Position & Responsiblities',
          title: 'Position & Responsiblities',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="SkillsActivities"
        component={SkillsActivities}
        options={{
          drawerLabel: 'Skills & more',
          title: 'Skills & more',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="Resume"
        component={StudentResume}
        options={{
          drawerLabel: 'Resume',
          title: 'Resume',
        }}
        listeners={screenListeners}
      />
      <Drawer.Screen
        name="JobList"
        component={JobList}
        options={{
          drawerLabel: 'Jobs',
          title: 'Jobs',
        }}
        listeners={screenListeners}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;

import React from 'react';
import { View, Text, StyleSheet, Alert, Image } from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { useDispatch } from 'react-redux';
import { resetTokens } from '../store/reducers/authReducer';

type DrawerLinkProps = {
  label: string;
  route: string;
  activeRoute: string;
  handleNavigation: (screenName: string) => void;
  styles: any;
};

const DrawerLink: React.FC<DrawerLinkProps> = ({
  label,
  route,
  activeRoute,
  handleNavigation,
  styles,
}) => (
  <DrawerItem
    label={label}
    onPress={() => handleNavigation(route)}
    labelStyle={[
      styles.drawerLabel,
      activeRoute === route && styles.activeLabel,
    ]}
  />
);

const CustomDrawerContent: React.FC<DrawerContentComponentProps> = props => {
  const dispatch = useDispatch();
  const logout = () => {
    dispatch(resetTokens());
  };

  // Detect active route
  const activeRoute = props.state.routeNames[props.state.index];

  const handleNavigation = (screenName: string) => {
    (props.navigation as any).navigate(screenName, {
      timestamp: Date.now(), // Force new params to trigger re-render
    });
    props.navigation.closeDrawer();
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* FIXED HEADER */}
      <View style={styles.header}>
        <Image
          source={require('../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <View>
          <Text style={styles.headerTitle}>NFSC</Text>
          <Text style={styles.headerSubtitle}>Placement Portal</Text>
        </View>
      </View>

      {/* SCROLLABLE AREA */}
      <DrawerContentScrollView {...props}>
        <DrawerLink
          label="Dashboard"
          route="Home"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Jobs"
          route="JobList"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Personal Details"
          route="PersonalDetails"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Academic Details"
          route="AcademicDetails"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Co-Curricular Activities"
          route="CoCurricular"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Skills & More"
          route="SkillsActivities"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Position & Responsibilities"
          route="Positions"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Important Links"
          route="Links"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerLink
          label="Resume"
          route="Resume"
          activeRoute={activeRoute}
          handleNavigation={handleNavigation}
          styles={styles}
        />
        <DrawerItem
          label="Logout"
          onPress={handleLogout}
          labelStyle={[styles.drawerLabel, styles.logoutLabel]}
        />
      </DrawerContentScrollView>

      {/* FIXED FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eaeaea',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0)',
  },
  logo: {
    width: 55,
    height: 70,
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#555',
  },

  drawerLabel: {
    fontSize: 15,
    color: '#000',
  },
  activeLabel: {
    color: '#FA8C39',
    fontWeight: 'bold',
  },
  logoutLabel: {
    color: '#ff3b30',
    fontWeight: '600',
  },

  footer: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eaeaea',
  },
  footerText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#fa8d39b9',
  },
});

export default CustomDrawerContent;

export type RootStackParamList = {
  MainStack: undefined;
  Login: undefined;
  MainApp: undefined;
  PersonalDetails: undefined;
  AcademicDetails: undefined;
  CoCurricular: undefined;
  Links: undefined;
  Positions: undefined;
  SkillsActivities: undefined;
  Resume: undefined;
  JobList: undefined;
  JobDetail: { jobId: string };
  Home: undefined;
};

export type DrawerParamList = {
  MainStack: undefined;
  Home: undefined;
  PersonalDetails: undefined;
  AcademicDetails: undefined;
  CoCurricular: undefined;
  Links: undefined;
  Positions: undefined;
  SkillsActivities: undefined;
  Resume: undefined;
  JobList: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

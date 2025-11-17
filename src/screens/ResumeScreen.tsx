import React, { useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import RNFS from 'react-native-fs';
import RNPrint from 'react-native-print';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

import {
  activityTypes,
  Branch,
  capitalizeFirstLetter,
  skillTypes,
  type BranchKey,
} from '../globalValue';

import { useGetStudentDetailByIdQuery } from '../store/services/studentdetail.api';
import { useGetParentByIdQuery } from '../store/services/parent.api';
import { useGetAddressByIdQuery } from '../store/services/address.api';
import { useGetAcademicDetailByIdQuery } from '../store/services/academicdetail.api';
import { useGetStudyGapByIdQuery } from '../store/services/studyGaps.api';
import { useGetStudentSkillByIdQuery } from '../store/services/studentSkill.api';
import { useGetExtraCurricularByIdQuery } from '../store/services/extraCurricular.api';
import { useGetCocurricularByIdQuery } from '../store/services/cocurricular.api';
import { useGetResponsibilitiesByIdQuery } from '../store/services/responsibilities.api';
import { useGetStudentLinkByIdQuery } from '../store/services/studentLink.api';
import {
  IAcademic,
  IAddress,
  ICoCurricular,
  IExtraCurricular,
  IGap,
  ILinks,
  IParent,
  IPositions,
  ISkill,
  IUser,
} from '../types/type';
import { useFocusEffect } from '@react-navigation/native';

const StudentResume: React.FC = () => {
  const resumeRef = useRef<ViewShot>(null);

  const user = useSelector((state: RootState) => state.auth.user) as IUser;
  const userId = user.id;

  // Queries
  const { data: detailData, refetch: refetchDetail } =
    useGetStudentDetailByIdQuery(userId);
  const { data: parentData, refetch: refetchParent } =
    useGetParentByIdQuery(userId);
  const { data: addressData, refetch: refetchAddress } =
    useGetAddressByIdQuery(userId);
  const { data: academicData, refetch: refetchAcademic } =
    useGetAcademicDetailByIdQuery({
      id: userId,
      limit: 100,
    });
  const { data: gapData, refetch: refetchGap } = useGetStudyGapByIdQuery({
    id: userId,
    limit: 100,
  });
  const { data: skillData, refetch: refetchSkill } =
    useGetStudentSkillByIdQuery({
      id: userId,
      limit: 100,
    });
  const { data: extraData, refetch: refetchExtra } =
    useGetExtraCurricularByIdQuery({
      id: userId,
      limit: 100,
    });
  const { data: curricularData, refetch: refetchCurricular } =
    useGetCocurricularByIdQuery({
      id: userId,
      limit: 100,
    });
  const { data: respData, refetch: refetchResp } =
    useGetResponsibilitiesByIdQuery({
      id: userId,
      limit: 100,
    });
  const { data: linkData, refetch: refetchLink } = useGetStudentLinkByIdQuery({
    id: userId,
    limit: 100,
  });

  // Refetch all data when screen is navigated to
  useFocusEffect(
    useCallback(() => {
      console.log('Refetching resume data');
      refetchDetail();
      refetchParent();
      refetchAddress();
      refetchAcademic();
      refetchGap();
      refetchSkill();
      refetchExtra();
      refetchCurricular();
      refetchResp();
      refetchLink();
    }, [
      refetchAcademic,
      refetchAddress,
      refetchCurricular,
      refetchDetail,
      refetchExtra,
      refetchGap,
      refetchLink,
      refetchParent,
      refetchResp,
      refetchSkill,
    ]),
  );

  const detail = detailData?.data;
  const parents = parentData?.data || [];
  const addresses = addressData?.data || [];
  const academics = academicData?.data || [];
  const gaps = gapData?.data || [];
  const skills = skillData?.data || [];
  const extras = extraData?.data || [];
  const curriculars = curricularData?.data || [];
  const responsibilities = respData?.data || [];
  const links = linkData?.data || [];

  const captureResume = async () => {
    try {
      // Request permission for Android
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message:
              'App needs storage permission to print or save your resume as a PDF file.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED && false) {
          Alert.alert('Permission Denied', 'Storage permission is required.');
          return;
        }
      }

      // Capture the ViewShot
      const uri = await resumeRef.current?.capture?.();
      if (!uri) throw new Error('Failed to capture resume.');

      // Convert captured image to Base64
      const base64Image = await RNFS.readFile(
        uri.replace('file://', ''),
        'base64',
      );

      // Create a minimal HTML document containing the image
      const htmlContent = `
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      @page {
        size: A4;
        margin: 0;
      }

      body {
        margin: 0;
        padding: 0;
        font-family: 'Arial', sans-serif;
        text-align: center;
        height: 100%;
        width: 100%;
        background-color: #fff;
      }

      .page {
        width: 210mm;
        min-height: 297mm;
        padding: 0;
        margin: 0 auto;
        box-sizing: border-box;
        position: relative;
      }

      img {
        width: 100%;
        height: auto;
        display: block;
        margin: 0;
        padding: 0;
      }

      h1 {
        font-size: 16px;
        margin-bottom: 6px;
      }

      p, span, div, td {
        font-size: 11px;
        line-height: 1.4;
      }

      .section-title {
        background-color: #fee9d4;
        border-left: 4px solid #f97316;
        padding: 4px 8px;
        font-size: 12px;
        font-weight: bold;
        margin: 10px 0 6px 0;
        text-align: left;
      }

      .pill {
        display: inline-block;
        background-color: #fde7cc;
        border-radius: 12px;
        padding: 2px 8px;
        margin: 2px;
        font-size: 10px;
      }
    </style>
  </head>
  <body>
    <div class="page">
      <img src="data:image/jpeg;base64,${base64Image}" alt="Student Resume" />
    </div>
  </body>
</html>
`;

      // Open Print dialog (user can save as PDF)
      await RNPrint.print({ html: htmlContent });
    } catch (err: any) {
      console.error('Capture error:', err);
      Alert.alert('Error', err.message || 'Unknown error occurred.');
    }
  };

  const renderSkillList = (type: string) => {
    const list = skills.filter((s: ISkill) => s.type === type);
    if (!list.length) return null;
    return (
      <View key={type} style={{ marginTop: 8 }}>
        <Text style={styles.bold}>{type}:</Text>
        <View style={styles.pillRow}>
          {list.map((s: ISkill) => (
            <View key={s.id} style={styles.pill}>
              <Text style={styles.pillText}>{s.name}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderActivityList = (type: string) => {
    const filtered = curriculars.filter((a: ICoCurricular) => a.type === type);
    if (!filtered.length) return null;
    return (
      <View key={type} style={styles.section}>
        <Text style={styles.sectionTitle}>{type}</Text>
        {filtered.map((a: ICoCurricular) => (
          <View key={a.id} style={styles.block}>
            <View style={styles.row}>
              <View style={styles.column}>
                <Text style={styles.bold}>{a.title}</Text>
                <Text>{a.role}</Text>
              </View>
              <Text>
                {a.startDate} - {a.endDate}
              </Text>
            </View>
            {!!a.skill && (
              <View style={styles.pillRow}>
                <Text style={styles.bold}>Key Skills: </Text>
                {a.skill.split(',').map((s: string, idx: number) => (
                  <View key={idx} style={styles.pill}>
                    <Text style={styles.pillText}>{s.trim()}</Text>
                  </View>
                ))}
              </View>
            )}
            {!!a.description && <Text>{a.description}</Text>}
          </View>
        ))}
      </View>
    );
  };

  console.log(detail);
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Student Resume</Text>
        <TouchableOpacity onPress={captureResume} style={styles.printButton}>
          <Text style={styles.printText}>Print PDF</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 6 }}>
        <ViewShot
          ref={resumeRef}
          style={styles.card}
          options={{ format: 'jpg', quality: 0.95 }}
        >
          {/* Personal Details */}
          {detail && (
            <View style={styles.section}>
              <View style={styles.row}>
                <Image
                  source={{
                    uri: detail.image || 'https://via.placeholder.com/120',
                  }}
                  style={styles.profilePic}
                />
                <View style={styles.infoBlock}>
                  <Text style={styles.name}>{detail.name}</Text>
                  <Text style={styles.subText}>
                    {detail.degree} - {Branch[detail.branch as BranchKey]}
                  </Text>
                  <Text>
                    <Text style={styles.bold}>Roll:</Text> {detail.rollNo}
                  </Text>
                  <Text>
                    <Text style={styles.bold}>Email:</Text> {detail.email}
                  </Text>
                  <Text>
                    <Text style={styles.bold}>Phone:</Text> {detail.phone}
                  </Text>
                  <Text>
                    <Text style={styles.bold}>DOB:</Text> {detail.dob}
                  </Text>
                </View>
              </View>

              {detail.objective && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Career Objective</Text>
                  <Text>{detail.objective}</Text>
                </View>
              )}
            </View>
          )}

          {/* Parent Details */}
          {!!parents.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Parents Details</Text>
              {parents.map((p: IParent) => (
                <View key={p.id} style={{ marginBottom: 8 }}>
                  <Text>
                    <Text style={styles.bold}>
                      {capitalizeFirstLetter(p.relation)}'s Name:
                    </Text>{' '}
                    {p.name}
                  </Text>
                  <Text>
                    <Text style={styles.bold}>Occupation:</Text> {p.occupation}
                  </Text>
                  <Text>
                    <Text style={styles.bold}>Phone:</Text> {p.phone}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Address */}
          {!!addresses.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Address</Text>
              {addresses.map((a: IAddress) => (
                <View key={a.id} style={{ marginBottom: 8 }}>
                  <Text style={styles.bold}>
                    {capitalizeFirstLetter(a.type)}:
                  </Text>
                  <Text>{a.line1}</Text>
                  <Text>
                    {a.city}, {a.state}
                  </Text>
                  <Text>
                    {a.country}, {a.pincode}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Academics */}
          {!!academics.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Academic Records</Text>
              {academics.map((r: IAcademic) => (
                <View key={r.id} style={styles.tableRow}>
                  <Text style={styles.td}>{r.class}</Text>
                  <Text style={styles.td}>{r.institute}</Text>
                  <Text style={styles.td}>{r.board}</Text>
                  <Text style={styles.td}>{r.specialization}</Text>
                  <Text style={styles.td}>{r.percentage}%</Text>
                </View>
              ))}
            </View>
          )}

          {/* Gaps */}
          {!!gaps.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Gap Details</Text>
              {gaps.map((g: IGap) => (
                <Text key={g.id}>
                  {g.afterQualification}: {g.startYear} - {g.endYear} (
                  {g.reason})
                </Text>
              ))}
            </View>
          )}

          {/* Skills */}
          {!!skills.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Key Skills / Expertise</Text>
              {skillTypes.map(renderSkillList)}
            </View>
          )}

          {/* Co-Curricular */}
          {activityTypes.map(renderActivityList)}

          {/* Responsibilities */}
          {!!responsibilities.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Positions / Responsibilities
              </Text>
              {responsibilities.map((r: IPositions) => (
                <View key={r.id} style={styles.block}>
                  <View style={styles.row}>
                    <View style={styles.column}>
                      <Text style={styles.bold}>{r.name}</Text>
                      <Text>{r.position}</Text>
                    </View>
                    <Text>
                      {r.startDate} - {r.endDate}
                    </Text>
                  </View>
                  <View style={styles.pillRow}>
                    <Text style={styles.bold}>Skills:</Text>
                    {r.skill.split(',').map((s: string, idx: number) => (
                      <View key={idx} style={styles.pill}>
                        <Text style={styles.pillText}>{s.trim()}</Text>
                      </View>
                    ))}
                  </View>
                  {!!r.description && <Text>{r.description}</Text>}
                </View>
              ))}
            </View>
          )}

          {/* Extra Curricular */}
          {!!extras.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Extra Curricular Activities
              </Text>
              {extras.map((e: IExtraCurricular) => (
                <Text key={e.id}>• {e.description}</Text>
              ))}
            </View>
          )}

          {/* Important Links */}
          {!!links.length && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Important Links</Text>
              {links.map((l: ILinks) => (
                <Text
                  key={l.id}
                  style={styles.linkText}
                  onPress={() => Linking.openURL(l.url)}
                >
                  {l.title}: {l.url}
                </Text>
              ))}
            </View>
          )}
        </ViewShot>
      </ScrollView>
    </View>
  );
};

export default StudentResume;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 0 },
  header: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    elevation: 2,
  },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#1f2937' },
  printButton: {
    backgroundColor: '#f97316',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    elevation: 2,
    marginTop: 0,
  },
  printText: { color: '#fff', fontWeight: 'bold' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    elevation: 4,
    margin: 0,
  },
  section: { marginTop: 10 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    backgroundColor: '#fee9d4',
    borderLeftWidth: 4,
    borderLeftColor: '#f97316',
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { flexDirection: 'column' },
  profilePic: { width: 100, height: 100, borderRadius: 50, marginRight: 16 },
  infoBlock: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold' },
  subText: { fontSize: 12, color: '#555', marginBottom: 4 },
  bold: { fontWeight: 'bold' },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 0.5,
    paddingVertical: 4,
  },
  td: { flex: 1, fontSize: 11 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  pill: {
    backgroundColor: '#fde7cc',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    margin: 3,
  },
  pillText: { fontSize: 12, color: '#1f2937' },
  block: { marginVertical: 8 },
  linkText: {
    color: '#0d6efd',
    textDecorationLine: 'underline',
    marginBottom: 6,
  },
});

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { useSelector } from 'react-redux';

import { useGetByJobIdQuery } from '../../store/services/job.api';
import { useCreateApplyJobMutation } from '../../store/services/jobApply.api';

import { useGetSalaryDetailByIdQuery } from '../../store/services/salaryDetail.api';
import { useGetSelectionByIdQuery } from '../../store/services/selection.api';
import { useGetEligibleByCourseByIdQuery } from '../../store/services/eligibleByCourse.api';
import { useGetEligibleByMarksByIdQuery } from '../../store/services/eligibleByMarks.api';

import { Branch, BranchKey, JobType } from '../../globalValue';
import type { RootState } from '../../store/store';

import { DataTable } from '../../components/DataTable';
import { RootStackParamList } from '../../types/navigation';
import { IEligibleByMarks, IEligibleCourse } from '../../types/type';
import { toast } from '../../utils/toast';

type DetailsScreenRouteProp = RouteProp<RootStackParamList, 'JobDetail'>;

interface Props {
  route: DetailsScreenRouteProp;
}
const JobDetails: React.FC<Props> = ({ route }) => {
  const { jobId } = route.params;

  const user = useSelector((state: RootState) => state.auth.user) as {
    id: string | number;
  };

  const {
    data: jobDetail,
    isLoading: jobLoading,
    refetch,
  } = useGetByJobIdQuery(jobId);

  const { data: salaryDetail, isLoading: salaryLoading } =
    useGetSalaryDetailByIdQuery(jobId);

  const { data: selectionDetail, isLoading: selectionLoading } =
    useGetSelectionByIdQuery(jobId);

  const { data: eCourseDetail, isLoading: eCourseLoading } =
    useGetEligibleByCourseByIdQuery(jobId);

  const { data: eCriteriaDetail, isLoading: eCriteriaLoading } =
    useGetEligibleByMarksByIdQuery(jobId);

  const [applyJob] = useCreateApplyJobMutation();

  const job = jobDetail?.data || {};

  const handleApply = async () => {
    const res = await applyJob({
      jobId: jobId,
      userId: user.id,
    }).unwrap();
    console.log('Application response:', res);
    if (res.success) {
      refetch();
      toast.success(
        'You have successfully applied for the job.',
        'Application Sent',
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      {!jobLoading && (
        <>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.jobType}>
              {job?.type ? JobType[job.type as keyof typeof JobType] : 'Job'}
            </Text>
            <Text style={styles.title}>{job?.title}</Text>
            <Text style={styles.designation}>{job?.designation}</Text>
          </View>

          {/* Job Info Grid */}
          <View style={styles.infoGrid}>
            <Info label="Start Date" value={job?.startDate} />
            <Info label="End Date" value={job?.endDate} />
            <Info label="Location" value={job?.location} />
            <Info label="Tentative" value={`${job?.tentative} vacancy`} />
          </View>

          {/* Description */}
          <Section title="Description">
            <Text style={styles.text}>{job?.description}</Text>
          </Section>

          {/* Medical Requirement */}
          <Section title="Medical Requirement">
            <Text style={styles.text}>{job?.medialRequirement}</Text>
          </Section>
        </>
      )}

      {/* Salary Details */}
      <Section title="Salary Details">
        {salaryDetail?.data?.length ? (
          <DataTable
            fetchData={() =>
              Promise.resolve({
                data: salaryDetail.data,
                total: salaryDetail.data.length,
              })
            }
            loading={salaryLoading}
            columns={[
              { label: 'Program', accessor: 'program' },
              { label: 'CTC', accessor: 'ctc' },
              { label: 'Basic', accessor: 'basic' },
              { label: 'Bonus', accessor: 'joiningBonus' },
              { label: 'Allowance', accessor: 'allowance' },
              { label: 'Other', accessor: 'other' },
            ]}
          />
        ) : (
          <Text style={styles.emptyText}>No salary details available</Text>
        )}
      </Section>

      {/* Selection Process */}
      <Section title="Selection Process">
        {selectionDetail?.data?.length ? (
          <DataTable
            fetchData={() =>
              Promise.resolve({
                data: selectionDetail.data,
                total: selectionDetail.data.length,
              })
            }
            loading={selectionLoading}
            columns={[
              { label: 'Step', accessor: 'step' },
              { label: 'Title', accessor: 'title' },
            ]}
          />
        ) : (
          <Text style={styles.emptyText}>No selection steps available</Text>
        )}
      </Section>

      {/* Eligibility */}
      <Section title="Eligibility">
        <Text style={styles.subHeading}>Courses:</Text>
        <View style={styles.chipContainer}>
          {!eCourseLoading &&
            eCourseDetail?.data?.map((item: IEligibleCourse, index: number) => (
              <View key={index} style={styles.chip}>
                <Text style={styles.chipText}>
                  {item.degree} - {Branch[item.branch as BranchKey]}
                </Text>
              </View>
            ))}
        </View>

        <Text style={styles.subHeading}>Criteria:</Text>
        <View style={styles.chipContainer}>
          {!eCriteriaLoading &&
            eCriteriaDetail?.data?.map(
              (item: IEligibleByMarks, index: number) => (
                <View key={index} style={styles.chip}>
                  <Text style={styles.chipText}>
                    {item.name}: {item.marks}%
                  </Text>
                </View>
              ),
            )}
        </View>
      </Section>

      {/* Apply Button for Students */}

      {!job.appliedId && (
        <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
          <Text style={styles.applyBtnText}>Apply for Job</Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

export default JobDetails;

/* ----------------------------- UI Helpers ----------------------------- */

interface InfoProps {
  label: string;
  value: string | number | undefined;
}

const Info: React.FC<InfoProps> = ({ label, value }) => (
  <View style={styles.infoBox}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

/* ----------------------------- Styles ----------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#ffffff',
  },

  header: {
    marginBottom: 18,
  },

  jobType: {
    backgroundColor: '#FA8C39',
    color: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
    fontWeight: '700',
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#222',
  },

  designation: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
  },

  infoBox: {
    width: '50%',
    marginBottom: 10,
  },

  infoLabel: {
    fontWeight: '700',
    color: '#555',
  },

  infoValue: {
    color: '#222',
    marginTop: 3,
  },

  section: {
    marginTop: 22,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    color: '#333',
  },

  text: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },

  emptyText: {
    color: '#999',
    fontStyle: 'italic',
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
    gap: 8,
  },

  chip: {
    backgroundColor: '#f1f1f1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 8,
  },

  chipText: {
    fontSize: 13,
    color: '#444',
  },

  subHeading: {
    marginTop: 10,
    fontWeight: '700',
    color: '#333',
  },

  applyBtn: {
    backgroundColor: '#FA8C39',
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 24,
  },

  applyBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});

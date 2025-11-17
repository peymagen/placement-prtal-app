import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';

import { Branch } from '../globalValue'; // ⭐ Added for proper branch formatting
import { useGetUpcomingQuery } from '../store/services/event.api';
import { useGetRecentQuery } from '../store/services/news.api';
import { useGetJobsQuery } from '../store/services/job.api';
import { useGetRecentPlacedQuery } from '../store/services/jobApply.api';
import { useGetCollegeDashboardQuery } from '../store/services/user.api';
import { IEvent, IJob, INews } from '../types/type';
import { useFocusEffect } from '@react-navigation/native';

const screenWidth = Dimensions.get('window').width;
const COLORS = ['#22c55e', '#3b82f6', '#ef4444'];

const safeNumber = (value: any): number => {
  const num = Number(value);
  return isFinite(num) ? num : 0;
};

// Convert camelCase → Camel Case
const formatLabel = (key: string) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .replace(/^./, s => s.toUpperCase());

// Last 6 months labels same as web
const getLast6Months = () => {
  const result = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const key = `${year}-${month}`;
    const label = date.toLocaleString('default', { month: 'short' });
    result.push({ key, label: `${year}-${label}` });
  }

  return result;
};

const StudentDashboard = () => {
  const { data: upcomingEvent, refetch: refetchUpcoming } =
    useGetUpcomingQuery(undefined);
  const { data: recentNews, refetch: refetchNews } =
    useGetRecentQuery(undefined);
  const { data: recentJob, refetch: refetchJobs } = useGetJobsQuery({
    limit: 3,
  });
  const { data: recentPlaced, refetch: refetchPlaced } =
    useGetRecentPlacedQuery({ limit: 3 });
  const {
    data: collegeData,
    isLoading: collegeLoading,
    refetch: refetchCollege,
  } = useGetCollegeDashboardQuery(undefined);

  const [stats, setStats] = useState<any[]>([]);
  const [placementData, setPlacementData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      refetchUpcoming();
      refetchNews();
      refetchJobs();
      refetchPlaced();
      refetchCollege();
    }, [
      refetchUpcoming,
      refetchNews,
      refetchJobs,
      refetchPlaced,
      refetchCollege,
    ]),
  );
  useEffect(() => {
    if (!collegeLoading) {
      const d = collegeData?.data;

      const statsList = d?.stats
        ? Object.entries(d.stats).map(([key, value]) => ({
            title: formatLabel(key),
            value: value,
          }))
        : [];

      const placements = Object.entries(Branch).map(([abbr]) => {
        const found = d.department?.find((dept: any) => dept.branch === abbr);
        return {
          label: abbr,
          value: safeNumber(found?.total),
        };
      });

      const statuses = Object.entries(d.status || {}).map(
        ([key, value], i) => ({
          name: formatLabel(key),
          population: safeNumber(value),
          color: COLORS[i % COLORS.length],
          legendFontColor: '#000',
          legendFontSize: 13,
        }),
      );

      const months = getLast6Months();
      const monthly = months.map(({ key, label }) => {
        const found = d.monthly?.find((m: any) => m.month === key);
        return { label, value: safeNumber(found?.total) };
      });

      setStats(statsList);
      setPlacementData(placements);
      setStatusData(statuses);
      setMonthlyTrend(monthly);
    }
  }, [collegeData, collegeLoading]);

  const monthMap: Record<string, string> = {
    Jan: '01',
    Feb: '02',
    Mar: '03',
    Apr: '04',
    May: '05',
    Jun: '06',
    Jul: '07',
    Aug: '08',
    Sep: '09',
    Oct: '10',
    Nov: '11',
    Dec: '12',
  };

  const formattedMonthYearLabels = (i: string) => {
    const [year, monthAbbr] = i.split('-');
    const monthNum = monthMap[monthAbbr] || '00';
    return `${monthNum}/${year}`;
  };

  return (
    <ScrollView style={styles.container}>
      {/* ⭐ Stats Cards — ADDED */}
      <Text style={styles.sectionTitle}>Statistics</Text>
      <View style={styles.statsRow}>
        {stats.map((s, i) => (
          <View style={styles.statCard} key={i}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statTitle}>{s.title}</Text>
          </View>
        ))}
      </View>

      {/* Upcoming Events */}
      <Text style={styles.sectionTitle}>Upcoming Events</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {upcomingEvent?.data?.map((event: IEvent) => (
          <View style={styles.eventCard} key={event.id}>
            <Image
              source={{ uri: event.image.toString() }}
              style={styles.eventImage}
            />
            <Text style={styles.eventTitle}>{event.title}</Text>
            <Text style={styles.eventDesc}>{event.description}</Text>
            <Text style={styles.eventMeta}>
              📅 {event.eventDate} | 📍 {event.location}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Recent News */}
      <Text style={styles.sectionTitle}>Recent News</Text>
      {recentNews?.data?.map((news: INews) => (
        <View style={styles.newsCard} key={news.id}>
          <Image
            source={{ uri: news.image.toString() }}
            style={styles.newsImg}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.newsTitle}>{news.title}</Text>
            <Text style={styles.newsDesc}>{news.content}</Text>
          </View>
        </View>
      ))}

      {/* Bar Chart */}
      {placementData.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Placements by Department</Text>
          <BarChart
            data={{
              labels: placementData.map(i => i.label),
              datasets: [{ data: placementData.map(i => i.value) }],
            }}
            width={screenWidth - 10}
            height={240}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            yAxisLabel={''}
            yAxisSuffix={''}
          />
        </>
      )}

      {/* Pie Chart */}
      {statusData.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Placement Status</Text>
          <PieChart
            data={statusData}
            width={screenWidth - 30}
            height={240}
            chartConfig={chartConfig}
            accessor={'population'}
            backgroundColor={'transparent'}
            paddingLeft={'10'}
          />
        </>
      )}

      {/* Line Chart */}
      {monthlyTrend.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Monthly Placement Trend</Text>
          <LineChart
            data={{
              labels: monthlyTrend.map(i => formattedMonthYearLabels(i.label)),
              datasets: [{ data: monthlyTrend.map(i => i.value) }],
            }}
            width={screenWidth - 10}
            height={240}
            chartConfig={chartConfig}
            style={styles.chartStyle}
          />
        </>
      )}

      {/* Recent Jobs */}
      <Text style={styles.sectionTitle}>Recent Jobs</Text>
      {recentJob?.data?.map((job: IJob) => (
        <View key={job.id} style={styles.card}>
          <Text style={styles.cardTitle}>{job.title}</Text>
          <Text>{job.designation}</Text>
          <Text>Vacancies: {job.tentative}</Text>
        </View>
      ))}

      {/* Recently Placed */}
      <Text style={styles.sectionTitle}>Recently Placed Students</Text>
      {recentPlaced?.data?.map((s: { [x: string]: string }, i: number) => (
        <View key={i} style={styles.card}>
          <Text style={styles.cardTitle}>{s.name}</Text>
          <Text>{s.position}</Text>
          <Text>{s.company}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const chartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  color: (opacity: number) => `rgba(56, 62, 168, ${opacity})`,
  labelColor: () => '#333',
  decimalPlaces: 0,
};

const styles = StyleSheet.create({
  container: { padding: 15, backgroundColor: '#fff' },

  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginVertical: 12 },

  /** Stats */
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 15 },
  statCard: {
    width: '45%',
    backgroundColor: '#f2f2f2',
    padding: 15,
    borderRadius: 12,
  },
  statValue: { fontSize: 22, fontWeight: 'bold' },
  statTitle: { fontSize: 14, color: '#555' },

  /** Events */
  eventCard: {
    width: 250,
    marginRight: 12,
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#f5f5f5',
  },
  eventImage: { width: '100%', height: 120, borderRadius: 8 },
  eventTitle: { fontWeight: 'bold', fontSize: 16 },
  eventDesc: { color: '#555', fontSize: 13 },
  eventMeta: { color: '#777', fontSize: 12 },

  /** News */
  newsCard: {
    flexDirection: 'row',
    padding: 10,
    marginVertical: 6,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  newsImg: { width: 70, height: 70, marginRight: 10, borderRadius: 6 },
  newsTitle: { fontWeight: 'bold', fontSize: 15 },
  newsDesc: { fontSize: 13, color: '#555' },

  chartStyle: { borderRadius: 10, marginVertical: 8, marginLeft: -30 },

  /** Common Cards */
  card: {
    padding: 12,
    marginVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  cardTitle: { fontWeight: 'bold', fontSize: 16 },
});

export default StudentDashboard;

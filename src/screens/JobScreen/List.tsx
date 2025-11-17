import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { useGetJobsQuery } from '../../store/services/job.api';
import { IJob } from '../../types/type';

const JobList = () => {
  const navigation = useNavigation();

  const page = 1;
  const [search, setSearch] = useState('');

  const limit = 10000;
  const offset: number = (page - 1) * limit;

  const jobForStudents = useGetJobsQuery({
    limit,
    offset,
    search,
  });

  const { data, isLoading, refetch } = jobForStudents;

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const handleView = (id: number) => {
    navigation.navigate('JobDetail', { jobId: id.toString() });
  };

  const renderItem = ({ item }: { item: IJob }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.row}>Designation: {item.designation}</Text>
        <Text style={styles.row}>Location: {item.location}</Text>
        <Text style={styles.row}>Last Date: {item.endDate}</Text>

        <View style={styles.actionRow}>
          {/* View Button */}
          <TouchableOpacity
            onPress={() => handleView(item.id || 0)}
            style={styles.actionBtn}
          >
            <Text style={styles.actionText}>👁 View</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Job List</Text>
      </View>

      {/* Search */}
      <TextInput
        placeholder="Search..."
        value={search}
        onChangeText={text => setSearch(text)}
        style={styles.search}
      />

      {/* Loader */}
      {isLoading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={data?.data || []}
          keyExtractor={item => item.id?.toString() || '0'}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </View>
  );
};

export default JobList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#ffffff',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1f2937',
  },

  addBtn: {
    backgroundColor: '#ff7f32',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },

  addBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },

  search: {
    backgroundColor: '#f4f4f4',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 14,
  },

  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    elevation: 3,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
    color: '#111827',
  },

  row: {
    fontSize: 14,
    marginBottom: 2,
    color: '#374151',
  },

  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },

  actionBtn: {
    backgroundColor: '#e5e5e5',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginRight: 8,
    marginTop: 6,
  },

  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
  },
});

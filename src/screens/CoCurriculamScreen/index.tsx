import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

import {
  useCreateCocurricularMutation,
  useDeleteCocurricularMutation,
  useGetCocurricularByIdQuery,
  useUpdateCocurricularMutation,
} from '../../store/services/cocurricular.api';

import { DataTable } from '../../components/DataTable';
import { objectToFormData } from '../../globalValue';
import { toast } from '../../utils/toast';

import ManipulateCocurricular from './ManipulateCoCurriculum';
import DeleteDialog from './DeleteDialog';
import { useFocusEffect } from '@react-navigation/native';

const defaultData = {
  id: undefined,
  type: '',
  title: '',
  role: '',
  startDate: '',
  endDate: '',
  skill: '',
  description: '',
};

const CoCurricular = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'ADD' | 'EDIT' | 'DELETE' | 'SETTING'>(
    'ADD',
  );
  const [defaultValues, setDefaultValues] = useState(defaultData);
  const [isOpen, setIsOpen] = useState(false);

  const user = useSelector((state: RootState) => state.auth.user) as {
    id: string | number;
  };

  const limit = 10;
  const offset = (page - 1) * limit;

  const { data, isLoading, refetch } = useGetCocurricularByIdQuery({
    id: user.id,
    limit,
    offset,
    search,
  });

  const [createActivity] = useCreateCocurricularMutation();
  const [updateActivity] = useUpdateCocurricularMutation();
  const [deleteActivity] = useDeleteCocurricularMutation();

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );
  const fetchFromServer = useCallback(
    async (params?: { page: number; search?: string }) => {
      setPage(params?.page || 1);
      setSearch(params?.search || '');

      return {
        data: data?.data || [],
        total: data?.total || 0,
      };
    },
    [data],
  );

  const handleSubmit = async (values: Record<string, unknown>) => {
    try {
      const formData = objectToFormData({
        ...values,
        userId: user.id,
      });

      if (mode === 'ADD') {
        const res = await createActivity(formData).unwrap();
        toast.success(res.message);
      } else {
        const res = await updateActivity({
          id: values.id,
          updatedCocurricular: formData,
        }).unwrap();
        toast.success(res.message);
      }

      refetch();
      setDefaultValues(defaultData);
      setIsOpen(false);
    } catch (e) {
      toast.error('Something went wrong');
    }
  };

  const handleDelete = async () => {
    if (!defaultValues.id) return;

    try {
      const res = await deleteActivity(defaultValues.id).unwrap();
      toast.success(res.message);
      refetch();
      setDefaultValues(defaultData);
      setIsOpen(false);
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Co-Curricular Activities</Text>

      <View style={styles.headAction}>
        <Text style={styles.sectionTitle}>Co-Curricular</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setMode('ADD');
            setDefaultValues(defaultData);
            setIsOpen(true);
          }}
        >
          <Text style={styles.addButtonText}>+ Add Activity</Text>
        </TouchableOpacity>
      </View>

      <DataTable
        fetchData={fetchFromServer}
        loading={isLoading}
        columns={[
          { label: 'Title', accessor: 'title' },
          { label: 'Type', accessor: 'type' },
          { label: 'Role', accessor: 'role' },
          { label: 'Skills', accessor: 'skill' },
        ]}
        actions={[
          {
            label: '✏️',
            onClick: row => {
              setMode('EDIT');
              setDefaultValues(row as typeof defaultData);
              setIsOpen(true);
            },
          },
          {
            label: '🗑️',
            onClick: row => {
              setMode('DELETE');
              setDefaultValues(row as typeof defaultData);
              setIsOpen(true);
            },
          },
        ]}
      />

      {/* Edit / Add Modal */}
      <ManipulateCocurricular
        isOpen={isOpen && (mode === 'ADD' || mode === 'EDIT')}
        mode={mode}
        defaultValues={defaultValues}
        onClose={() => {
          setIsOpen(false);
          setDefaultValues(defaultData);
        }}
        onSubmitHandler={handleSubmit}
      />

      {/* Delete Dialog */}
      <DeleteDialog
        isOpen={isOpen && mode === 'DELETE'}
        onClose={() => setIsOpen(false)}
        onConfirm={handleDelete}
      />
    </ScrollView>
  );
};

export default CoCurricular;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    borderBottomWidth: 3,
    borderBottomColor: '#FA8C39',
    marginBottom: 16,
  },
  headAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '600' },
  addButton: {
    backgroundColor: '#FA8C39',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },

  primaryBtn: {
    backgroundColor: '#FA8C39',
    flex: 1,
    padding: 12,
    borderRadius: 8,
  },
  primaryText: { color: 'white', textAlign: 'center', fontWeight: '600' },

  secondaryBtn: {
    backgroundColor: '#777',
    flex: 1,
    padding: 12,
    borderRadius: 8,
  },
  secondaryText: { color: 'white', textAlign: 'center', fontWeight: '600' },

  disabledBtn: { opacity: 0.5 },
});

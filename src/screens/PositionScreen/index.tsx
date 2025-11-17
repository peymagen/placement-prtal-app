import React, { useState, useCallback } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

import { DataTable } from '../../components/DataTable';
import { toast } from '../../utils/toast';
import { objectToFormData } from '../../globalValue';

import Manipulate from './ManipulatePosition';
import DeleteDialog from './DeleteDialog';

import {
  useCreateResponsibilitiesMutation,
  useDeleteResponsibilitiesMutation,
  useGetResponsibilitiesByIdQuery,
  useUpdateResponsibilitiesMutation,
} from '../../store/services/responsibilities.api';
import { SubmitHandler } from 'react-hook-form';
import { IPositions } from '../../types/type';
import { useFocusEffect } from '@react-navigation/native';

const defaultData = {
  id: undefined,
  name: '',
  position: '',
  startDate: '',
  endDate: '',
  skill: '',
  description: '',
};

const Positions = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'ADD' | 'EDIT' | 'DELETE' | 'SETTING'>(
    'ADD',
  );
  const [defaultValues, setDefaultValues] = useState(defaultData);
  const [isOpen, setIsOpen] = useState(false);

  const user = useSelector((state: RootState) => state.auth.user) as {
    id: number;
  };

  const limit = 10;

  const { data, isLoading, refetch } = useGetResponsibilitiesByIdQuery({
    id: user.id,
    limit,
    offset: (page - 1) * limit,
    search,
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const [createActivity] = useCreateResponsibilitiesMutation();
  const [updateActivity] = useUpdateResponsibilitiesMutation();
  const [deleteActivity] = useDeleteResponsibilitiesMutation();

  const fetchFromServer = useCallback(
    async ({ page = 1, search = '' } = {}) => {
      setPage(page);
      setSearch(search);
      return {
        data: data?.data || [],
        total: data?.total || 0,
      };
    },
    [data],
  );

  const handleSubmit: SubmitHandler<Partial<IPositions>> = async values => {
    try {
      const fd = objectToFormData({
        ...values,
        userId: user.id,
      });

      if (mode === 'ADD') {
        let res = await createActivity(fd).unwrap();
        toast.success(res.message);
      } else {
        let res = await updateActivity({
          id: values.id,
          updatedPositions: fd,
        }).unwrap();
        toast.success(res.message);
      }

      refetch();
      setDefaultValues(defaultData);
      setIsOpen(false);
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  const handleDelete = async () => {
    if (!defaultValues.id) return;
    try {
      let res = await deleteActivity(defaultValues.id).unwrap();
      toast.success(res.message);
      refetch();
      setIsOpen(false);
      setDefaultValues(defaultData);
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Positions / Responsibilities</Text>

      <View style={styles.headAction}>
        <Text style={styles.label}>Responsibility Records</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setMode('ADD');
            setDefaultValues(defaultData);
            setIsOpen(true);
          }}
        >
          <Text style={styles.addButtonText}>+ Add Responsibility</Text>
        </TouchableOpacity>
      </View>

      <DataTable
        fetchData={fetchFromServer}
        loading={isLoading}
        columns={[
          { label: 'Club / Org', accessor: 'name' },
          { label: 'Position', accessor: 'position' },
          { label: 'Start', accessor: 'startDate' },
          { label: 'End', accessor: 'endDate' },
          { label: 'Skills', accessor: 'skill' },
          { label: 'Description', accessor: 'description' },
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

      {/* Manipulate Modal */}
      <Manipulate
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

export default Positions;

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
    marginBottom: 16,
    alignItems: 'center',
  },
  label: { fontSize: 18, fontWeight: '600' },
  addButton: {
    backgroundColor: '#FA8C39',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: { color: 'white', fontWeight: '600' },

  buttonGroup: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#FA8C39',
    padding: 14,
    borderRadius: 8,
  },
  primaryText: { color: 'white', textAlign: 'center', fontWeight: '600' },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#6C757D',
    padding: 14,
    borderRadius: 8,
  },
  secondaryText: { color: 'white', textAlign: 'center', fontWeight: '600' },
  disabledBtn: { opacity: 0.5 },
});
